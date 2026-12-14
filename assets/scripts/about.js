// About Me page: tints the intro card from the profile photo and shows
// the notable projects from publishedGames.xml as a strip of tiles.

function tintFrom(img, target) {
    const apply = () => {
        try {
            target.style.setProperty("--tint", imageTint(img));
            target.classList.add("tinted");
        } catch (e) { /* colour unreadable: keep the neutral card */ }
    };
    if (img.complete && img.naturalWidth) apply(); else img.addEventListener("load", apply);
}

tintFrom(document.getElementById("introPhoto"), document.getElementById("intro"));

fetch(publishedGamesUrl).then(r => r.text()).then(data => {
    const xml = new DOMParser().parseFromString(data, "application/xml");
    const grid = document.getElementById("featured");

    for (const game of xml.getElementsByTagName("game")) {
        const banner = field(game, "bannerUrl");
        if (field(game, "category") === "other" || !banner) continue;

        const tile = el("a", "featuredTile");
        tile.href = "/assets/content/PublishedGames.html#" + projectSlug(field(game, "name"));

        const img = el("img");
        img.alt = field(game, "name");
        img.decoding = "async";
        img.onload = () => img.classList.add("loaded");
        img.src = banner;
        if (img.complete) img.classList.add("loaded");
        tile.appendChild(img);

        const caption = el("div", "featuredCaption");
        caption.appendChild(el("span", "featuredName", field(game, "name")));
        caption.appendChild(el("span", "featuredRole", field(game, "role")));
        tile.appendChild(caption);

        grid.appendChild(tile);
    }
});
