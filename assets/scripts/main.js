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

function buildProjectsPage() {
    fetch(publishedGamesUrl).then(r => r.text()).then(data => {
        const xml = new DOMParser().parseFromString(data, "application/xml");
        const list = document.getElementById("projectList");

        for (const game of xml.getElementsByTagName("game")) {
            const name = field(game, "name");
            const card = el("article", "project");

            const image = el("div", "projectImage");
            const banner = field(game, "bannerUrl");
            if (banner) {
                const img = el("img");
                img.onload = () => img.classList.add("loaded");
                img.decoding = "async";
                if (list.children.length > 1) img.loading = "lazy";
                img.alt = name;
                img.src = banner;
                if (img.complete) img.classList.add("loaded");
                image.appendChild(img);
            } else {
                image.classList.add("placeholder");
                image.textContent = "Coming soon";
            }
            card.appendChild(image);

            const body = el("div", "projectBody");
            body.appendChild(el("p", "projectYear", field(game, "released")));
            body.appendChild(el("h2", "projectTitle", name));
            body.appendChild(el("p", "projectRole", field(game, "role")));

            const description = field(game, "description");
            if (description) body.appendChild(el("p", "projectDesc", description));

            const meta = el("dl", "projectMeta");
            [["Developer", "developer"], ["Publisher", "publisher"], ["Platforms", "platforms"]].forEach(([label, tag]) => {
                const value = field(game, tag);
                if (!value) return;
                meta.appendChild(el("dt", null, label));
                meta.appendChild(el("dd", null, value));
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
            list.appendChild(card);
        }
    });
}

buildProjectsPage();
