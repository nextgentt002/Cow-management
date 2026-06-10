const https = require('https');
const fs = require('fs');
const path = require('path');

// Direct CDN link to Noto Sans JP Regular font file
const FONT_URL = 'https://cdn.jsdelivr.net/npm/@fontsource/noto-sans-jp@4.5.12/files/noto-sans-jp-japanese-400-normal.woff2';
const FONT_PATH = path.join(__dirname, '../fonts/NotoSansJP-Regular.ttf');

// Create fonts directory if it doesn't exist
const fontDir = path.join(__dirname, '../fonts');
if (!fs.existsSync(fontDir)) {
    fs.mkdirSync(fontDir);
}

// Download the font file
https.get(FONT_URL, (response) => {
    if (response.statusCode !== 200) {
        console.error(`Failed to download font: ${response.statusCode}`);
        return;
    }

    const file = fs.createWriteStream(FONT_PATH);
    response.pipe(file);
    
    file.on('finish', () => {
        file.close();
        console.log('Font downloaded successfully to:', FONT_PATH);
    });
}).on('error', (err) => {
    console.error('Error downloading font:', err);
    // Create an empty fonts directory even if download fails
    if (!fs.existsSync(fontDir)) {
        fs.mkdirSync(fontDir);
    }
}); 