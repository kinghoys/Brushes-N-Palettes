const fs = require('fs');
const path = require('path');

const srcDir = 'C:\\Users\\kingsai\\CascadeProjects\\brushes-n-palettes\\paintings images';
const destDir = 'C:\\Users\\kingsai\\CascadeProjects\\brushes-n-palettes\\public\\images\\collections';

const mapping = {
  '1.jpeg': 'sunset-glow.jpeg',
  'Free Face Paint & Face Image.jpg': 'face-expression.jpg',
  'Madhubani Painting Stock Photos.jpg': 'madhubani-heritage.jpg',
  'Paintings Images – Browse 44,822,294 Stock Photos, Vectors, and Video.jpg': 'modern-stroke.jpg',
  'Unsplash.jpeg': 'colorful-canvas.jpeg',
  'abstract-nature-painted-with-watercolor-autumn-leaves-backdrop-generated-by-ai_188544-9806.jpg': 'autumn-watercolor.jpg',
  'images (1).jpeg': 'blue-waves.jpeg',
  'images (2).jpeg': 'forest-path.jpeg',
  'images (3).jpeg': 'floral-harmony.jpeg',
  'images.jpeg': 'misty-morning.jpeg',
  'landscape-9300672_1280.jpg': 'mountain-landscape.jpg',
  'photo-1605721911519-3dfeb3be25e7.jpeg': 'abstract-splash.jpeg'
};

function processImages() {
  console.log('Processing and copying paintings images...');

  // Ensure destination directory exists
  if (!fs.existsSync(destDir)) {
    fs.mkdirSync(destDir, { recursive: true });
  }

  // Iterate over mapping and copy
  for (const [srcName, destName] of Object.entries(mapping)) {
    const srcPath = path.join(srcDir, srcName);
    const destPath = path.join(destDir, destName);

    if (fs.existsSync(srcPath)) {
      console.log(`Copying: "${srcName}" -> "${destName}"`);
      fs.copyFileSync(srcPath, destPath);
    } else {
      console.warn(`Source file not found: ${srcName}`);
    }
  }

  console.log('Image processing completed!');
}

processImages();
