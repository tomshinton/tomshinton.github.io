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
            img.onload = () => img.classList.add("loaded");
            img.decoding = "async";
            if (timeline.children.length > 2) img.loading = "lazy";
            img.alt = name;
            img.src = banner;
            if (img.complete) img.classList.add("loaded");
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
        ["developer", "publisher", "platforms"].forEach(tag => {
            const value = field(game, tag);
            if (value) meta.appendChild(el("span", null, value));
        });
        body.appendChild(meta);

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
