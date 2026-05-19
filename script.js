/* ========================
   SHARED STATE
======================== */
let animationSpeed = 1;

function sleep(ms) {
    return new Promise(r => setTimeout(r, ms / animationSpeed));
}

function updateSpeedText() {
    document.getElementById("speed-value").innerText      = animationSpeed + "x";
    document.getElementById("speed-value-sort").innerText = animationSpeed + "x";
}

function increaseSpeed() {
    if (animationSpeed < 5) { animationSpeed = Math.round((animationSpeed + 0.5) * 10) / 10; updateSpeedText(); }
}

function decreaseSpeed() {
    if (animationSpeed > 0.5) { animationSpeed = Math.round((animationSpeed - 0.5) * 10) / 10; updateSpeedText(); }
}

/* ========================
   TOWER OF HANOI
======================== */
const tower1 = document.getElementById("tower1");
const tower2 = document.getElementById("tower2");
const tower3 = document.getElementById("tower3");
const hanoiMovesText = document.getElementById("hanoi-moves");

let hanoiMoves = 0;
let towers = [[4,3,2,1],[],[]];

const diskColors = {
    1: "#f06464",
    2: "#f0b429",
    3: "#2dd4a0",
    4: "#4f8ef7"
};

function renderTowers() {
    const els = [tower1, tower2, tower3];
    els.forEach(el => el.innerHTML = "");
    towers.forEach((tower, i) => {
        tower.forEach(size => {
            const disk = document.createElement("div");
            disk.classList.add("disk");
            disk.style.width      = `${size * 23}px`;
            disk.style.background = diskColors[size];
            els[i].appendChild(disk);
        });
    });
}

renderTowers();

async function moveDisk(from, to) {
    const disk = towers[from].pop();
    towers[to].push(disk);
    hanoiMoves++;
    hanoiMovesText.innerText = hanoiMoves;
    renderTowers();
    await sleep(420);
}

async function hanoi(n, from, aux, to) {
    if (n === 1) { await moveDisk(from, to); return; }
    await hanoi(n - 1, from, to, aux);
    await moveDisk(from, to);
    await hanoi(n - 1, aux, from, to);
}

async function startHanoi() {
    towers = [[4,3,2,1],[],[]];
    hanoiMoves = 0;
    hanoiMovesText.innerText = 0;
    renderTowers();
    await hanoi(4, 0, 1, 2);
}

function resetHanoi() {
    towers = [[4,3,2,1],[],[]];
    hanoiMoves = 0;
    hanoiMovesText.innerText = 0;
    renderTowers();
}

/* ========================
   SORTING — SHARED
======================== */
const container      = document.getElementById("array-container");
const sortMovesText  = document.getElementById("sort-moves");
let sortMoves = 0;
let array     = [];

function generateArray() {
    container.innerHTML = "";
    array     = [];
    sortMoves = 0;
    sortMovesText.innerText = 0;

    for (let i = 0; i < 28; i++) {
        const value = Math.floor(Math.random() * 230) + 20;
        array.push(value);

        const bar = document.createElement("div");
        bar.classList.add("bar");
        bar.style.height = `${value}px`;
        container.appendChild(bar);
    }
}

generateArray();

function updateBars(active = [], compare = [], sorted = [], pivot = []) {
    const bars = document.querySelectorAll(".bar");
    bars.forEach((bar, i) => {
        bar.style.height = `${array[i]}px`;
        bar.classList.remove("active", "compare", "pivot");
        if (!sorted.length) { /* preserve sorted unless full array passed */ }
        if (sorted.includes(i))  bar.classList.add("sorted");
        if (pivot.includes(i))   bar.classList.add("pivot");
        else if (active.includes(i))  bar.classList.add("active");
        else if (compare.includes(i)) bar.classList.add("compare");
    });
}

async function swap(arr, i, j, pivot = []) {
    sortMoves++;
    sortMovesText.innerText = sortMoves;
    updateBars([i, j], [], [], pivot);
    await sleep(90);
    [arr[i], arr[j]] = [arr[j], arr[i]];
    updateBars([i, j], [], [], pivot);
    await sleep(90);
}

/* ========================
   ALGORITHM INFO DATA
======================== */
const cxWidth = {
    "O(1)":        "7%",
    "O(log n)":    "18%",
    "O(n)":        "34%",
    "O(n log n)":  "56%",
    "O(n²)":       "85%",
};

const algoData = {
    bubble: {
        name: "Tri à Bulles",
        desc: "Compare répétitivement les éléments adjacents et les échange s'ils sont dans le mauvais ordre. Simple à comprendre mais inefficace sur les grands ensembles.",
        best: "O(n)", avg: "O(n²)", worst: "O(n²)", space: "O(1)",
        stable: true, color: "var(--amber)"
    },
    selection: {
        name: "Tri par Sélection",
        desc: "Trouve l'élément minimum de la partie non triée et le déplace vers la partie triée. Effectue O(n²) comparaisons quelle que soit l'entrée.",
        best: "O(n²)", avg: "O(n²)", worst: "O(n²)", space: "O(1)",
        stable: false, color: "var(--purple)"
    },
    insertion: {
        name: "Tri par Insertion",
        desc: "Construit le tableau trié un élément à la fois en insérant chaque nouvel élément à sa bonne position. Très efficace sur des données quasi-triées.",
        best: "O(n)", avg: "O(n²)", worst: "O(n²)", space: "O(1)",
        stable: true, color: "var(--green)"
    },
    merge: {
        name: "Tri Fusion",
        desc: "Algorithme diviser-pour-régner qui divise récursivement le tableau en deux, trie chaque moitié puis les fusionne. Garantit O(n log n) dans tous les cas.",
        best: "O(n log n)", avg: "O(n log n)", worst: "O(n log n)", space: "O(n)",
        stable: true, color: "var(--accent)"
    },
    quick: {
        name: "Tri Rapide",
        desc: "Sélectionne un pivot et partitionne le tableau autour de lui, triant récursivement les sous-tableaux. Extrêmement rapide en pratique avec O(n log n) en moyenne.",
        best: "O(n log n)", avg: "O(n log n)", worst: "O(n²)", space: "O(log n)",
        stable: false, color: "var(--red)"
    }
};

let currentAlgo = "bubble";

function selectAlgo(name) {
    currentAlgo = name;
    document.querySelectorAll(".algo-tab").forEach(t => t.classList.remove("active"));
    document.querySelector(`.algo-tab[data-algo="${name}"]`).classList.add("active");

    const d = algoData[name];
    document.getElementById("algo-dot").style.background = d.color;
    document.getElementById("algo-title").innerText      = d.name;
    document.getElementById("algo-desc").innerText       = d.desc;

    const badge = document.getElementById("algo-badge");
    badge.innerText = d.stable ? "Stable" : "Instable";
    badge.classList.toggle("unstable", !d.stable);

    function setCx(barId, valId, val) {
        document.getElementById(valId).innerText   = val;
        document.getElementById(barId).style.width = cxWidth[val] || "40%";
    }
    setCx("cx-best-bar",  "algo-best",  d.best);
    setCx("cx-avg-bar",   "algo-avg",   d.avg);
    setCx("cx-worst-bar", "algo-worst", d.worst);
    setCx("cx-space-bar", "algo-space", d.space);
}

function runCurrentSort() {
    sortMoves = 0;
    sortMovesText.innerText = 0;
    generateArray();
    setTimeout(() => {
        switch (currentAlgo) {
            case "bubble":    bubbleSort();    break;
            case "selection": selectionSort(); break;
            case "insertion": insertionSort(); break;
            case "merge":     mergeSort();     break;
            case "quick":     quickSort();     break;
        }
    }, 60);
}

selectAlgo("bubble");

/* ========================
   BUBBLE SORT
======================== */
async function bubbleSort() {
    const bars = document.querySelectorAll(".bar");
    for (let i = 0; i < array.length; i++) {
        for (let j = 0; j < array.length - i - 1; j++) {
            updateBars([], [j, j + 1]);
            await sleep(140);
            if (array[j] > array[j + 1]) await swap(array, j, j + 1);
        }
        bars[array.length - i - 1].classList.add("sorted");
    }
    updateBars([], [], [...Array(array.length).keys()]);
}

/* ========================
   SELECTION SORT
======================== */
async function selectionSort() {
    let sorted = [];
    for (let i = 0; i < array.length; i++) {
        let min = i;
        for (let j = i + 1; j < array.length; j++) {
            updateBars([min], [j], sorted);
            await sleep(55);
            if (array[j] < array[min]) min = j;
        }
        await swap(array, i, min);
        sorted.push(i);
        updateBars([], [], sorted);
    }
}

/* ========================
   INSERTION SORT
======================== */
async function insertionSort() {
    let sorted = [0];
    for (let i = 1; i < array.length; i++) {
        let key = array[i], j = i - 1;
        updateBars([i], [], sorted);
        await sleep(80);
        while (j >= 0 && array[j] > key) {
            sortMoves++;
            sortMovesText.innerText = sortMoves;
            array[j + 1] = array[j];
            updateBars([j, j + 1], [], sorted);
            j--;
            await sleep(180);
        }
        array[j + 1] = key;
        sorted.push(i);
        updateBars([], [], sorted);
        await sleep(70);
    }
}

/* ========================
   MERGE SORT
======================== */
async function mergeSort() {
    await mergeSortHelper(0, array.length - 1);
    updateBars([], [], [...Array(array.length).keys()]);
}
async function mergeSortHelper(left, right) {
    if (left >= right) return;
    const mid = Math.floor((left + right) / 2);
    await mergeSortHelper(left, mid);
    await mergeSortHelper(mid + 1, right);
    await merge(left, mid, right);
}
async function merge(left, mid, right) {
    const leftArr  = array.slice(left, mid + 1);
    const rightArr = array.slice(mid + 1, right + 1);
    let i = 0, j = 0, k = left;
    while (i < leftArr.length && j < rightArr.length) {
        updateBars([k], [left + i, mid + 1 + j]);
        await sleep(90);
        sortMoves++; sortMovesText.innerText = sortMoves;
        if (leftArr[i] <= rightArr[j]) array[k++] = leftArr[i++];
        else                           array[k++] = rightArr[j++];
        updateBars([k - 1], []); await sleep(45);
    }
    while (i < leftArr.length) { sortMoves++; sortMovesText.innerText = sortMoves; array[k++] = leftArr[i++]; updateBars([k-1],[]); await sleep(45); }
    while (j < rightArr.length){ sortMoves++; sortMovesText.innerText = sortMoves; array[k++] = rightArr[j++];updateBars([k-1],[]); await sleep(45); }
}

/* ========================
   QUICK SORT
======================== */
async function quickSort() {
    await quickSortHelper(0, array.length - 1);
    updateBars([], [], [...Array(array.length).keys()]);
}
async function quickSortHelper(low, high) {
    if (low >= high) return;
    const pi = await partition(low, high);
    await quickSortHelper(low, pi - 1);
    await quickSortHelper(pi + 1, high);
}
async function partition(low, high) {
    const pivotVal = array[high];
    let i = low - 1;
    for (let j = low; j < high; j++) {
        updateBars([], [j], [], [high]);
        await sleep(90);
        sortMoves++; sortMovesText.innerText = sortMoves;
        if (array[j] <= pivotVal) { i++; await swap(array, i, j, [high]); }
    }
    await swap(array, i + 1, high);
    return i + 1;
}

/* ========================
   BST (section 03)
======================== */
const treeContainer  = document.getElementById("tree-container");
const treeCountText  = document.getElementById("tree-count");
let root = null, treeCount = 0, bstAnimating = false;
let nodeElements = new Map();

class TreeNode {
    constructor(v) { this.value = v; this.left = null; this.right = null; }
}

function insertBST(node, value) {
    if (!node) return new TreeNode(value);
    if (value < node.value) node.left  = insertBST(node.left,  value);
    else                    node.right = insertBST(node.right, value);
    return node;
}

function resetTree() {
    root = null; treeCount = 0;
    treeCountText.innerText = 0;
    treeContainer.innerHTML = "";
    nodeElements.clear();
    const sp = document.getElementById("bst-status-pill");
    if (sp) sp.style.display = "none";
}

function computePositions(node, minX, maxX, depth, pos) {
    if (!node) return;
    const x = (minX + maxX) / 2;
    const y = depth * 72 + 40;
    pos.set(node, { x, y });
    computePositions(node.left,  minX, x,    depth + 1, pos);
    computePositions(node.right, x,    maxX, depth + 1, pos);
}

function drawLine(x1, y1, x2, y2, active, container) {
    const dx = x2 - x1, dy = y2 - y1;
    const len = Math.sqrt(dx*dx + dy*dy);
    const ang = Math.atan2(dy, dx) * 180 / Math.PI;
    const line = document.createElement("div");
    line.classList.add("link");
    if (active) line.classList.add("link-active");
    line.style.width = len + "px";
    line.style.left  = x1 + "px";
    line.style.top   = y1 + "px";
    line.style.transform = `rotate(${ang}deg)`;
    container.appendChild(line);
}

function drawTree(highlightNew = null) {
    treeContainer.innerHTML = ""; nodeElements.clear();
    if (!root) return;
    const W = treeContainer.clientWidth;
    const pos = new Map();
    computePositions(root, 0, W, 0, pos);
    drawNodesRec(root, pos, highlightNew, treeContainer, nodeElements);
}

function drawNodesRec(node, pos, highlightNew, container, elMap) {
    if (!node) return;
    const {x,y} = pos.get(node);
    if (node.left)  { const c=pos.get(node.left);  drawLine(x,y,c.x,c.y,false,container); drawNodesRec(node.left, pos,highlightNew,container,elMap); }
    if (node.right) { const c=pos.get(node.right); drawLine(x,y,c.x,c.y,false,container); drawNodesRec(node.right,pos,highlightNew,container,elMap); }
    const div = document.createElement("div");
    div.classList.add("node");
    div.innerText  = node.value;
    div.style.left = x + "px";
    div.style.top  = y + "px";
    if (node.value === highlightNew) div.classList.add("node-new");
    elMap.set(node, div);
    container.appendChild(div);
}

async function insertNodeAnimated() {
    if (bstAnimating) return;
    const val = parseInt(document.getElementById("tree-value").value);
    if (isNaN(val)) return;
    bstAnimating = true;
    const path = [];
    let cur = root;
    while (cur) { path.push(cur); cur = val < cur.value ? cur.left : cur.right; }
    drawTree();
    for (const n of path) {
        const el = nodeElements.get(n);
        if (el) { el.classList.add("node-active"); await sleep(380); el.classList.remove("node-active"); el.classList.add("node-visited"); await sleep(120); }
    }
    nodeElements.forEach(el => el.classList.remove("node-visited"));
    root = insertBST(root, val);
    treeCount++; treeCountText.innerText = treeCount;
    drawTree(val);
    document.getElementById("tree-value").value = "";
    bstAnimating = false;
}

async function searchNodeAnimated() {
    if (bstAnimating) return;
    const val = parseInt(document.getElementById("tree-value").value);
    if (isNaN(val) || !root) return;
    bstAnimating = true;
    drawTree();
    let cur = root, found = false;
    while (cur) {
        const el = nodeElements.get(cur);
        if (el) { el.classList.add("node-active"); await sleep(480); }
        if (val === cur.value) {
            if (el) { el.classList.remove("node-active"); el.classList.add("node-found"); }
            found = true; break;
        } else {
            if (el) { el.classList.remove("node-active"); el.classList.add("node-visited"); }
            cur = val < cur.value ? cur.left : cur.right;
        }
    }
    const pill = document.getElementById("bst-status-pill");
    const statusEl = document.getElementById("bst-status");
    if (pill && statusEl) {
        pill.style.display   = "flex";
        statusEl.innerText   = found ? `✓ Trouvé ${val}` : `✗ Non trouvé ${val}`;
        statusEl.style.color = found ? "var(--green)" : "var(--red)";
    }
    await sleep(1400);
    nodeElements.forEach(el => el.classList.remove("node-found","node-visited","node-active","node-notfound"));
    bstAnimating = false;
}

/* ========================
   ABR — SECTION 04
======================== */
const abrContainer  = document.getElementById("abr-container");
const abrCountText  = document.getElementById("abr-count");
const abrHeightText = document.getElementById("abr-height");

let abrRoot       = null;
let abrCount      = 0;
let abrAnimating  = false;
let abrNodeEls    = new Map();

class AbrNode {
    constructor(v) { this.value = v; this.left = null; this.right = null; }
}

/* --- helpers --- */
function abrInsertNode(node, val) {
    if (!node) return new AbrNode(val);
    if (val < node.value) node.left  = abrInsertNode(node.left,  val);
    else if (val > node.value) node.right = abrInsertNode(node.right, val);
    return node;
}

function abrMinNode(node) {
    let cur = node;
    while (cur.left) cur = cur.left;
    return cur;
}

function abrDeleteNode(node, val) {
    if (!node) return null;
    if (val < node.value) { node.left  = abrDeleteNode(node.left,  val); }
    else if (val > node.value) { node.right = abrDeleteNode(node.right, val); }
    else {
        if (!node.left)  return node.right;
        if (!node.right) return node.left;
        const succ = abrMinNode(node.right);
        node.value = succ.value;
        node.right = abrDeleteNode(node.right, succ.value);
    }
    return node;
}

function abrHeight(node) {
    if (!node) return 0;
    return 1 + Math.max(abrHeight(node.left), abrHeight(node.right));
}

/* --- layout --- */
function abrComputePos(node, minX, maxX, depth, pos) {
    if (!node) return;
    const x = (minX + maxX) / 2;
    const y = depth * 68 + 38;
    pos.set(node, {x, y});
    abrComputePos(node.left,  minX, x,    depth + 1, pos);
    abrComputePos(node.right, x,    maxX, depth + 1, pos);
}

function abrDrawTree(highlightNew = null, deleteVal = null) {
    abrContainer.innerHTML = "";
    abrNodeEls.clear();
    if (!abrRoot) return;
    const W = abrContainer.clientWidth;
    const pos = new Map();
    abrComputePos(abrRoot, 0, W, 0, pos);
    abrDrawRec(abrRoot, pos, highlightNew, deleteVal);
}

function abrDrawRec(node, pos, highlightNew, deleteVal) {
    if (!node) return;
    const {x, y} = pos.get(node);
    if (node.left) {
        const c = pos.get(node.left);
        drawLine(x, y, c.x, c.y, false, abrContainer);
        abrDrawRec(node.left, pos, highlightNew, deleteVal);
    }
    if (node.right) {
        const c = pos.get(node.right);
        drawLine(x, y, c.x, c.y, false, abrContainer);
        abrDrawRec(node.right, pos, highlightNew, deleteVal);
    }
    const div = document.createElement("div");
    div.classList.add("node");
    div.innerText  = node.value;
    div.style.left = x + "px";
    div.style.top  = y + "px";
    if (node.value === highlightNew) div.classList.add("node-new");
    if (node.value === deleteVal)    div.classList.add("node-delete");
    abrNodeEls.set(node, div);
    abrContainer.appendChild(div);
}

function abrUpdateStats() {
    abrCountText.innerText  = abrCount;
    abrHeightText.innerText = abrHeight(abrRoot);
}

function abrShowStatus(msg, color) {
    const pill = document.getElementById("abr-status-pill");
    const el   = document.getElementById("abr-status");
    pill.style.display = "flex";
    el.innerText       = msg;
    el.style.color     = color;
}

/* --- insert --- */
async function abrInsert() {
    if (abrAnimating) return;
    const val = parseInt(document.getElementById("abr-value").value);
    if (isNaN(val)) return;
    abrAnimating = true;

    // animate path
    const path = [];
    let cur = abrRoot;
    while (cur) { path.push(cur); cur = val < cur.value ? cur.left : cur.right; }
    abrDrawTree();
    for (const n of path) {
        const el = abrNodeEls.get(n);
        if (el) { el.classList.add("node-active"); await sleep(300); el.classList.remove("node-active"); el.classList.add("node-visited"); await sleep(100); }
    }
    abrNodeEls.forEach(el => el.classList.remove("node-visited"));

    abrRoot = abrInsertNode(abrRoot, val);
    abrCount++;
    abrDrawTree(val);
    abrUpdateStats();
    abrShowStatus(`✓ Inséré : ${val}`, "var(--green)");
    document.getElementById("abr-value").value = "";
    abrAnimating = false;
}

/* --- delete --- */
async function abrDelete() {
    if (abrAnimating || !abrRoot) return;
    const val = parseInt(document.getElementById("abr-value").value);
    if (isNaN(val)) return;
    abrAnimating = true;

    // find path to node
    const path = [];
    let cur = abrRoot, found = false;
    while (cur) {
        path.push(cur);
        if (cur.value === val) { found = true; break; }
        cur = val < cur.value ? cur.left : cur.right;
    }

    abrDrawTree();

    if (!found) {
        // animate search fail
        for (const n of path) {
            const el = abrNodeEls.get(n);
            if (el) { el.classList.add("node-active"); await sleep(250); el.classList.remove("node-active"); el.classList.add("node-visited"); await sleep(80); }
        }
        abrNodeEls.forEach(el => el.classList.remove("node-visited"));
        abrShowStatus(`✗ Introuvable : ${val}`, "var(--red)");
        abrAnimating = false;
        return;
    }

    // animate path then highlight target
    for (let i = 0; i < path.length - 1; i++) {
        const el = abrNodeEls.get(path[i]);
        if (el) { el.classList.add("node-active"); await sleep(280); el.classList.remove("node-active"); el.classList.add("node-visited"); await sleep(80); }
    }
    abrNodeEls.forEach(el => el.classList.remove("node-visited"));

    // flash delete
    abrDrawTree(null, val);
    await sleep(700);

    abrRoot = abrDeleteNode(abrRoot, val);
    abrCount = Math.max(0, abrCount - 1);
    abrDrawTree();
    abrUpdateStats();
    abrShowStatus(`🗑 Supprimé : ${val}`, "var(--red)");
    document.getElementById("abr-value").value = "";
    abrAnimating = false;
}

/* --- reset --- */
function abrReset() {
    abrRoot = null; abrCount = 0;
    abrContainer.innerHTML = "";
    abrNodeEls.clear();
    abrUpdateStats();
    document.getElementById("abr-result").innerHTML = '<span class="result-placeholder">Insérez des valeurs puis lancez un parcours…</span>';
    document.getElementById("abr-status-pill").style.display = "none";
    document.querySelectorAll(".trav-btn").forEach(b => b.classList.remove("trav-active"));
}

/* --- traversals --- */
function collectInorder(node, arr)   { if (!node) return; collectInorder(node.left, arr); arr.push(node.value); collectInorder(node.right, arr); }
function collectPreorder(node, arr)  { if (!node) return; arr.push(node.value); collectPreorder(node.left, arr); collectPreorder(node.right, arr); }
function collectPostorder(node, arr) { if (!node) return; collectPostorder(node.left, arr); collectPostorder(node.right, arr); arr.push(node.value); }

function collectPath(type, node, arr) {
    if (type === "inorder")   collectInorder(node, arr);
    if (type === "preorder")  collectPreorder(node, arr);
    if (type === "postorder") collectPostorder(node, arr);
}

// build a map: value → AbrNode (for visual highlighting)
function buildValueMap(node, m) {
    if (!node) return;
    m.set(node.value, node);
    buildValueMap(node.left, m);
    buildValueMap(node.right, m);
}

async function abrTraverse(type) {
    if (abrAnimating || !abrRoot) return;
    abrAnimating = true;

    // update tab highlight
    document.querySelectorAll(".trav-btn").forEach(b => b.classList.remove("trav-active"));
    document.querySelector(`.trav-btn[data-trav="${type}"]`).classList.add("trav-active");

    const order = [];
    collectPath(type, abrRoot, order);

    // build result tokens (static display first)
    const resultEl = document.getElementById("abr-result");
    resultEl.innerHTML = "";
    const tokens = [];
    order.forEach((v, idx) => {
        const span = document.createElement("span");
        span.classList.add("result-token");
        span.innerText = v;
        span.id        = `tok-${idx}`;
        resultEl.appendChild(span);
        tokens.push(span);
        if (idx < order.length - 1) {
            const arrow = document.createElement("span");
            arrow.classList.add("result-arrow");
            arrow.innerText = "→";
            resultEl.appendChild(arrow);
        }
    });

    // build value→node map
    const valMap = new Map();
    buildValueMap(abrRoot, valMap);

    // redraw fresh
    abrDrawTree();

    const colors = { preorder: "var(--amber)", inorder: "var(--green)", postorder: "var(--purple)" };
    const nodeClass = { preorder: "node-active", inorder: "node-trav", postorder: "node-active" };
    const doneClass = "node-trav-done";

    for (let i = 0; i < order.length; i++) {
        const v   = order[i];
        const n   = valMap.get(v);
        const el  = n ? abrNodeEls.get(n) : null;
        const tok = tokens[i];

        // highlight token
        tok.classList.add("tok-highlight");
        tok.style.background   = `rgba(${colorToRgb(colors[type])},0.22)`;
        tok.style.borderColor  = colors[type];
        tok.style.color        = colors[type];

        if (el) { el.classList.add(nodeClass[type]); }

        await sleep(400);

        if (el) { el.classList.remove(nodeClass[type]); el.classList.add(doneClass); }
        tok.classList.remove("tok-highlight");
        tok.style.background  = "";
        tok.style.borderColor = "";
        tok.style.color       = colors[type];
    }

    abrShowStatus(`Parcours ${type} terminé`, colors[type]);
    abrAnimating = false;
}

function colorToRgb(cssVar) {
    const map = {
        "var(--amber)":  "240,180,41",
        "var(--green)":  "45,212,160",
        "var(--purple)": "155,129,245",
        "var(--accent)": "79,142,247",
        "var(--red)":    "240,100,100",
    };
    return map[cssVar] || "79,142,247";
}