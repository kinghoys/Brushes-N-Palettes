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
// Use secret key if available to bypass RLS, otherwise fallback to public anon key
const supabaseKey = envVars['SUPABASE_SECRET_KEY'] || envVars['NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY'];

if (!supabaseUrl || !supabaseKey) {
  console.error('Supabase keys missing from .env.local');
  process.exit(1);
}

console.log('Initializing Supabase client...');
const supabase = createClient(supabaseUrl, supabaseKey);

const artworksToSeed = [
  {
    fileName: 'sunset-glow.jpeg',
    title: 'Sunset Glow',
    category: 'Landscape',
    medium: 'Acrylic on Canvas',
    dimensions: { width: 24, height: 36, unit: 'in' },
    price: 850,
    available: true,
  },
  {
    fileName: 'face-expression.jpg',
    title: 'Face Expression',
    category: 'Portrait',
    medium: 'Oil on Canvas',
    dimensions: { width: 30, height: 40, unit: 'in' },
    price: 950,
    available: true,
  },
  {
    fileName: 'madhubani-heritage.jpg',
    title: 'Madhubani Folk Heritage',
    category: 'Traditional',
    medium: 'Natural Pigments on Handmade Paper',
    dimensions: { width: 24, height: 24, unit: 'in' },
    price: 1200,
    available: true,
  },
  {
    fileName: 'modern-stroke.jpg',
    title: 'Modern Strokes',
    category: 'Abstract',
    medium: 'Mixed Media',
    dimensions: { width: 36, height: 48, unit: 'in' },
    price: 1100,
    available: true,
  },
  {
    fileName: 'colorful-canvas.jpeg',
    title: 'Colorful Vibrations',
    category: 'Abstract',
    medium: 'Acrylic on Canvas',
    dimensions: { width: 40, height: 40, unit: 'in' },
    price: 1400,
    available: true,
  },
  {
    fileName: 'autumn-watercolor.jpg',
    title: 'Autumn Watercolor Breeze',
    category: 'Landscape',
    medium: 'Watercolor on Paper',
    dimensions: { width: 18, height: 24, unit: 'in' },
    price: 750,
    available: true,
  },
  {
    fileName: 'blue-waves.jpeg',
    title: 'Blue Sea Waves',
    category: 'Landscape',
    medium: 'Oil on Canvas',
    dimensions: { width: 24, height: 30, unit: 'in' },
    price: 900,
    available: true,
  },
  {
    fileName: 'forest-path.jpeg',
    title: 'Golden Forest Path',
    category: 'Landscape',
    medium: 'Oil on Canvas',
    dimensions: { width: 30, height: 30, unit: 'in' },
    price: 950,
    available: true,
  },
  {
    fileName: 'floral-harmony.jpeg',
    title: 'Floral Harmony',
    category: 'Still Life',
    medium: 'Acrylic on Canvas',
    dimensions: { width: 20, height: 20, unit: 'in' },
    price: 650,
    available: true,
  },
  {
    fileName: 'misty-morning.jpeg',
    title: 'Misty Morning Meadow',
    category: 'Landscape',
    medium: 'Oil on Canvas',
    dimensions: { width: 24, height: 36, unit: 'in' },
    price: 800,
    available: true,
  },
  {
    fileName: 'mountain-landscape.jpg',
    title: 'Mountain Serenade',
    category: 'Landscape',
    medium: 'Oil on Canvas',
    dimensions: { width: 40, height: 60, unit: 'in' },
    price: 1600,
    available: true,
  },
  {
    fileName: 'abstract-splash.jpeg',
    title: 'Cosmic Abstract Splash',
    category: 'Abstract',
    medium: 'Acrylic on Canvas',
    dimensions: { width: 48, height: 48, unit: 'in' },
    price: 1800,
    available: true,
  },
];

async function seed() {
  console.log('Starting seed process...');

  console.log('Verifying storage buckets...');
  try {
    const { error: err1 } = await supabase.storage.createBucket('artworks', { public: true });
    if (err1) console.log('Artworks bucket check:', err1.message);
    const { error: err2 } = await supabase.storage.createBucket('commission-references', { public: true });
    if (err2) console.log('Commission-references bucket check:', err2.message);
  } catch (err) {
    console.log('Error verifying buckets:', err.message);
  }

  for (const art of artworksToSeed) {
    const filePath = path.join(__dirname, '..', 'public', 'images', 'collections', art.fileName);
    if (!fs.existsSync(filePath)) {
      console.warn(`Local file not found at: ${filePath}, skipping upload.`);
      continue;
    }

    console.log(`Reading local file: ${art.fileName}...`);
    const fileBuffer = fs.readFileSync(filePath);
    
    // Upload image to Supabase Storage
    const storagePath = `artworks/${art.fileName}`;
    console.log(`Uploading to storage bucket artworks path: ${storagePath}...`);
    
    const { data: uploadData, error: uploadError } = await supabase.storage
      .from('artworks')
      .upload(storagePath, fileBuffer, {
        contentType: 'image/png',
        upsert: true
      });

    if (uploadError) {
      console.error(`Error uploading ${art.fileName}:`, uploadError.message);
      continue;
    }

    // Get public URL
    const { data: { publicUrl } } = supabase.storage
      .from('artworks')
      .getPublicUrl(storagePath);

    console.log(`Uploaded successfully. Public URL: ${publicUrl}`);

    // Insert artwork into database
    console.log(`Inserting artwork "${art.title}" into database...`);
    const { error: insertError } = await supabase
      .from('artworks')
      .insert({
        title: art.title,
        price: art.price,
        medium: art.medium,
        dimensions: art.dimensions,
        category: [art.category],
        image_urls: [publicUrl],
        status: art.available ? 'available' : 'sold',
        type: 'original'
      });

    if (insertError) {
      console.error(`Error inserting database row for ${art.title}:`, insertError.message);
    } else {
      console.log(`Seeded ${art.title} successfully!`);
    }
  }

  console.log('Seeding finished!');
}

seed();
