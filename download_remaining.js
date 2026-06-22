const fs = require('fs');
const path = require('path');
const https = require('https');

const missing = {
  'moisturizer': 'https://images.unsplash.com/photo-1556228578-0d85b1a4d571?w=600&q=80&auto=format&fit=crop',
  'laptop': 'https://images.unsplash.com/photo-1498050108023-c5249f4df085?w=600&q=80&auto=format&fit=crop'
};

const targetDir = path.join(__dirname, 'frontend', 'public', 'images', 'products');
const productsPath = path.join(__dirname, 'backend', 'data', 'products.js');
let productsContent = fs.readFileSync(productsPath, 'utf8');

const download = (url, dest) => {
  return new Promise((resolve, reject) => {
    https.get(url, (response) => {
      if (response.statusCode === 301 || response.statusCode === 302) {
        download(response.headers.location, dest).then(resolve).catch(reject);
        return;
      }
      if (response.statusCode !== 200) {
        reject(new Error(`Failed ${response.statusCode}`));
        return;
      }
      const file = fs.createWriteStream(dest);
      response.pipe(file);
      file.on('finish', () => { file.close(); resolve(); });
    }).on('error', reject);
  });
};

async function run() {
  for (const [name, url] of Object.entries(missing)) {
    const dest = path.join(targetDir, `${name}.jpg`);
    try {
      console.log(`Downloading ${name}...`);
      await download(url, dest);
      
      const searchRegex = new RegExp(`/images/products/${name}\\.(png|svg|jpg)`, 'g');
      const replacement = `/images/products/${name}.jpg`;
      productsContent = productsContent.replace(searchRegex, replacement);
    } catch (err) {
      console.error(`Error downloading ${name}: ${err.message}`);
    }
  }
  fs.writeFileSync(productsPath, productsContent);
  console.log("Remaining images downloaded successfully!");
}
run();
