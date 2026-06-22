const fs = require('fs');
const path = require('path');

// Load products data
const productsPath = path.join(__dirname, 'backend', 'data', 'products.js');
let productsContent = fs.readFileSync(productsPath, 'utf8');

// Parse products by requiring it
const products = require(productsPath);

// Categories themes and icons
const themes = {
  'Electronics': {
    gradStart: '#0f172a', gradEnd: '#1e3a8a', iconColor: '#60a5fa',
    icon: `<path d="M12 2a8 8 0 0 0-8 8v6a3 3 0 0 0 3 3h2a2 2 0 0 0 2-2v-4a2 2 0 0 0-2-2H6v-1a6 6 0 0 1 12 0v1h-1a2 2 0 0 0-2 2v4a2 2 0 0 0 2 2h2a3 3 0 0 0 3-3v-6a8 8 0 0 0-8-8z" fill="currentColor"/>`
  },
  'Fashion': {
    gradStart: '#310612', gradEnd: '#881337', iconColor: '#f472b6',
    icon: `<path d="M12 3a4 4 0 0 1 4 4c0 1.2-.5 2.3-1.4 3h1.9a2 2 0 0 1 2 2v6a2 2 0 0 1-2 2H7.5a2 2 0 0 1-2-2v-6a2 2 0 0 1 2-2h1.9c-.9-.7-1.4-1.8-1.4-3a4 4 0 0 1 4-4zm0 2a2 2 0 0 0-2 2c0 .8.5 1.5 1.2 1.8a1 1 0 0 1 .8.2 1 1 0 0 1 .8-.2c.7-.3 1.2-1 1.2-1.8a2 2 0 0 0-2-2z" fill="currentColor"/>`
  },
  'Footwear': {
    gradStart: '#042f2e', gradEnd: '#115e59', iconColor: '#2dd4bf',
    icon: `<path d="M21 13h-4.3a4 4 0 0 0-3.7 2.4l-1 2.3A4 4 0 0 1 8.3 20H3v-2a6 6 0 0 1 5.3-6H13V9c0-1.7 1.3-3 3-3h5v7z" fill="currentColor"/>`
  },
  'Home & Kitchen': {
    gradStart: '#451a03', gradEnd: '#78350f', iconColor: '#fbbf24',
    icon: `<path d="M12 3L2 12h3v8a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1v-8h3L12 3zm0 5a3 3 0 0 1 3 3v4H9v-4a3 3 0 0 1 3-3z" fill="currentColor"/>`
  },
  'Furniture': {
    gradStart: '#1e293b', gradEnd: '#475569', iconColor: '#cbd5e1',
    icon: `<path d="M4 4h2v10h12V4h2v16h-2v-4H6v4H4V4zm4 4h8v4H8V8z" fill="currentColor"/>`
  },
  'Books': {
    gradStart: '#064e3b', gradEnd: '#065f46', iconColor: '#34d399',
    icon: `<path d="M12 21a9.9 9.9 0 0 1-7-3V5a1 1 0 0 1 1-1h6a1 1 0 0 1 1 1v16zm0 0a9.9 9.9 0 0 0 7-3V5a1 1 0 0 0-1-1h-6a1 1 0 0 0-1 1v16z" fill="currentColor"/>`
  },
  'Beauty': {
    gradStart: '#450a0a', gradEnd: '#7f1d1d', iconColor: '#f87171',
    icon: `<path d="M12 2a4 4 0 0 0-4 4v2h8V6a4 4 0 0 0-4-4zM7 10h10a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2v-8a2 2 0 0 1 2-2zm5 3a2 2 0 1 0 0 4 2 2 0 0 0 0-4z" fill="currentColor"/>`
  },
  'Sports': {
    gradStart: '#7c2d12', gradEnd: '#9a3412', iconColor: '#fb923c',
    icon: `<path d="M12 2a10 10 0 1 0 10 10A10 10 0 0 0 12 2zm0 18a8 8 0 1 1 8-8 8 8 0 0 1-8 8zm-3-9.5a1.5 1.5 0 1 0 0-3 1.5 1.5 0 0 0 0 3zm6 0a1.5 1.5 0 1 0 0-3 1.5 1.5 0 0 0 0 3zm-3 5.5a4 4 0 0 0 3.5-2h-7a4 4 0 0 0 3.5 2z" fill="currentColor"/>`
  },
  'Toys': {
    gradStart: '#2e1065', gradEnd: '#4c1d95', iconColor: '#a78bfa',
    icon: `<path d="M21 6H3a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h18a2 2 0 0 0 2-2V8a2 2 0 0 0-2-2zM9 13H7v2H5v-2H3v-2h2V9h2v2h2v2zm11 1a1 1 0 1 1-1-1 1 1 0 0 1 1 1zm-3-2a1 1 0 1 1-1-1 1 1 0 0 1 1 1z" fill="currentColor"/>`
  },
  'Grocery': {
    gradStart: '#052e16', gradEnd: '#14532d', iconColor: '#4ade80',
    icon: `<path d="M19 7h-3V5a3 3 0 0 0-6 0v2H7a2 2 0 0 0-2 2v10a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V9a2 2 0 0 0-2-2zm-7-2a1 1 0 0 1 2 0v2h-2V5zm5 14H7V9h10v10zm-5-7a2 2 0 1 0 2 2 2 2 0 0 0-2-2z" fill="currentColor"/>`
  },
  'Mobile Accessories': {
    gradStart: '#1e293b', gradEnd: '#334155', iconColor: '#94a3b8',
    icon: `<path d="M17 2H7a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V4a2 2 0 0 0-2-2zm-5 18a1.5 1.5 0 1 1 1.5-1.5A1.5 1.5 0 0 1 12 20zm5-4H7V4h10v12z" fill="currentColor"/>`
  },
  'Computers': {
    gradStart: '#180828', gradEnd: '#3b0764', iconColor: '#c084fc',
    icon: `<path d="M20 18H4a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2zM4 6v10h16V6H4zm10 14H10v-1h4v1zm6 1H4v-1h16v1z" fill="currentColor"/>`
  },
  'Watches': {
    gradStart: '#172554', gradEnd: '#1e3a8a', iconColor: '#60a5fa',
    icon: `<path d="M12 2a10 10 0 1 0 10 10A10 10 0 0 0 12 2zm0 18a8 8 0 1 1 8-8 8 8 0 0 1-8 8zm0-13a5 5 0 1 0 5 5 5 5 0 0 0-5-5zm0 8a3 3 0 1 1 3-3 3 3 0 0 1-3 3z" fill="currentColor"/>`
  },
  'Automotive': {
    gradStart: '#1c1917', gradEnd: '#292524', iconColor: '#ef4444',
    icon: `<path d="M18.9 6c-.3-.9-1.2-1.5-2.2-1.5H7.3c-1 0-1.9.6-2.2 1.5L3 12v7a1 1 0 0 0 1 1h1a1 1 0 0 0 1-1v-1h12v1a1 1 0 0 0 1 1h1a1 1 0 0 0 1-1v-7l-2.1-6zM6.5 15a1.5 1.5 0 1 1 1.5-1.5A1.5 1.5 0 0 1 6.5 15zm11 0a1.5 1.5 0 1 1 1.5-1.5 1.5 1.5 0 0 1-1.5 1.5zM5.3 11l1.6-4.9c.1-.3.4-.6.8-.6h8.6c.4 0 .7.3.8.6l1.6 4.9H5.3z" fill="currentColor"/>`
  },
  'Pet Supplies': {
    gradStart: '#2d1500', gradEnd: '#451a03', iconColor: '#fb923c',
    icon: `<path d="M12 14a3 3 0 1 0 0-6 3 3 0 0 0 0 6zm-5-3a2 2 0 1 0 0-4 2 2 0 0 0 0 4zm10 0a2 2 0 1 0 0-4 2 2 0 0 0 0 4zM8.3 17.7a3 3 0 1 1-3.6-4.8 3 3 0 0 1 3.6 4.8zm11 0a3 3 0 1 1-3.6-4.8 3 3 0 0 1 3.6 4.8z" fill="currentColor"/>`
  }
};

const defaultTheme = {
  gradStart: '#1e293b', gradEnd: '#0f172a', iconColor: '#38bdf8',
  icon: `<path d="M12 2l3 6 7 1-5 5 1 7-6-3-6 3 1-7-5-5 7-1z" fill="currentColor"/>`
};

const createSvg = (product, theme) => {
  const brand = (product.brand || 'AURA').toUpperCase();
  const name = product.name || 'Premium Product';
  const category = product.category || 'Store Item';

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 500 500" width="100%" height="100%">
    <defs>
      <linearGradient id="bgGrad" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stop-color="${theme.gradStart}"/>
        <stop offset="100%" stop-color="${theme.gradEnd}"/>
      </linearGradient>
      <linearGradient id="glowGrad" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stop-color="${theme.iconColor}" stop-opacity="0.15"/>
        <stop offset="100%" stop-color="${theme.iconColor}" stop-opacity="0"/>
      </linearGradient>
      <pattern id="grid" width="20" height="20" patternUnits="userSpaceOnUse">
        <circle cx="2" cy="2" r="1" fill="${theme.iconColor}" fill-opacity="0.1"/>
      </pattern>
    </defs>

    <!-- Background card -->
    <rect width="500" height="500" rx="24" fill="url(#bgGrad)"/>
    <rect width="500" height="500" rx="24" fill="url(#grid)"/>

    <!-- Glow Circle behind Icon -->
    <circle cx="250" cy="220" r="120" fill="url(#glowGrad)"/>
    <circle cx="250" cy="220" r="90" fill="none" stroke="${theme.iconColor}" stroke-opacity="0.15" stroke-width="2" stroke-dasharray="8 6"/>

    <!-- Large Category Icon -->
    <g transform="translate(190, 160) scale(5)" color="${theme.iconColor}">
      ${theme.icon}
    </g>

    <!-- Decorative Corner Badges -->
    <rect x="360" y="30" width="110" height="30" rx="15" fill="#ffffff" fill-opacity="0.08"/>
    <text x="415" y="50" font-family="'Outfit', 'Inter', sans-serif" font-size="11" font-weight="600" fill="${theme.iconColor}" text-anchor="middle" letter-spacing="1">
      ${category.toUpperCase()}
    </text>

    <!-- Product details text -->
    <text x="40" y="390" font-family="'Outfit', 'Inter', sans-serif" font-size="14" font-weight="600" fill="${theme.iconColor}" letter-spacing="2">
      ${brand}
    </text>
    <text x="40" y="425" font-family="'Outfit', 'Inter', sans-serif" font-size="28" font-weight="700" fill="#ffffff">
      ${name.length > 25 ? name.substring(0, 23) + '...' : name}
    </text>
    
    <!-- Watermark brand logo -->
    <text x="460" y="460" font-family="'Outfit', 'Inter', sans-serif" font-size="12" font-weight="800" fill="#ffffff" fill-opacity="0.15" text-anchor="end" letter-spacing="1.5">
      AURA STORE
    </text>
  </svg>`;
};

// Ensure folders exist
const targetDir = path.join(__dirname, 'frontend', 'public', 'images', 'products');
if (!fs.existsSync(targetDir)) {
  fs.mkdirSync(targetDir, { recursive: true });
}

// Generate default placeholder
const placeholderSvg = createSvg({ name: 'Product Placeholder', brand: 'AURA', category: 'General' }, defaultTheme);
fs.writeFileSync(path.join(__dirname, 'frontend', 'public', 'images', 'placeholder.svg'), placeholderSvg);
console.log('Placeholder image generated successfully!');

// Generate images for missing products
let updatedCount = 0;
products.forEach((prod, index) => {
  if (prod.image && prod.image.startsWith('/images/products/')) {
    const filename = path.basename(prod.image, path.extname(prod.image)) + '.svg';
    const svgPath = path.join(targetDir, filename);
    
    // Determine theme
    const theme = themes[prod.category] || defaultTheme;
    const svgContent = createSvg(prod, theme);
    
    // Write SVG file
    fs.writeFileSync(svgPath, svgContent);
    
    // Update path inside products
    const originalPng = prod.image;
    const newSvg = `/images/products/${filename}`;
    
    // Replace in file content (both image and images list)
    productsContent = productsContent.replace(new RegExp(originalPng, 'g'), newSvg);
    updatedCount++;
  }
});

// Save updated products.js back
fs.writeFileSync(productsPath, productsContent);
console.log(`Generated ${updatedCount} product SVG images and updated product schema paths.`);
