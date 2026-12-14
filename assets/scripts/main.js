// Renders publishedGames.xml as a vertical timeline (newest first, as listed in the XML).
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

// Studio and publisher websites. Any of these names found in a project's
// developer/publisher text becomes a link. Longer names first, so
// "CD PROJEKT RED" matches before "CD PROJEKT".
const companyLinks = [
    ["CD PROJEKT RED", "https://www.cdprojektred.com/en"],
    ["CD PROJEKT", "https://www.cdprojekt.com/en/"],
    ["Flix Interactive", "https://www.flixinteractive.com/"],
    ["BULKHEAD", "https://bulkhead.com/"],
    ["Team17", "https://www.team17.com/"],
    ["Hooded Horse", "https://www.hoodedhorse.com/"],
    ["Rare", "https://www.rare.co.uk/"],
    ["Xbox Game Studios", "https://www.xbox.com/en-GB/xbox-game-studios"],
    ["Microsoft Studios", "https://www.xbox.com/en-GB/xbox-game-studios"],
    ["Sumo Digital", "https://www.sumo-digital.com/"],
];

// Builds a span from text, turning known company names into links.
function linkCompanies(text) {
    const span = el("span");
    let rest = text;
    while (rest) {
        let best = null;
        for (const [name, url] of companyLinks) {
            const at = rest.search(new RegExp(`\\b${name}\\b`));
            if (at >= 0 && (!best || at < best.at)) best = { at, name, url };
        }
        if (!best) { span.append(rest); break; }
        span.append(rest.slice(0, best.at));
        const link = el("a", "companyLink", best.name);
        link.href = best.url;
        link.target = "_blank";
        link.rel = "noopener";
        span.appendChild(link);
        rest = rest.slice(best.at + best.name.length);
    }
    return span;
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

fetch(publishedGamesUrl).then(r => r.text()).then(data => {
    const xml = new DOMParser().parseFromString(data, "application/xml");

    for (const game of xml.getElementsByTagName("game")) {
        const timeline = document.getElementById(field(game, "category") === "other" ? "other" : "notable");
        const name = field(game, "name");
        const year = field(game, "released");
        const item = el("div", "tlItem");

        // Only label the line when the year changes
        // Other projects are listed without dates
        if (timeline.id !== "other" && year !== timeline.dataset.lastYear) item.appendChild(el("div", "tlYear", year));
        timeline.dataset.lastYear = year;

        const card = el("article", "tlCard");

        const image = el("div", "projectImage");
        const banner = field(game, "bannerUrl");
        if (banner) {
            const img = el("img");
            const onLoaded = () => {
                img.classList.add("loaded");
                try {
                    card.style.setProperty("--tint", imageTint(img));
                    card.classList.add("tinted");
                } catch (e) { /* colour unreadable: keep the neutral card */ }
            };
            img.onload = onLoaded;
            img.decoding = "async";
            if (timeline.children.length > 2) img.loading = "lazy";
            img.alt = name;
            img.src = banner;
            if (img.complete) onLoaded();
            image.appendChild(img);
        } else {
            image.classList.add("placeholder");
            image.textContent = "Coming soon";
        }
        card.appendChild(image);

        const body = el("div");
        body.appendChild(el("h2", "projectTitle", name));
        body.appendChild(el("p", "projectRole", field(game, "role")));

        const description = field(game, "description");
        if (description) body.appendChild(el("p", "projectDesc", description));

        const meta = el("p", "tlMeta");
        ["developer", "publisher"].forEach(tag => {
            const value = field(game, tag);
            if (value) meta.appendChild(linkCompanies(value));
        });
        body.appendChild(meta);

        // Shipped platforms get their own row, one tag each
        const platforms = field(game, "platforms").split(",").map(p => p.trim()).filter(Boolean);
        if (platforms.length) {
            const row = el("div", "tlPlatforms");
            row.appendChild(el("span", "tlPlatformsLabel", "Platforms"));
            const list = el("ul", "platformTags");
            platforms.forEach(p => list.appendChild(el("li", null, p)));
            row.appendChild(list);
            body.appendChild(row);
        }

        const steam = field(game, "steamUrl");
        if (steam) {
            const link = el("a", "projectLink", "View on Steam");
            link.href = steam;
            link.target = "_blank";
            link.rel = "noopener";
            body.appendChild(link);
        }

        card.appendChild(body);
        item.appendChild(card);
        timeline.appendChild(item);
    }
});
