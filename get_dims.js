const fs = require('fs');
const path = require('path');

function getDimensions(filePath) {
    const buffer = fs.readFileSync(filePath);
    // PNG signature check
    if (buffer.toString('hex', 0, 8) === '89504e470d0a1a0a') {
        const width = buffer.readInt32BE(16);
        const height = buffer.readInt32BE(20);
        return { width, height };
    }
    return null;
}

const logoPath = path.join('c:', 'Users', 'ksree', '.gemini', 'antigravity', 'scratch', 'ts-connect', 'logo.png');
console.log(JSON.stringify(getDimensions(logoPath)));
