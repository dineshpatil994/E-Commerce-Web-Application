const fs = require('fs');
const path = require('path');
const https = require('https');

const imageMap = {
  'soundbar': 'https://images.unsplash.com/photo-1545454675-3531b543be5d?w=600&q=80&auto=format&fit=crop',
  'speaker': 'https://images.unsplash.com/photo-1608043152269-423dbba4e7e1?w=600&q=80&auto=format&fit=crop',
  'denim': 'https://images.unsplash.com/photo-1576995853123-5a10305d93c0?w=600&q=80&auto=format&fit=crop',
  'saree': 'https://images.unsplash.com/photo-1610030469983-98e550d6193c?w=600&q=80&auto=format&fit=crop',
  'cargo': 'https://images.unsplash.com/photo-1594633312681-425c7b97ccd1?w=600&q=80&auto=format&fit=crop',
  'run_shoes': 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=600&q=80&auto=format&fit=crop',
  'loafers': 'https://images.unsplash.com/photo-1533867617858-e7b97e060509?w=600&q=80&auto=format&fit=crop',
  'sandals': 'https://images.unsplash.com/photo-1603487742131-4160ec999306?w=600&q=80&auto=format&fit=crop',
  'airfryer': 'https://images.unsplash.com/photo-1621972750749-0fbb1abb7736?w=600&q=80&auto=format&fit=crop',
  'grinder': 'https://images.unsplash.com/photo-1578643463396-0997cb5328c1?w=600&q=80&auto=format&fit=crop',
  'dinnerset': 'https://images.unsplash.com/photo-1610701596007-11502861dcfa?w=600&q=80&auto=format&fit=crop',
  'officechair': 'https://images.unsplash.com/photo-1505797149-43b0069ec26b?w=600&q=80&auto=format&fit=crop',
  'coffeetable': 'https://images.unsplash.com/photo-1533090161767-e6ffed986c88?w=600&q=80&auto=format&fit=crop',
  'armchair': 'https://images.unsplash.com/photo-1567538096630-e0c55bd6374c?w=600&q=80&auto=format&fit=crop',
  'book1': 'https://images.unsplash.com/photo-1544947950-fa07a98d237f?w=600&q=80&auto=format&fit=crop',
  'book2': 'https://images.unsplash.com/photo-1629654297299-c8506221ca97?w=600&q=80&auto=format&fit=crop',
  'book3': 'https://images.unsplash.com/photo-1451187580459-43490279c0fa?w=600&q=80&auto=format&fit=crop',
  'serum': 'https://images.unsplash.com/photo-1620916566398-39f1143ab7be?w=600&q=80&auto=format&fit=crop',
  'moisturizer': 'https://images.unsplash.com/photo-1556228578-0d85b1a4d571?w=600&q=80&auto=format&fit=crop',
  'lipstick': 'https://images.unsplash.com/photo-1586495777744-4413f21062fa?w=600&q=80&auto=format&fit=crop',
  'yogamat': 'https://images.unsplash.com/photo-1601925260368-ae2f83cf8b7f?w=600&q=80&auto=format&fit=crop',
  'dumbbells': 'https://images.unsplash.com/photo-1638536532686-d610adfc8e5c?w=600&q=80&auto=format&fit=crop',
  'cricketbat': 'https://images.unsplash.com/photo-1531415074968-036ba1b575da?w=600&q=80&auto=format&fit=crop',
  'robokit': 'https://images.unsplash.com/photo-1485827404703-89b55fcc595e?w=600&q=80&auto=format&fit=crop',
  'woodenblocks': 'https://images.unsplash.com/photo-1587654780291-39c9404d746b?w=600&q=80&auto=format&fit=crop',
  'rccar': 'https://images.unsplash.com/photo-1594787318286-3d835c1d207f?w=600&q=80&auto=format&fit=crop',
  'greentea': 'https://images.unsplash.com/photo-1564890369478-c89ca6d9cde9?w=600&q=80&auto=format&fit=crop',
  'mustardoil': 'https://images.unsplash.com/photo-1474979266404-7eaacbcd87c5?w=600&q=80&auto=format&fit=crop',
  'pinksalt': 'https://images.unsplash.com/photo-1607623814075-e51df1bdc82f?w=600&q=80&auto=format&fit=crop',
  'charger': 'https://images.unsplash.com/photo-1583863788434-e58a36330cf0?w=600&q=80&auto=format&fit=crop',
  'tempered': 'https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?w=600&q=80&auto=format&fit=crop',
  'phonecase': 'https://images.unsplash.com/photo-1603302576837-37561b2e2302?w=600&q=80&auto=format&fit=crop',
  'laptop': 'https://images.unsplash.com/photo-1498050108023-c5249f4df085?w=600&q=80&auto=format&fit=crop',
  'monitor': 'https://images.unsplash.com/photo-1527443224154-c4a3942d3acf?w=600&q=80&auto=format&fit=crop',
  'mouse': 'https://images.unsplash.com/photo-1615663245857-ac93bb7c39e7?w=600&q=80&auto=format&fit=crop',
  'chronowatch': 'https://images.unsplash.com/photo-1524592094714-0f0654e20314?w=600&q=80&auto=format&fit=crop',
  'fitnessband': 'https://images.unsplash.com/photo-1575311373937-040b8e1fd5b6?w=600&q=80&auto=format&fit=crop',
  'carvacuum': 'https://images.unsplash.com/photo-1563720223185-11003d516935?w=600&q=80&auto=format&fit=crop',
  'dashcam': 'https://images.unsplash.com/photo-1507136566006-cfc505b114fc?w=600&q=80&auto=format&fit=crop',
  'seatpillow': 'https://images.unsplash.com/photo-1584100936595-c0654b55a2e2?w=600&q=80&auto=format&fit=crop',
  'dogfood': 'https://images.unsplash.com/photo-1589924691995-400dc9ecc119?w=600&q=80&auto=format&fit=crop',
  'dogbed': 'https://images.unsplash.com/photo-1576201836106-db1758fd1c97?w=600&q=80&auto=format&fit=crop',
  'cattoy': 'https://images.unsplash.com/photo-1548247416-ec66f4900b2e?w=600&q=80&auto=format&fit=crop',
  'placeholder': 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=600&q=80&auto=format&fit=crop'
};

const productsPath = path.join(__dirname, 'backend', 'data', 'products.js');
let productsContent = fs.readFileSync(productsPath, 'utf8');

const targetDir = path.join(__dirname, 'frontend', 'public', 'images', 'products');
const publicImagesDir = path.join(__dirname, 'frontend', 'public', 'images');

if (!fs.existsSync(targetDir)) {
  fs.mkdirSync(targetDir, { recursive: true });
}

// Download function
const download = (url, dest) => {
  return new Promise((resolve, reject) => {
    // Handle redirects if any
    const request = https.get(url, (response) => {
      if (response.statusCode === 301 || response.statusCode === 302) {
        download(response.headers.location, dest).then(resolve).catch(reject);
        return;
      }
      
      if (response.statusCode !== 200) {
        reject(new Error(`Failed to get '${url}' (${response.statusCode})`));
        return;
      }

      const file = fs.createWriteStream(dest);
      response.pipe(file);
      file.on('finish', () => {
        file.close();
        resolve();
      });
    });

    request.on('error', (err) => {
      fs.unlink(dest, () => {}); // Delete the file on error
      reject(err);
    });
  });
};

const run = async () => {
  const entries = Object.entries(imageMap);
  console.log(`Starting download of ${entries.length} realistic product images...`);
  
  for (let i = 0; i < entries.length; i++) {
    const [name, url] = entries[i];
    const isPlaceholder = name === 'placeholder';
    const filename = `${name}.jpg`;
    const destPath = isPlaceholder 
      ? path.join(publicImagesDir, filename)
      : path.join(targetDir, filename);

    try {
      console.log(`[${i + 1}/${entries.length}] Downloading ${filename}...`);
      await download(url, destPath);
      
      if (!isPlaceholder) {
        // Update references in products.js content from .svg/.png to .jpg
        // Regular expressions to catch /images/products/name.png or /images/products/name.svg
        const searchRegex = new RegExp(`/images/products/${name}\\.(png|svg)`, 'g');
        const replacement = `/images/products/${name}.jpg`;
        productsContent = productsContent.replace(searchRegex, replacement);
      }
    } catch (error) {
      console.error(`Error downloading ${name}: ${error.message}`);
    }
  }

  // Write updated products.js back
  fs.writeFileSync(productsPath, productsContent);
  console.log('All image downloads and product path updates completed!');
};

run();
