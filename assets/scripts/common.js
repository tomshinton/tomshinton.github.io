// Helpers shared by the About Me and Projects pages.
const publishedGamesUrl = "/assets/data/xml/publishedGames.xml";

function field(game, tag) {
    const node = game.getElementsByTagName(tag)[0];
    return node ? node.textContent.trim() : "";
}

function el(tag, className, text) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text) node.textContent = text;
    return node;
}

// Picks a representative colour from an image, favouring saturated pixels
// over greys so dark key art still gives a recognisable tint.
function imageTint(img) {
    const size = 32;
    const canvas = document.createElement("canvas");
    canvas.width = canvas.height = size;
    const ctx = canvas.getContext("2d", { willReadFrequently: true });
    ctx.drawImage(img, 0, 0, size, size);
    const px = ctx.getImageData(0, 0, size, size).data;

    let r = 0, g = 0, b = 0, total = 0;
    for (let i = 0; i < px.length; i += 4) {
        const max = Math.max(px[i], px[i + 1], px[i + 2]);
        const min = Math.min(px[i], px[i + 1], px[i + 2]);
        const weight = (max - min) / 255 + 0.05;
        r += px[i] * weight; g += px[i + 1] * weight; b += px[i + 2] * weight;
        total += weight;
    }
    return `${Math.round(r / total)}, ${Math.round(g / total)}, ${Math.round(b / total)}`;
}

// URL-friendly id for a project, e.g. "Sea Of Thieves" -> "sea-of-thieves".
// Used to link from the About Me tiles straight to a card on the Projects page.
function projectSlug(name) {
    return name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
}
