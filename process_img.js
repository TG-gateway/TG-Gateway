const Jimp = require('jimp');

async function processImage() {
    try {
        const image = await Jimp.read('TGBIE LOGO.jpg');
        
        image.scan(0, 0, image.bitmap.width, image.bitmap.height, function(x, y, idx) {
            const red = this.bitmap.data[idx + 0];
            const green = this.bitmap.data[idx + 1];
            const blue = this.bitmap.data[idx + 2];
            
            // If pixel is black or very dark
            if (red < 50 && green < 50 && blue < 50) {
                // Change to white
                this.bitmap.data[idx + 0] = 255;
                this.bitmap.data[idx + 1] = 255;
                this.bitmap.data[idx + 2] = 255;
            }
        });

        await image.writeAsync('TGBIE_LOGO_WHITENED.jpg');
        console.log("Image processed successfully.");
    } catch (e) {
        console.error("Error processing image:", e);
    }
}

processImage();
