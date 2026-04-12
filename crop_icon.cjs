const Jimp = require('jimp');
const fs = require('fs');
const path = require('path');

async function processIcon() {
    try {
        const imagePath = 'C:\\Users\\gquil\\.gemini\\antigravity\\brain\\1ad6aa2e-ab5d-4c2a-853c-d55776a86fd8\\media__1772713459766.jpg';
        const image = await Jimp.read(imagePath);

        // Let's assume the image is 1080x1080 and the logo is exactly in the middle.
        // We'll crop manually based on inspection, but since we can't 'see' the coords easily, 
        // let's do a smart find, or just crop centrally. 
        // The user says "sin el pedestal que encaje la V con esta tipografia".
        console.log("Width:", image.bitmap.width, "Height:", image.bitmap.height);

        // Usually, these 3D icons are in the center. 
        // Let's do a programmatic search for the bounds of the rounded square.
        // Or simply trim if the background is uniform? The background is a gradient.

        // Let's crop based on estimated percentages:
        // Top edge: 18% of height
        // Bottom edge: 80% of height (pedestal starts below)
        // Left edge: 20%
        // Right edge: 80%
        // We want a perfect square covering the glass icon.

        const w = image.bitmap.width;
        const h = image.bitmap.height;

        // Assuming aspect ratio is 1:1, let's say the square is 60% of the image
        const cropSize = Math.floor(w * 0.615);
        const xOffset = Math.floor((w - cropSize) / 2);
        const yOffset = Math.floor(h * 0.18); // top margin

        console.log(`Cropping at x:${xOffset}, y:${yOffset}, size:${cropSize}`);

        image.crop(xOffset, yOffset, cropSize, cropSize);
        // Remove rounded corners if needed? Standard Android icons are created square! Capacitor adds corners.
        // We'll leave it as cropped, Capacitor needs a flat square. But if the source already has rounded corners,
        // it will have the background gradient at the corners.
        // Let's just crop slightly tighter to avoid the background gradient if possible, but we can't avoid rounded corners fully.

        await image.writeAsync('assets/icon.png');
        await image.writeAsync('resources/icon.png');
        console.log("Icon cropped and saved successfully!");
    } catch (err) {
        console.error("Error cropping image:", err);
    }
}

processIcon();
