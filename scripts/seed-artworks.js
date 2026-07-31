const fs = require('fs');
const path = require('path');
const { createClient } = require('@supabase/supabase-js');

// Parse .env.local
const envPath = path.join(__dirname, '..', '.env.local');
if (!fs.existsSync(envPath)) {
  console.error('.env.local file not found at:', envPath);
  process.exit(1);
}

const envContent = fs.readFileSync(envPath, 'utf-8');
const envVars = {};
envContent.split('\n').forEach(line => {
  const parts = line.split('=');
  if (parts.length >= 2) {
    const key = parts[0].trim();
    const value = parts.slice(1).join('=').trim();
    envVars[key] = value;
  }
});

const supabaseUrl = envVars['NEXT_PUBLIC_SUPABASE_URL'];
const supabaseKey = envVars['SUPABASE_SECRET_KEY'] || envVars['NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY'];

if (!supabaseUrl || !supabaseKey) {
  console.error('Supabase keys missing from .env.local');
  process.exit(1);
}

console.log('Initializing Supabase client...');
const supabase = createClient(supabaseUrl, supabaseKey);

// Define Catalogs to seed
const catalogsToSeed = [
  { name: 'Abstract', slug: 'abstract', description: 'Vibrant modern abstract artworks featuring bold colors and shapes.', emoji: '🎨' },
  { name: 'Landscape', slug: 'landscape', description: 'Scenic vistas, sunsets, mountains, and forest landscapes.', emoji: '🏔️' },
  { name: 'Traditional', slug: 'traditional', description: 'Traditional folk art styles, cultural heritage pieces, and handmade detailing.', emoji: '🏺' },
  { name: 'Still Life', slug: 'still-life', description: 'Harmonious compositions of flora, objects, and everyday scenes.', emoji: '💐' }
];

const productsToSeed = [
  {
    fileName: 'sunset-glow.jpeg',
    title: 'Sunset Glow',
    catalogSlug: 'landscape',
    description: 'A glowing mountain sunset acrylic painting on fine linen canvas, depicting rich orange sky and purple twilight peaks.',
    price: 850,
    customizable: true,
    stock: 1,
  },
  {
    fileName: 'face-expression.jpg',
    title: 'Face Expression',
    catalogSlug: 'portrait', // Fallback to traditional or create if needed
    description: 'An expressive oil on canvas portrait painting exploring abstract human emotions.',
    price: 950,
    customizable: true,
    stock: 1,
  },
  {
    fileName: 'madhubani-heritage.jpg',
    title: 'Madhubani Folk Heritage',
    catalogSlug: 'traditional',
    description: 'A traditional Indian Madhubani painting created with natural pigments and double line borders on handmade paper.',
    price: 1200,
    customizable: false,
    stock: 1,
  },
  {
    fileName: 'modern-stroke.jpg',
    title: 'Modern Strokes',
    catalogSlug: 'abstract',
    description: 'Mixed media abstract art canvas showcasing strong geometric outlines and dynamic palette knife textures.',
    price: 1100,
    customizable: true,
    stock: 1,
  },
  {
    fileName: 'colorful-canvas.jpeg',
    title: 'Colorful Vibrations',
    catalogSlug: 'abstract',
    description: 'Vibrant heavy acrylic brush strokes canvas featuring all spectrum colors in perfect harmony.',
    price: 1400,
    customizable: true,
    stock: 1,
  },
  {
    fileName: 'autumn-watercolor.jpg',
    title: 'Autumn Watercolor Breeze',
    catalogSlug: 'landscape',
    description: 'Delicate watercolor painting showing falling orange leaves, autumn woodlands, and windy skies.',
    price: 750,
    customizable: false,
    stock: 1,
  },
  {
    fileName: 'blue-waves.jpeg',
    title: 'Blue Sea Waves',
    catalogSlug: 'landscape',
    description: 'A calming oil painting of blue sea waves crashing on sand under soft afternoon clouds.',
    price: 900,
    customizable: true,
    stock: 1,
  },
  {
    fileName: 'forest-path.jpeg',
    title: 'Golden Forest Path',
    catalogSlug: 'landscape',
    description: 'Oil on canvas painting depicting a sun-dappled walking trail through golden autumn trees.',
    price: 950,
    customizable: true,
    stock: 1,
  },
  {
    fileName: 'floral-harmony.jpeg',
    title: 'Floral Harmony',
    catalogSlug: 'still-life',
    description: 'Acrylic still life canvas featuring a beautiful vase filled with garden flowers and delicate petals.',
    price: 650,
    customizable: false,
    stock: 1,
  },
  {
    fileName: 'misty-morning.jpeg',
    title: 'Misty Morning Meadow',
    catalogSlug: 'landscape',
    description: 'Oil landscape capturing green fields, wildflowers, and thick white fog at early dawn.',
    price: 800,
    customizable: true,
    stock: 1,
  },
  {
    fileName: 'mountain-landscape.jpg',
    title: 'Mountain Serenade',
    catalogSlug: 'landscape',
    description: 'A large-scale dramatic mountain landscape oil painting with snowy peaks and evergreen pine forests.',
    price: 1600,
    customizable: true,
    stock: 1,
  },
  {
    fileName: 'abstract-splash.jpeg',
    title: 'Cosmic Abstract Splash',
    catalogSlug: 'abstract',
    description: 'A beautiful extra-large cosmic abstract canvas showcasing splashes of gold, navy blue, and stellar nebulas.',
    price: 1800,
    customizable: true,
    stock: 1,
  },
];

async function seed() {
  console.log('Starting seed process...');

  console.log('Verifying storage bucket: site-media...');
  try {
    const { error } = await supabase.storage.createBucket('site-media', { public: true });
    if (error) console.log('site-media bucket check:', error.message);
  } catch (err) {
    console.log('Error verifying site-media bucket:', err.message);
  }

  // 1. Seed Catalogs and capture their IDs
  console.log('Seeding Catalogs...');
  const catalogIds = {};
  for (const cat of catalogsToSeed) {
    // Check if catalog exists
    const { data: existing } = await supabase
      .from('catalogs')
      .select('id')
      .eq('slug', cat.slug)
      .maybeSingle();

    if (existing) {
      console.log(`Catalog "${cat.name}" already exists with ID: ${existing.id}`);
      catalogIds[cat.slug] = existing.id;
    } else {
      const { data, error } = await supabase
        .from('catalogs')
        .insert(cat)
        .select('id')
        .single();

      if (error) {
        console.error(`Error inserting catalog ${cat.name}:`, error.message);
      } else {
        console.log(`Catalog "${cat.name}" seeded successfully with ID: ${data.id}`);
        catalogIds[cat.slug] = data.id;
      }
    }
  }

  // Special check: portrait is mapped to traditional catalog if not explicitly in catalogs
  catalogIds['portrait'] = catalogIds['traditional']; 

  // 2. Upload images and Seed Products
  console.log('Seeding Products...');
  for (const prod of productsToSeed) {
    const filePath = path.join(__dirname, '..', 'public', 'images', 'collections', prod.fileName);
    if (!fs.existsSync(filePath)) {
      console.warn(`Local file not found at: ${filePath}, skipping upload.`);
      continue;
    }

    console.log(`Reading local file: ${prod.fileName}...`);
    const fileBuffer = fs.readFileSync(filePath);
    
    // Upload image to site-media/catalog/
    const storagePath = `catalog/${prod.fileName}`;
    console.log(`Uploading to site-media path: ${storagePath}...`);
    
    const { error: uploadError } = await supabase.storage
      .from('site-media')
      .upload(storagePath, fileBuffer, {
        contentType: 'image/jpeg',
        upsert: true
      });

    if (uploadError) {
      console.error(`Error uploading ${prod.fileName}:`, uploadError.message);
      continue;
    }

    // Get public URL
    const { data: { publicUrl } } = supabase.storage
      .from('site-media')
      .getPublicUrl(storagePath);

    console.log(`Uploaded successfully. Public URL: ${publicUrl}`);

    // Insert Product into database
    const catalogId = catalogIds[prod.catalogSlug] || null;
    console.log(`Inserting product "${prod.title}" associated with catalog slug "${prod.catalogSlug}"...`);
    const { error: insertError } = await supabase
      .from('products')
      .insert({
        catalog_id: catalogId,
        title: prod.title,
        description: prod.description,
        price: prod.price,
        images: [publicUrl],
        customizable: prod.customizable,
        stock: prod.stock,
        artist_name: 'Brushes and Palettes'
      });

    if (insertError) {
      console.error(`Error inserting database row for ${prod.title}:`, insertError.message);
    } else {
      console.log(`Seeded product "${prod.title}" successfully!`);
    }
  }

  console.log('Seeding finished!');
}

seed();
