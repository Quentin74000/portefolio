const SPAWN_INTERVAL_MIN = 2000;
const SPAWN_INTERVAL_MAX = 8000;
const SPEED = 120;
let spawnTimer = null;

// Ship creation
function getLayer() {
    let layer = document.getElementById("star-layer");
    if (layer) return layer;

    layer = document.createElement("div");
    layer.id = "star-layer";
    layer.style.position = "fixed";
    layer.style.inset = "0";
    layer.style.pointerEvents = "none";
    layer.style.overflow = "visible";
    layer.style.zIndex = "1";
    document.body.appendChild(layer);

    return layer;
}

// Ship over background and below content
function elevateContent() {
    const layer = document.getElementById("star-layer");

    Array.from(document.body.children).forEach(el => {
        if (el === layer) return;
        if (!(el instanceof HTMLElement)) return;

        const style = window.getComputedStyle(el);
        const z = parseInt(style.zIndex, 10);

        if (style.position === "static") {
            el.style.position = "relative";
        }

        if (isNaN(z)) {
            el.style.zIndex = "2";
        }
    });
}

// Ship spawns and moves
function spawnStarDestroyer() {
    const layer = getLayer();

    const img = new Image();
    img.src = "assets/Star_Destroyer.png";
    img.alt = "Star Destroyer";

    img.style.position = "absolute";
    img.style.pointerEvents = "none";
    img.style.willChange = "transform, left, top";
    img.style.width = "120px";

    const fromLeft = Math.random() < 0.5;
    if (!fromLeft) img.style.transform = "scaleX(-1)";

    layer.appendChild(img);

    img.onload = () => {
        const width = img.clientWidth;
        const height = img.clientHeight;

        const y = Math.random() * (window.innerHeight - height);
        img.style.top = `${y}px`;

        let x = fromLeft ? -width - 20 : window.innerWidth + 20;
        img.style.left = `${x}px`;

        let lastTime = performance.now();

        function animate(now) {
            const dt = (now - lastTime) / 1000;
            lastTime = now;

            x += (fromLeft ? SPEED : -SPEED) * dt;
            img.style.left = `${x}px`;

            const rect = img.getBoundingClientRect();
            if (rect.right < -50 || rect.left > window.innerWidth + 50) {
                img.remove();
                return;
            }

            requestAnimationFrame(animate);
        }

        requestAnimationFrame(animate);
    };

    // If the ship has a problem (name, etc...), this instantly remove it
    img.onerror = () => img.remove();
}

// Ship spawn loop
function scheduleSpawn() {
    spawnStarDestroyer();

    spawnTimer = setTimeout(() => {
        scheduleSpawn();
    }, Math.random() * (SPAWN_INTERVAL_MAX - SPAWN_INTERVAL_MIN) + SPAWN_INTERVAL_MIN);
}

// Initialization (when the page is loaded)
document.addEventListener("DOMContentLoaded", () => {
    console.log('main.js loaded — DOMContentLoaded'); // debug
    getLayer();
    elevateContent();
    scheduleSpawn();
});

function openClick(index = 0) {
    const els = document.getElementsByClassName("click");
    const el = els[index];
    if (el) {
        el.classList.add("open");
    }
}

function closeClick(index = 0) {
    const els = document.getElementsByClassName("click");
    const el = els[index];
    if (el) {
        el.classList.remove("open");
    }
}

document.querySelectorAll(".click").forEach((overlay, i) => {
    overlay.addEventListener("click", (e) => {
        if (e.target === overlay) closeClick(i);
    });
});
document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") {
        document.querySelectorAll(".click.open").forEach((el) => el.classList.remove("open"));
    }
});
