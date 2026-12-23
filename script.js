
const tree = document.getElementById("tree");
const ornamentTray = document.getElementById("ornament-buttons");

let selectedColor = null;
const savedTheme = localStorage.getItem("christmasTree-theme");

if (savedTheme === "vintage" || savedTheme === "magic") {
    document.body.classList.remove("theme-vintage", "theme-magic");
    document.body.classList.add(`theme-${savedTheme}`);
}

let currentLightMode = getSavedLightMode();

const ornamentCollections = {
    vintage: [
        "red-bauble",
        "gold-bauble",
        "silver-bauble",
        "emerald-bauble",
        "gold-finial",
        "candy-cane",
        "velvet-bow",
        "gold-bell",
        "crystal-snowflake"
    ],

    magic: [
        "pink-bauble",
        "mint-bauble",
        "lavender-bauble",
        "blue-bauble",
        "candy-cane",
        "heart",
        "pink-bow",
        "gingerbread",
        "snowflake"
    ]
};

function renderOrnamentTray() {
    const theme = document.body.classList.contains("theme-magic")
        ? "magic"
        : "vintage";

    ornamentTray.innerHTML = "";
    selectedColor = null;

    ornamentCollections[theme].forEach(name => {
        const button = document.createElement("button");

        button.classList.add("ornament", `${theme}-${name}`);

        button.style.backgroundImage =
            `url("assets/${theme}/ornaments/${name}.png")`;

        button.title = name.replaceAll("-", " ");
        button.setAttribute("aria-label", button.title);

        button.addEventListener("click", () => {
            selectedColor = `${theme}-${name}`;

            ornamentTray.querySelectorAll(".ornament").forEach(item => {
                item.classList.remove("selected");
            });

            button.classList.add("selected");
        });

        ornamentTray.appendChild(button);
    });
}

renderOrnamentTray();

tree.addEventListener("click", event => {
    if (!selectedColor) return;

    const rect = tree.getBoundingClientRect();

    const x = ((event.clientX - rect.left) / rect.width) * 100;
    const y = ((event.clientY - rect.top) / rect.height) * 100;

    if (!isInsideTree(x, y)) return;

    const decoration = document.createElement("div");

    decoration.classList.add("decoration", selectedColor);
    applyOrnamentArtwork(decoration, selectedColor);

    decoration.style.left = `${x}%`;
    decoration.style.top = `${y}%`;

    decoration.addEventListener("click", event => {
        event.stopPropagation();
        decoration.remove();
        saveTree();
    });

    tree.appendChild(decoration);
    saveTree();
});

function addLights() {
    tree.querySelectorAll(".christmas-light").forEach(light => {
        light.remove();
    });

    const lightLayouts = {
        vintage: [
            [48, 15], [55, 19],
            [42, 23], [59, 25],
            [35, 29], [49, 31], [66, 32],
            [29, 38], [44, 36], [60, 39], [73, 38],
            [23, 45], [38, 46], [53, 44], [69, 48],
            [17, 55], [32, 53], [47, 57], [64, 54], [79, 56],
            [12, 65], [27, 63], [43, 66], [59, 64], [83, 66],
            [10, 77], [26, 75], [43, 79], [64, 76], [86, 78]
        ],

        magic: [
            [44, 20], [55, 22],
            [37, 28], [49, 30], [65, 29],
            [29, 39], [43, 37], [58, 40], [72, 41],
            [20, 50], [34, 51], [49, 48], [63, 52], [79, 51],
            [14, 61], [28, 60], [42, 63], [57, 60], [71, 64], [85, 63],
            [8, 73], [20, 75], [34, 72], [47, 76], [60, 73],
            [74, 76], [90, 73], [30, 79], [52, 80], [69, 79]
        ]
    };

    const theme = document.body.classList.contains("theme-magic")
        ? "magic"
        : "vintage";

    lightLayouts[theme].forEach(([x, y], index) => {
        const light = document.createElement("div");

        light.classList.add("christmas-light");
        light.style.left = `${x}%`;
        light.style.top = `${y}%`;
        light.style.animationDelay = `${index * 0.2}s`;

        tree.appendChild(light);
    });
}

addLights();
changeLights(currentLightMode);

function createSnow() {
    const scene = document.getElementById("christmas-scene");

    for (let i = 0; i < 100; i++) {
        const snowflake = document.createElement("div");

        snowflake.classList.add("snowflake");

        const size = Math.random() * 3 + 1;

        snowflake.style.width = `${size}px`;
        snowflake.style.height = `${size}px`;
        snowflake.style.left = `${Math.random() * 100}%`;
        snowflake.style.animationDuration = `${Math.random() * 8 + 4}s`;
        snowflake.style.animationDelay = `-${Math.random() * 12}s`;

        scene.appendChild(snowflake);
    }
}

createSnow();

const star = document.createElement("div");
star.classList.add("tree-star");
tree.appendChild(star);

function changeLights(mode) {
    currentLightMode = mode;
    document.querySelectorAll("#light-controls button").forEach(button => {
        button.classList.toggle(
            "active",
            button.getAttribute("onclick") === `changeLights('${mode}')`
        );
    });
    localStorage.setItem(getLightStorageKey(), mode);

    const lights = document.querySelectorAll(".christmas-light");

    const colors = [
        "#ff4444",
        "#44ff88",
        "#4488ff",
        "#ffdd44",
        "#ff66cc"
    ];

    lights.forEach((light, index) => {
        if (mode === "off") {
            light.style.display = "none";
        } else {
            light.style.display = "block";

            const color = mode === "warm"
                ? "#fff4b0"
                : colors[Math.floor(Math.random() * colors.length)];

            light.style.backgroundColor = color;
            light.style.color = color;
        }
    });
}

function resetTree() {
    const decorations = tree.querySelectorAll(".decoration");

    decorations.forEach(decoration => {
        decoration.remove();
    });

    saveTree();
}

function saveTree() {
    const decorations = tree.querySelectorAll(".decoration");

    const savedDecorations = Array.from(decorations).map(decoration => ({
        color: decoration.classList[1],
        x: decoration.style.left,
        y: decoration.style.top
    }));

    localStorage.setItem(
        getTreeStorageKey(),
        JSON.stringify(savedDecorations)
    );
}

function loadTree() {
    const savedTree = localStorage.getItem(getTreeStorageKey());

    if (!savedTree) return;

    const decorations = JSON.parse(savedTree);

    decorations.forEach(item => {
        const decoration = document.createElement("div");

        decoration.classList.add("decoration", item.color);
        applyOrnamentArtwork(decoration, item.color);

        decoration.style.left = item.x;
        decoration.style.top = item.y;

        decoration.addEventListener("click", event => {
            event.stopPropagation();
            decoration.remove();
            saveTree();
        });

        tree.appendChild(decoration);
    });
}

loadTree();

function changeTheme(theme) {
    saveTree();

    tree.querySelectorAll(".decoration").forEach(decoration => {
        decoration.remove();
    });

    document.body.classList.remove(
        "theme-vintage",
        "theme-magic"
    );

    document.body.classList.add(`theme-${theme}`);

    localStorage.setItem("christmasTree-theme", theme);

    addLights();
    changeLights(getSavedLightMode());
    renderOrnamentTray();
    loadTree();
}

function applyOrnamentArtwork(decoration, ornamentId) {
    const [theme, ...nameParts] = ornamentId.split("-");
    const name = nameParts.join("-");

    if (theme !== "vintage" && theme !== "magic") return;

    decoration.style.backgroundImage =
        `url("assets/${theme}/ornaments/${name}.png")`;

    decoration.classList.add("artwork-ornament");
}

function getTreeStorageKey() {
    const theme = document.body.classList.contains("theme-magic")
        ? "magic"
        : "vintage";

    return `christmasTree-${theme}`;
}

function getLightStorageKey() {
    return `${getTreeStorageKey()}-lightMode`;
}

function getSavedLightMode() {
    return localStorage.getItem(getLightStorageKey())
        || "warm";
}

const treeBoundaries = {
    vintage: [
        [50, 12],
        [63, 29],
        [70, 38],
        [79, 50],
        [88, 65],
        [94, 81],
        [6, 81],
        [12, 65],
        [21, 50],
        [30, 38],
        [37, 29]
    ],
    magic: [
        [50, 16],
        [64, 29],
        [74, 41],
        [83, 53],
        [91, 66],
        [95, 81],
        [5, 81],
        [9, 66],
        [17, 53],
        [26, 41],
        [36, 29]
    ]
};

function isInsideTree(x, y) {
    const theme = document.body.classList.contains("theme-magic")
        ? "magic"
        : "vintage";

    const boundary = treeBoundaries[theme];

    let inside = false;

    for (let i = 0, j = boundary.length - 1;
        i < boundary.length;
        j = i++) {

        const [xi, yi] = boundary[i];
        const [xj, yj] = boundary[j];

        const intersects =
            ((yi > y) !== (yj > y)) &&
            (x < (xj - xi) * (y - yi) / (yj - yi) + xi);

        if (intersects) {
            inside = !inside;
        }
    }

    return inside;
}
