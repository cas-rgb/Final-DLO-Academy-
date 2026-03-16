import { Jimp } from "jimp";
import path from "path";
import process from "process";

async function removeBackground(filePath) {
    try {
        const image = await Jimp.read(filePath);
        const threshold = 240; // White threshold

        image.scan(0, 0, image.bitmap.width, image.bitmap.height, function (x, y, idx) {
            const red = this.bitmap.data[idx + 0];
            const green = this.bitmap.data[idx + 1];
            const blue = this.bitmap.data[idx + 2];

            if (red > threshold && green > threshold && blue > threshold) {
                this.bitmap.data[idx + 3] = 0; // Set alpha to 0
            }
        });

        await image.write(filePath);
        console.log(`Successfully processed ${filePath}`);
    } catch (error) {
        console.error(`Error processing ${filePath}:`, error);
        process.exit(1);
    }
}

const inputFile = process.argv[2];
if (!inputFile) {
    console.log("Usage: node remove_bg.js <input_file>");
    process.exit(1);
}

removeBackground(inputFile);
