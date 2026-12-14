// Renders publishedGames.xml as a vertical timeline (newest first, as listed in the XML).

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

// Slides a <details> element open and closed instead of snapping.
function animateDetails(details, summary, content) {
    const duration = 350;
    const easing = "cubic-bezier(.2, .7, .2, 1)";
    let running = null;

    summary.addEventListener("click", e => {
        e.preventDefault();
        if (running) running.cancel();

        const opening = !details.classList.contains("expanded");
        details.classList.toggle("expanded", opening);
        if (opening) details.open = true;   // open first so the content can be measured

        const full = content.scrollHeight;
        const from = opening ? 0 : content.offsetHeight;
        const to = opening ? full : 0;

        content.style.overflow = "hidden";
        running = content.animate(
            [{ height: `${from}px`, opacity: opening ? 0 : 1 }, { height: `${to}px`, opacity: opening ? 1 : 0 }],
            { duration, easing }
        );
        running.onfinish = () => {
            if (!opening) details.open = false;
            content.style.overflow = "";
            running = null;
        };
    });
}

// When arriving with a project in the URL (e.g. #manor-lords, from the
// About Me tiles), scroll to that card and highlight it.
function focusProjectFromHash() {
    const id = decodeURIComponent(location.hash.slice(1));
    const item = id && document.getElementById(id);
    if (!item) return;

    const card = item.querySelector(".tlCard");
    document.querySelectorAll(".tlCard.focused").forEach(c => c.classList.remove("focused"));
    card.classList.add("focused");
    item.scrollIntoView({ behavior: "smooth", block: "center" });

    // Stay highlighted until the visitor moves on to the page themselves
    const release = () => card.classList.remove("focused");
    card.addEventListener("mouseleave", release, { once: true });
    window.addEventListener("wheel", release, { once: true, passive: true });
    window.addEventListener("touchmove", release, { once: true, passive: true });
}

window.addEventListener("hashchange", focusProjectFromHash);

fetch(publishedGamesUrl).then(r => r.text()).then(data => {
    const xml = new DOMParser().parseFromString(data, "application/xml");

    for (const game of xml.getElementsByTagName("game")) {
        const timeline = document.getElementById(field(game, "category") === "other" ? "other" : "notable");
        const name = field(game, "name");
        const year = field(game, "released");
        const item = el("div", "tlItem");
        item.id = projectSlug(name);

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

        // Detailed breakdown, collapsed behind "Read more". Blank lines in the
        // XML separate paragraphs.
        const breakdown = field(game, "breakdown");
        if (breakdown) {
            const details = el("details", "breakdown");
            const summary = el("summary");
            summary.appendChild(el("span", "breakdownMore", "Read more"));
            summary.appendChild(el("span", "breakdownLess", "Show less"));
            details.appendChild(summary);
            const content = el("div", "breakdownContent");
            breakdown.split(/\n\s*\n/).map(p => p.trim()).filter(Boolean)
                .forEach(p => content.appendChild(el("p", null, p)));
            details.appendChild(content);
            body.appendChild(details);
            animateDetails(details, summary, content);
        }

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

    focusProjectFromHash();
});
