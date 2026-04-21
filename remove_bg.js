import { Jimp } from 'jimp';
import fs from 'fs';
import path from 'path';

async function removeBackground() {
    const images = ['hero_new.png', 'bee_new.png', 'slime_new.png'];
    const p = './public/assets/';
    
    for (const imgName of images) {
        const fullPath = path.join(p, imgName);
        if(!fs.existsSync(fullPath)) {
            console.log("Not found:", fullPath);
            continue;
        }
        
        console.log("Processing", imgName);
        try {
            const image = await Jimp.read(fullPath);
            
            // Assume the top-left pixel (0,0) is the background color
            const bgColor = image.getPixelColor(0, 0);
            
            // Get rgba channels of the bg color
            const { r: br, g: bg, b: bb } = Jimp.intToRGBA(bgColor);

            // Scan every pixel
            image.scan(0, 0, image.bitmap.width, image.bitmap.height, function(x, y, idx) {
                const r = this.bitmap.data[idx + 0];
                const g = this.bitmap.data[idx + 1];
                const b = this.bitmap.data[idx + 2];
                // If it's close to the background color, make it transparent
                const distance = Math.abs(r - br) + Math.abs(g - bg) + Math.abs(b - bb);
                if (distance < 40) { // Tolerance
                    this.bitmap.data[idx + 3] = 0; // Alpha = 0
                }
            });
            
            await image.write(fullPath);
            console.log("Saved transparent:", imgName);
        } catch(e) {
            console.error("Error processing", imgName, e);
        }
    }
}

removeBackground();
