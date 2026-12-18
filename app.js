const STORAGE_KEY = "control_inventario_v1";
const CATEGORIES_KEY = "control_inventario_categories_v1";
const HISTORY_KEY = "control_inventario_history_v1";
const THEME_KEY = "control_inventario_theme_v1";
const MAX_HISTORY_ITEMS = 50;
const DEFAULT_CATEGORIES = [
    "General",
    "Alimentos",
    "Bebidas",
    "Limpieza",
    "Electrónica",
    "Periféricos",
];

let products = loadProducts();
let categories = loadCategories();
let historyLog = loadHistory();

// Referencias al DOM
const form = document.getElementById("product-form");
const formTitle = document.getElementById("form-title");
const productIdInput = document.getElementById("product-id");
const nombreInput = document.getElementById("nombre");
const categoriaSelect = document.getElementById("categoria");
const btnToggleCat = document.getElementById("btn-toggle-cat");
const newCategoryBox = document.getElementById("new-category-box");
const nuevaCategoriaInput = document.getElementById("nueva-categoria");
const btnAddCat = document.getElementById("btn-add-cat");
const precioInput = document.getElementById("precio");
const stockInput = document.getElementById("stock");
const stockMinInput = document.getElementById("stock-min");
const btnSubmit = document.getElementById("btn-submit");
const btnCancel = document.getElementById("btn-cancel");

const btnTheme = document.getElementById("btn-theme");
const btnHelp = document.getElementById("btn-help");
const helpModal = document.getElementById("help-modal");
const btnCloseHelp = document.getElementById("btn-close-help");
const helpTipEl = document.getElementById("help-tip");

const btnHistory = document.getElementById("btn-history");
const historyModal = document.getElementById("history-modal");
const btnCloseHistory = document.getElementById("btn-close-history");
const btnClearHistory = document.getElementById("btn-clear-history");
const historyListEl = document.getElementById("history-list");
const historyEmptyEl = document.getElementById("history-empty");

const confirmModal = document.getElementById("confirm-modal");
const confirmMessageEl = document.getElementById("confirm-message");
const btnCloseConfirm = document.getElementById("btn-close-confirm");
const btnConfirmCancel = document.getElementById("btn-confirm-cancel");
const btnConfirmAccept = document.getElementById("btn-confirm-accept");

const btnExportJson = document.getElementById("btn-export-json");
const btnImportJson = document.getElementById("btn-import-json");
const btnExportCsv = document.getElementById("btn-export-csv");
const importJsonInput = document.getElementById("import-json-input");
const statusMsgEl = document.getElementById("status-msg");

const searchInput = document.getElementById("search-input");
const filterStockSelect = document.getElementById("filter-stock");
const productList = document.getElementById("product-list");
const emptyState = document.getElementById("empty-state");

const totalProductosEl = document.getElementById("total-productos");
const totalUnidadesEl = document.getElementById("total-unidades");
const totalBajoStockEl = document.getElementById("total-bajo-stock");
const valorTotalEl = document.getElementById("valor-total");

let pendingConfirmResolver = null;
let statusTimeoutId = null;

// Persistencia
function loadProducts() {
    try {
        const raw = localStorage.getItem(STORAGE_KEY);
        const parsed = raw ? JSON.parse(raw) : [];
        return Array.isArray(parsed) ? parsed : [];
    } catch {
        return [];
    }
}

function saveProducts() {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(products));
}

function loadCategories() {
    try {
        const raw = localStorage.getItem(CATEGORIES_KEY);
        const parsed = raw ? JSON.parse(raw) : null;
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
    } catch {
        // Ignora error de parseo
    }
    return [...DEFAULT_CATEGORIES];
}

function saveCategories() {
    localStorage.setItem(CATEGORIES_KEY, JSON.stringify(categories));
}

function loadHistory() {
    try {
        const raw = localStorage.getItem(HISTORY_KEY);
        const parsed = raw ? JSON.parse(raw) : [];
        return Array.isArray(parsed) ? parsed : [];
    } catch {
        return [];
    }
}

function saveHistory() {
    localStorage.setItem(HISTORY_KEY, JSON.stringify(historyLog));
}

function addHistoryEntry(detail) {
    historyLog.unshift({
        id: `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        detail,
        timestamp: new Date().toISOString(),
    });
    if (historyLog.length > MAX_HISTORY_ITEMS) {
        historyLog = historyLog.slice(0, MAX_HISTORY_ITEMS);
    }
    saveHistory();
}

function setStatus(message) {
    if (!statusMsgEl) return;
    statusMsgEl.textContent = message;
    if (statusTimeoutId) clearTimeout(statusTimeoutId);
    statusTimeoutId = setTimeout(() => {
        statusMsgEl.textContent = "";
    }, 4500);
}

function ensureCategory(name) {
    const clean = (name || "").trim();
    if (!clean) return "General";

    const existing = categories.find(
        (c) => c.toLowerCase() === clean.toLowerCase()
    );
    if (existing) return existing;

    categories.push(clean);
    saveCategories();
    renderCategories(clean);
    return clean;
}

function renderCategories(selectedValue = "") {
    const current = selectedValue || categoriaSelect.value || "General";
    categoriaSelect.innerHTML = "";

    categories.forEach((cat) => {
        const option = document.createElement("option");
        option.value = cat;
        option.textContent = cat;
        categoriaSelect.appendChild(option);
    });

    if (categories.includes(current)) {
        categoriaSelect.value = current;
    }
}

function toSafeNumber(value, fallback = 0, integer = false) {
    const num = Number(value);
    if (!Number.isFinite(num) || num < 0) return fallback;
    return integer ? Math.floor(num) : num;
}

function isLowStock(product) {
    return toSafeNumber(product.stock, 0, true) <= toSafeNumber(product.stockMin, 0, true);
}

function formatDateShort(isoString) {
    if (!isoString) return "—";
    const date = new Date(isoString);
    if (Number.isNaN(date.getTime())) return "—";
    return date.toLocaleString("es-VE", {
        day: "2-digit",
        month: "2-digit",
        hour: "2-digit",
        minute: "2-digit",
    });
}

function escapeHtml(text) {
    const div = document.createElement("div");
    div.textContent = String(text ?? "");
    return div.innerHTML;
}

// Resumen
function renderSummary() {
    const totalProductos = products.length;
    const totalUnidades = products.reduce(
        (acc, p) => acc + toSafeNumber(p.stock, 0, true),
        0
    );
    const totalBajoStock = products.filter(isLowStock).length;
    const valorTotal = products.reduce(
        (acc, p) => acc + toSafeNumber(p.precio, 0) * toSafeNumber(p.stock, 0, true),
        0
    );

    totalProductosEl.textContent = totalProductos;
    totalUnidadesEl.textContent = totalUnidades;
    totalBajoStockEl.textContent = totalBajoStock;
    valorTotalEl.textContent = `$${valorTotal.toFixed(2)}`;
}

// Filtrado y tabla
function getFilteredProducts() {
    const query = searchInput.value.trim().toLowerCase();
    const stockFilter = filterStockSelect.value;

    return products.filter((p) => {
        const matchesText =
            !query ||
            String(p.nombre || "").toLowerCase().includes(query) ||
            String(p.categoria || "").toLowerCase().includes(query);

        const low = isLowStock(p);
        const matchesStock =
            stockFilter === "todos" ||
            (stockFilter === "bajo" && low) ||
            (stockFilter === "ok" && !low);

        return matchesText && matchesStock;
    });
}

function renderTable() {
    const filtered = getFilteredProducts();
    productList.innerHTML = "";

    if (filtered.length === 0) {
        emptyState.textContent =
            products.length === 0
                ? "No hay productos registrados todavía."
                : "No hay productos que coincidan con el filtro.";
        emptyState.classList.remove("hidden");
        return;
    }

    emptyState.classList.add("hidden");

    const fragment = document.createDocumentFragment();

    filtered.forEach((p) => {
        const low = isLowStock(p);
        const precio = toSafeNumber(p.precio, 0);
        const stock = toSafeNumber(p.stock, 0, true);
        const stockMin = toSafeNumber(p.stockMin, 0, true);

        const tr = document.createElement("tr");
        if (low) tr.classList.add("row-low-stock");

        tr.innerHTML = `
            <td>${escapeHtml(p.nombre)}</td>
            <td>${escapeHtml(p.categoria)}</td>
            <td>$${precio.toFixed(2)}</td>
            <td><strong>${stock}</strong></td>
            <td>${stockMin}</td>
            <td>
                <span class="badge ${low ? "badge-low" : "badge-ok"}">
                    ${low ? "Bajo stock" : "OK"}
                </span>
            </td>
            <td>${escapeHtml(formatDateShort(p.updatedAt))}</td>
            <td>
                <div class="actions">
                    <button type="button" class="btn btn-secondary btn-sm" data-action="dec" data-id="${escapeHtml(p.id)}" title="Restar 1">-</button>
                    <button type="button" class="btn btn-secondary btn-sm" data-action="inc" data-id="${escapeHtml(p.id)}" title="Sumar 1">+</button>
                    <button type="button" class="btn btn-secondary btn-sm" data-action="edit" data-id="${escapeHtml(p.id)}">Editar</button>
                    <button type="button" class="btn btn-danger btn-sm" data-action="delete" data-id="${escapeHtml(p.id)}">Eliminar</button>
                </div>
            </td>
        `;

        fragment.appendChild(tr);
    });

    productList.appendChild(fragment);
}

// Historial
function renderHistory() {
    historyListEl.innerHTML = "";
    if (historyLog.length === 0) {
        historyEmptyEl.classList.remove("hidden");
        return;
    }
    historyEmptyEl.classList.add("hidden");

    const fragment = document.createDocumentFragment();
    historyLog.forEach((item) => {
        const li = document.createElement("li");
        li.className = "history-item";
        li.innerHTML = `
            <span>${escapeHtml(item.detail)}</span>
            <span class="history-time">${escapeHtml(formatDateShort(item.timestamp))}</span>
        `;
        fragment.appendChild(li);
    });
    historyListEl.appendChild(fragment);
}

// Guía dinámica
function updateHelpTip() {
    if (!helpTipEl) return;

    if (products.length === 0) {
        helpTipEl.textContent = "Sugerencia: empieza cargando 2 o 3 productos con su stock mínimo para probar las alertas.";
        return;
    }

    const lowCount = products.filter(isLowStock).length;
    if (lowCount > 0) {
        helpTipEl.textContent = `Atención: tienes ${lowCount} producto(s) en bajo stock. Usa el filtro "Solo bajo stock" para priorizar compras.`;
    } else {
        helpTipEl.textContent = "Todo al día: ningún producto está por debajo de su stock mínimo.";
    }
}

function render() {
    renderCategories();
    renderSummary();
    renderTable();
    renderHistory();
    updateHelpTip();
}

// Categorías nuevas
btnToggleCat.addEventListener("click", () => {
    newCategoryBox.classList.toggle("hidden");
    if (!newCategoryBox.classList.contains("hidden")) {
        nuevaCategoriaInput.focus();
    }
});

btnAddCat.addEventListener("click", () => {
    const name = nuevaCategoriaInput.value.trim();
    if (!name) return;

    ensureCategory(name);
    nuevaCategoriaInput.value = "";
    newCategoryBox.classList.add("hidden");
    addHistoryEntry(`Categoría añadida: "${name}"`);
    renderHistory();
    setStatus(`Categoría "${name}" lista.`);
});

nuevaCategoriaInput.addEventListener("keydown", (e) => {
    if (e.key === "Enter") {
        e.preventDefault();
        btnAddCat.click();
    }
});

// Formulario CRUD
function resetForm() {
    form.reset();
    productIdInput.value = "";
    formTitle.textContent = "Agregar producto";
    btnSubmit.textContent = "Guardar producto";
    btnCancel.classList.add("hidden");
    newCategoryBox.classList.add("hidden");
    nuevaCategoriaInput.value = "";
    renderCategories("General");
}

function startEdit(id) {
    const product = products.find((p) => p.id === id);
    if (!product) return;

    const cat = ensureCategory(product.categoria);

    productIdInput.value = product.id;
    nombreInput.value = product.nombre || "";
    categoriaSelect.value = cat;
    precioInput.value = toSafeNumber(product.precio, 0);
    stockInput.value = toSafeNumber(product.stock, 0, true);
    stockMinInput.value = toSafeNumber(product.stockMin, 0, true);

    formTitle.textContent = "Editar producto";
    btnSubmit.textContent = "Actualizar producto";
    btnCancel.classList.remove("hidden");
    nombreInput.focus();
}

form.addEventListener("submit", (e) => {
    e.preventDefault();

    const nombre = nombreInput.value.trim();
    const categoria = ensureCategory(categoriaSelect.value);
    const precio = toSafeNumber(precioInput.value, 0, false);
    const stock = toSafeNumber(stockInput.value, 0, true);
    const stockMin = toSafeNumber(stockMinInput.value, 0, true);
    const nowIso = new Date().toISOString();

    if (!nombre) return;

    const existingId = productIdInput.value;

    if (existingId) {
        products = products.map((p) =>
            p.id === existingId
                ? { ...p, nombre, categoria, precio, stock, stockMin, updatedAt: nowIso }
                : p
        );
        addHistoryEntry(`Editado: "${nombre}" (stock ${stock})`);
        setStatus(`"${nombre}" actualizado.`);
    } else {
        const newProduct = {
            id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
            nombre,
            categoria,
            precio,
            stock,
            stockMin,
            updatedAt: nowIso,
        };
        products.unshift(newProduct);
        addHistoryEntry(`Creado: "${nombre}" (stock ${stock})`);
        setStatus(`"${nombre}" guardado.`);
    }

    saveProducts();
    render();
    resetForm();
});

btnCancel.addEventListener("click", resetForm);

// Modal de confirmación personalizado
function askConfirm(message) {
    return new Promise((resolve) => {
        pendingConfirmResolver = resolve;
        confirmMessageEl.textContent = message;
        confirmModal.classList.remove("hidden");
        btnConfirmCancel.focus();
    });
}

function closeConfirm(result) {
    confirmModal.classList.add("hidden");
    if (pendingConfirmResolver) {
        const resolve = pendingConfirmResolver;
        pendingConfirmResolver = null;
        resolve(result);
    }
}

btnConfirmAccept.addEventListener("click", () => closeConfirm(true));
btnConfirmCancel.addEventListener("click", () => closeConfirm(false));
btnCloseConfirm.addEventListener("click", () => closeConfirm(false));

confirmModal.addEventListener("click", (e) => {
    if (e.target.hasAttribute("data-close-confirm")) {
        closeConfirm(false);
    }
});

// Delegación de eventos en la tabla
productList.addEventListener("click", async (e) => {
    const btn = e.target.closest("button[data-action]");
    if (!btn) return;

    const { action, id } = btn.dataset;
    const product = products.find((p) => p.id === id);
    if (!product) return;

    const nowIso = new Date().toISOString();

    if (action === "inc") {
        product.stock = toSafeNumber(product.stock, 0, true) + 1;
        product.updatedAt = nowIso;
        addHistoryEntry(`+1 stock en "${product.nombre}" (ahora ${product.stock})`);
    } else if (action === "dec") {
        product.stock = Math.max(0, toSafeNumber(product.stock, 0, true) - 1);
        product.updatedAt = nowIso;
        addHistoryEntry(`-1 stock en "${product.nombre}" (ahora ${product.stock})`);
    } else if (action === "edit") {
        startEdit(id);
        return;
    } else if (action === "delete") {
        const ok = await askConfirm(`¿Eliminar "${product.nombre}" del inventario?`);
        if (!ok) return;
        products = products.filter((p) => p.id !== id);
        addHistoryEntry(`Eliminado: "${product.nombre}"`);
        setStatus(`"${product.nombre}" eliminado.`);
    }

    saveProducts();
    render();
});

searchInput.addEventListener("input", renderTable);
filterStockSelect.addEventListener("change", renderTable);

// Exportar / Importar JSON y CSV
function downloadFile(content, filename, mimeType) {
    const blob = new Blob([content], { type: mimeType });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
}

btnExportJson.addEventListener("click", () => {
    const payload = {
        version: 1,
        exportedAt: new Date().toISOString(),
        products,
        categories,
        history: historyLog,
    };
    const dateStamp = new Date().toISOString().slice(0, 10);
    downloadFile(
        JSON.stringify(payload, null, 4),
        `inventario-backup-${dateStamp}.json`,
        "application/json"
    );
    setStatus("Respaldo JSON exportado.");
});

btnImportJson.addEventListener("click", () => {
    importJsonInput.value = "";
    importJsonInput.click();
});

function normalizeImportedProduct(raw, index) {
    if (!raw || typeof raw !== "object") return null;
    const nombre = String(raw.nombre || "").trim();
    if (!nombre) return null;

    return {
        id: String(raw.id || `${Date.now()}-${index}-${Math.random().toString(36).slice(2, 6)}`),
        nombre,
        categoria: String(raw.categoria || "General").trim() || "General",
        precio: toSafeNumber(raw.precio, 0, false),
        stock: toSafeNumber(raw.stock, 0, true),
        stockMin: toSafeNumber(raw.stockMin, 0, true),
        updatedAt: raw.updatedAt || new Date().toISOString(),
    };
}

importJsonInput.addEventListener("change", async (e) => {
    const file = e.target.files && e.target.files[0];
    if (!file) return;

    try {
        const text = await file.text();
        const parsed = JSON.parse(text);
        const rawProducts = Array.isArray(parsed)
            ? parsed
            : Array.isArray(parsed.products)
                ? parsed.products
                : null;

        if (!rawProducts) {
            setStatus("JSON inválido: falta el arreglo de productos.");
            return;
        }

        const validProducts = rawProducts
            .map(normalizeImportedProduct)
            .filter(Boolean);

        const ok = await askConfirm(
            `Se importarán ${validProducts.length} producto(s) y se reemplazará el inventario actual. ¿Continuar?`
        );
        if (!ok) return;

        products = validProducts;

        if (parsed && Array.isArray(parsed.categories) && parsed.categories.length > 0) {
            categories = parsed.categories
                .map((c) => String(c || "").trim())
                .filter(Boolean);
            if (!categories.length) categories = [...DEFAULT_CATEGORIES];
        } else {
            products.forEach((p) => {
                if (!categories.some((c) => c.toLowerCase() === p.categoria.toLowerCase())) {
                    categories.push(p.categoria);
                }
            });
        }

        saveProducts();
        saveCategories();
        addHistoryEntry(`Importación JSON: ${validProducts.length} producto(s) restaurados`);
        render();
        setStatus(`Importados ${validProducts.length} producto(s).`);
    } catch {
        setStatus("No se pudo leer el archivo JSON.");
    }
});

function escapeCsvCell(value) {
    const str = String(value ?? "");
    const safe = /^[=+\-@\t\r]/.test(str) ? `'${str}` : str;
    return `"${safe.replaceAll('"', '""')}"`;
}

btnExportCsv.addEventListener("click", () => {
    const separator = ";";
    const headers = [
        "ID",
        "Nombre",
        "Categoria",
        "Precio",
        "Stock",
        "StockMinimo",
        "Estado",
        "Actualizado",
    ];
    const rows = products.map((p) => [
        p.id,
        p.nombre,
        p.categoria,
        toSafeNumber(p.precio, 0).toFixed(2),
        toSafeNumber(p.stock, 0, true),
        toSafeNumber(p.stockMin, 0, true),
        isLowStock(p) ? "Bajo stock" : "OK",
        p.updatedAt || "",
    ]);

    const csvLines = [
        headers.map(escapeCsvCell).join(separator),
        ...rows.map((row) => row.map(escapeCsvCell).join(separator)),
    ];

    const dateStamp = new Date().toISOString().slice(0, 10);
    downloadFile(
        `\uFEFF${csvLines.join("\r\n")}`,
        `inventario-${dateStamp}.csv`,
        "text/csv;charset=utf-8;"
    );
    setStatus("Archivo CSV exportado.");
});

// Modal Historial
function openHistoryModal() {
    renderHistory();
    historyModal.classList.remove("hidden");
    btnCloseHistory.focus();
}

function closeHistoryModal() {
    historyModal.classList.add("hidden");
    btnHistory.focus();
}

btnHistory.addEventListener("click", openHistoryModal);
btnCloseHistory.addEventListener("click", closeHistoryModal);

historyModal.addEventListener("click", (e) => {
    if (e.target.hasAttribute("data-close-history")) {
        closeHistoryModal();
    }
});

btnClearHistory.addEventListener("click", async () => {
    const ok = await askConfirm("¿Vaciar el historial de movimientos?");
    if (!ok) return;
    historyLog = [];
    saveHistory();
    renderHistory();
    setStatus("Historial limpiado.");
});

// Modal Guía / FAQ
function openHelpModal() {
    updateHelpTip();
    helpModal.classList.remove("hidden");
    btnCloseHelp.focus();
}

function closeHelpModal() {
    helpModal.classList.add("hidden");
    btnHelp.focus();
}

btnHelp.addEventListener("click", openHelpModal);
btnCloseHelp.addEventListener("click", closeHelpModal);

helpModal.addEventListener("click", (e) => {
    if (e.target.hasAttribute("data-close-help")) {
        closeHelpModal();
    }
});

document.addEventListener("keydown", (e) => {
    if (e.key !== "Escape") return;

    if (!confirmModal.classList.contains("hidden")) {
        closeConfirm(false);
    } else if (!historyModal.classList.contains("hidden")) {
        closeHistoryModal();
    } else if (!helpModal.classList.contains("hidden")) {
        closeHelpModal();
    }
});

// Tema oscuro/claro
function applyTheme(theme) {
    const isDark = theme === "dark";
    document.documentElement.setAttribute("data-theme", isDark ? "dark" : "light");
    btnTheme.textContent = isDark ? "Modo claro" : "Modo oscuro";
    localStorage.setItem(THEME_KEY, isDark ? "dark" : "light");
}

btnTheme.addEventListener("click", () => {
    const current = document.documentElement.getAttribute("data-theme");
    applyTheme(current === "dark" ? "light" : "dark");
});

// Render inicial
applyTheme(localStorage.getItem(THEME_KEY) || "light");
render();