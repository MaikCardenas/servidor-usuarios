let currentEndpoint = "programas";
let currentData = [];
let currentFields = [];
let currentFieldTypes = {};
let editingRecordId = null;

// Caché de colecciones relacionadas para selects dinámicos y vistas legibles
const relatedData = {
    instructores: [],
    aprendices: [],
    cursos: [],
    matriculas: []
};

// Metadatos amigables por recurso (mantiene compatibilidad total con db.json)
const ENDPOINT_META = {
    programas: {
        singular: "Programa",
        plural: "Programas",
        defaultFields: ["nombre", "codigo", "nivel", "duracion", "estado"],
        searchPlaceholder: "Buscar por nombre, código o nivel..."
    },
    aprendices: {
        singular: "Aprendiz",
        plural: "Aprendices",
        defaultFields: ["documento", "nombres", "apellidos", "correo", "telefono", "fechaNacimiento", "ciudad", "estado"],
        searchPlaceholder: "Buscar por nombre, documento o ciudad..."
    },
    instructores: {
        singular: "Instructor",
        plural: "Instructores",
        defaultFields: ["documento", "nombres", "apellidos", "correo", "especialidad", "estado"],
        searchPlaceholder: "Buscar por nombre o especialidad..."
    },
    cursos: {
        singular: "Curso",
        plural: "Cursos",
        defaultFields: ["nombre", "descripcion", "horas", "instructorId", "estado"],
        searchPlaceholder: "Buscar por nombre o descripción..."
    },
    matriculas: {
        singular: "Matrícula",
        plural: "Matrículas",
        defaultFields: ["aprendizId", "cursoId", "fechaMatricula", "estado"],
        searchPlaceholder: "Buscar por ID, fecha o estado..."
    },
    calificaciones: {
        singular: "Calificación",
        plural: "Calificaciones",
        defaultFields: ["matriculaId", "nota", "observacion", "fecha"],
        searchPlaceholder: "Buscar por nota u observación..."
    }
};

// Etiquetas legibles e iconos Lucide por campo
const FIELD_CONFIG = {
    nombre: { label: "Nombre", icon: "book-open", placeholder: "Ej. Análisis y Desarrollo de Software" },
    codigo: { label: "Código", icon: "hash", placeholder: "Ej. ADSO" },
    nivel: { label: "Nivel de Formación", icon: "layers", placeholder: "Ej. Tecnólogo, Técnico" },
    duracion: { label: "Duración (meses)", icon: "clock", placeholder: "Ej. 24" },
    estado: { label: "Estado", icon: "activity", placeholder: "Ej. Activo" },
    documento: { label: "Documento", icon: "credit-card", placeholder: "Ej. 1001234567" },
    nombres: { label: "Nombres", icon: "user", placeholder: "Ingrese los nombres" },
    apellidos: { label: "Apellidos", icon: "user", placeholder: "Ingrese los apellidos" },
    correo: { label: "Correo Electrónico", icon: "mail", placeholder: "correo@ejemplo.com" },
    telefono: { label: "Teléfono", icon: "phone", placeholder: "Ej. 3001234567" },
    fechaNacimiento: { label: "Fecha de Nacimiento", icon: "calendar", placeholder: "YYYY-MM-DD" },
    ciudad: { label: "Ciudad", icon: "map-pin", placeholder: "Ej. Neiva" },
    especialidad: { label: "Especialidad", icon: "briefcase", placeholder: "Ej. Desarrollo de Software" },
    descripcion: { label: "Descripción", icon: "file-text", placeholder: "Descripción breve del curso" },
    horas: { label: "Intensidad Horaria (hrs)", icon: "clock", placeholder: "Ej. 60" },
    instructorId: { label: "Instructor", icon: "user-check", placeholder: "Seleccione un instructor" },
    aprendizId: { label: "Aprendiz", icon: "users", placeholder: "Seleccione un aprendiz" },
    cursoId: { label: "Curso", icon: "layers", placeholder: "Seleccione un curso" },
    fechaMatricula: { label: "Fecha de Matrícula", icon: "calendar", placeholder: "YYYY-MM-DD" },
    matriculaId: { label: "Matrícula (Aprendiz / Curso)", icon: "clipboard-list", placeholder: "Seleccione una matrícula" },
    nota: { label: "Calificación / Nota", icon: "award", placeholder: "Ej. 4.5" },
    observacion: { label: "Observación", icon: "message-square", placeholder: "Comentarios del desempeño" },
    fecha: { label: "Fecha", icon: "calendar", placeholder: "YYYY-MM-DD" }
};

// Referencias del DOM
const tabs = document.querySelectorAll(".tab");
const form = document.getElementById("dynamic-form");
const formCard = document.getElementById("form-card");
const formFields = document.getElementById("form-fields");
const formTitle = document.getElementById("form-title");
const formSubtitle = document.getElementById("form-subtitle");
const formIconBox = document.getElementById("form-icon-box");
const formModeBadge = document.getElementById("form-mode-badge");
const tableTitle = document.getElementById("table-title");
const tableCountBadge = document.getElementById("table-count-badge");
const tableWrapper = document.getElementById("table-wrapper");
const tableHead = document.getElementById("table-head");
const tableBody = document.getElementById("table-body");
const emptyState = document.getElementById("empty-state");
const emptyStateIconBox = document.getElementById("empty-state-icon-box");
const emptyStateTitle = document.getElementById("empty-state-title");
const emptyStateDesc = document.getElementById("empty-state-desc");
const btnEmptyClear = document.getElementById("btn-empty-clear");
const recordIdInput = document.getElementById("record-id");
const btnSubmit = document.getElementById("btn-submit");
const btnCancel = document.getElementById("btn-cancel");
const searchInput = document.getElementById("search-input");
const btnClearSearch = document.getElementById("btn-clear-search");
const btnRefresh = document.getElementById("btn-refresh");

// Referencias de estado de API, monitor HTTP (Fase 3) y KPIs
const apiStatusBadge = document.getElementById("api-status-badge");
const apiStatusPing = document.getElementById("api-status-ping");
const apiStatusDot = document.getElementById("api-status-dot");
const apiStatusText = document.getElementById("api-status-text");

const httpMethodBadge = document.getElementById("http-method-badge");
const httpStatusBadge = document.getElementById("http-status-badge");
const httpEndpointText = document.getElementById("http-endpoint-text");
const httpMessageText = document.getElementById("http-message-text");
const test404Input = document.getElementById("test-404-id");
const btnTest404 = document.getElementById("btn-test-404");

const kpiTotalLabel = document.getElementById("kpi-total-label");
const kpiTotalValue = document.getElementById("kpi-total-value");
const kpiTotalSub = document.getElementById("kpi-total-sub");
const kpiActiveLabel = document.getElementById("kpi-active-label");
const kpiActiveValue = document.getElementById("kpi-active-value");
const kpiActivePill = document.getElementById("kpi-active-pill");
const kpiActiveSub = document.getElementById("kpi-active-sub");
const kpiLatestLabel = document.getElementById("kpi-latest-label");
const kpiLatestValue = document.getElementById("kpi-latest-value");
const kpiLatestSub = document.getElementById("kpi-latest-sub");

// Configuración de Toast elegante con SweetAlert2
const Toast = typeof Swal !== "undefined"
    ? Swal.mixin({
        toast: true,
        position: "top-end",
        showConfirmButton: false,
        timer: 2800,
        timerProgressBar: true,
        customClass: {
            popup: "app-swal-toast"
        },
        didOpen: (toastEl) => {
            toastEl.onmouseenter = Swal.stopTimer;
            toastEl.onmouseleave = Swal.resumeTimer;
        }
    })
    : null;

function showToast(msg, type = "success") {
    const icon = type === true ? "error" : type === false ? "success" : type;
    if (Toast) {
        Toast.fire({ icon, title: msg });
    }
}

function refreshIcons() {
    if (window.lucide && typeof window.lucide.createIcons === "function") {
        window.lucide.createIcons();
    }
}

function escapeHtml(value) {
    return String(value ?? "")
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;")
        .replace(/'/g, "&#39;");
}

function getEndpointMeta() {
    return ENDPOINT_META[currentEndpoint] || {
        singular: "Registro",
        plural: currentEndpoint.charAt(0).toUpperCase() + currentEndpoint.slice(1),
        defaultFields: ["nombre", "descripcion"],
        searchPlaceholder: "Buscar registro..."
    };
}

function formatFieldLabel(field) {
    if (FIELD_CONFIG[field]) return FIELD_CONFIG[field].label;
    return field
        .replace(/_/g, " ")
        .replace(/([a-z])([A-Z])/g, "$1 $2")
        .replace(/^./, (c) => c.toUpperCase());
}

// Indicador de estado de conexión con la API
function setApiStatus(state) {
    if (state === "connected") {
        apiStatusBadge.className = "inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full text-xs font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200/90 transition-all duration-300";
        apiStatusPing.className = "animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75";
        apiStatusDot.className = "relative inline-flex rounded-full h-2.5 w-2.5 bg-emerald-500";
        apiStatusText.textContent = "API Conectada";
    } else if (state === "error") {
        apiStatusBadge.className = "inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full text-xs font-semibold bg-rose-50 text-rose-700 border border-rose-200/90 transition-all duration-300";
        apiStatusPing.className = "hidden";
        apiStatusDot.className = "relative inline-flex rounded-full h-2.5 w-2.5 bg-rose-500";
        apiStatusText.textContent = "API Desconectada";
    } else {
        apiStatusBadge.className = "inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full text-xs font-semibold bg-slate-100 text-slate-600 border border-slate-200 transition-all duration-300";
        apiStatusPing.className = "animate-ping absolute inline-flex h-full w-full rounded-full bg-slate-400 opacity-75";
        apiStatusDot.className = "relative inline-flex rounded-full h-2.5 w-2.5 bg-slate-400";
        apiStatusText.textContent = "Conectando...";
    }
}

// Estilos visuales de las pestañas
function updateTabsUI() {
    tabs.forEach((tab) => {
        const isActive = tab.dataset.endpoint === currentEndpoint;
        tab.classList.toggle("active", isActive);
        if (isActive) {
            tab.className = "tab active inline-flex items-center gap-2 px-3.5 py-2 rounded-lg text-sm font-semibold bg-[#0284C7] text-white shadow-sm shadow-sky-600/20 transition-all cursor-pointer whitespace-nowrap";
        } else {
            tab.className = "tab inline-flex items-center gap-2 px-3.5 py-2 rounded-lg text-sm font-medium text-slate-600 hover:text-slate-900 hover:bg-slate-100 transition-all cursor-pointer whitespace-nowrap";
        }
    });
}

// Cambio de pestaña (Endpoint)
tabs.forEach((tab) => {
    tab.addEventListener("click", () => {
        if (currentEndpoint === tab.dataset.endpoint) return;
        currentEndpoint = tab.dataset.endpoint;
        searchInput.value = "";
        btnClearSearch.classList.add("hidden");
        updateTabsUI();
        resetForm();
        loadEndpointData();
    });
});

// Recarga manual desde el navbar
btnRefresh.addEventListener("click", () => {
    const icon = btnRefresh.querySelector("svg, i");
    if (icon) icon.classList.add("animate-spin");
    loadEndpointData().finally(() => {
        setTimeout(() => {
            const updatedIcon = btnRefresh.querySelector("svg, i");
            if (updatedIcon) updatedIcon.classList.remove("animate-spin");
        }, 350);
    });
});

// Detectar campos y tipos reales desde db.json sin perder columnas por registros incompletos
function detectSchema(data) {
    const meta = getEndpointMeta();
    const fieldSet = new Set();
    const types = {};

    data.forEach((item) => {
        Object.keys(item).forEach((key) => {
            if (key === "id") return;
            fieldSet.add(key);
            if (!(key in types) && item[key] !== null && item[key] !== undefined && item[key] !== "") {
                types[key] = typeof item[key];
            }
        });
    });

    if (fieldSet.size === 0) {
        meta.defaultFields.forEach((f) => fieldSet.add(f));
    }

    currentFields = Array.from(fieldSet);
    currentFieldTypes = types;
}

// Calcular y renderizar tarjetas KPI dinámicas
function updateKPIs(data) {
    const meta = getEndpointMeta();
    const total = data.length;

    // KPI 1: Total de registros
    kpiTotalLabel.textContent = `Total de ${meta.plural}`;
    kpiTotalValue.textContent = total;
    kpiTotalSub.textContent = total === 1
        ? `1 ${meta.singular.toLowerCase()} registrado en /${currentEndpoint}`
        : `${total} registros sincronizados en /${currentEndpoint}`;

    // KPI 2: Activos o métrica relevante
    if (currentEndpoint === "calificaciones") {
        const notas = data.map((d) => Number(d.nota)).filter((n) => !Number.isNaN(n));
        const avg = notas.length ? (notas.reduce((a, b) => a + b, 0) / notas.length) : 0;
        const aprobadas = notas.filter((n) => n >= 3.0).length;
        const pct = notas.length ? Math.round((aprobadas / notas.length) * 100) : 0;

        kpiActiveLabel.textContent = "Promedio General";
        kpiActiveValue.textContent = notas.length ? avg.toFixed(1) : "0.0";
        kpiActivePill.textContent = `${pct}% aprobadas`;
        kpiActiveSub.textContent = `${aprobadas} de ${notas.length} calificaciones aprobadas`;
    } else {
        const activeValues = new Set(["activo", "disponible", "matriculado", "true"]);
        const activeCount = data.filter((item) => {
            if (item.estado === true) return true;
            if (typeof item.estado === "string") {
                return activeValues.has(item.estado.trim().toLowerCase());
            }
            return false;
        }).length;
        const pct = total > 0 ? Math.round((activeCount / total) * 100) : 0;

        kpiActiveLabel.textContent = `${meta.plural} Activos`;
        kpiActiveValue.textContent = activeCount;
        kpiActivePill.textContent = `${pct}%`;
        kpiActiveSub.textContent = activeCount === total && total > 0
            ? "Todos los registros se encuentran activos"
            : `${total - activeCount} inactivos o sin estado definido`;
    }

    // KPI 3: Último elemento agregado
    kpiLatestLabel.textContent = `Último ${meta.singular} Agregado`;
    if (total === 0) {
        kpiLatestValue.textContent = "Sin registros";
        kpiLatestValue.title = "Sin registros";
        kpiLatestSub.textContent = "Agrega un elemento desde el formulario";
    } else {
        const latest = data[data.length - 1];
        const primaryText = latest.nombre
            || (latest.nombres ? `${latest.nombres} ${latest.apellidos || ""}`.trim() : "")
            || (latest.observacion ? latest.observacion : "")
            || `Registro #${latest.id}`;

        const secondaryParts = [];
        if (latest.codigo) secondaryParts.push(`Código: ${latest.codigo}`);
        if (latest.nivel) secondaryParts.push(latest.nivel);
        if (latest.documento) secondaryParts.push(`Doc: ${latest.documento}`);
        if (latest.nota !== undefined) secondaryParts.push(`Nota: ${latest.nota}`);
        secondaryParts.push(`ID #${latest.id}`);

        kpiLatestValue.textContent = primaryText;
        kpiLatestValue.title = primaryText;
        kpiLatestSub.textContent = secondaryParts.join(" · ");
    }
}

// Helpers de resolución de relaciones (normalizan IDs numéricos y string)
function getFullName(person) {
    if (!person) return "";
    return `${person.nombres || ""} ${person.apellidos || ""}`.trim();
}

function findRelatedById(collection, id) {
    return (relatedData[collection] || []).find((item) => String(item.id) === String(id)) || null;
}

// Cargar colecciones relacionadas necesarias según la pestaña activa
async function loadRelatedData(endpoint) {
    const dependencyMap = {
        cursos: ["instructores"],
        matriculas: ["aprendices", "cursos"],
        calificaciones: ["matriculas", "aprendices", "cursos"]
    };

    const deps = dependencyMap[endpoint] || [];
    if (deps.length === 0) return;

    const responses = await Promise.all(deps.map((col) => ApiClient.getAll(col)));
    deps.forEach((col, index) => {
        const res = responses[index];
        if (res.ok && Array.isArray(res.data)) {
            relatedData[col] = res.data;
        }
    });
}

// Mostrar respuesta HTTP dinámica en la barra de monitoreo (Fase 3)
function renderHttpFeedback(result, customMessage = "") {
    if (!httpStatusBadge || !result) return;

    const method = (result.method || "GET").toUpperCase();
    const endpointPath = (result.url || `/${currentEndpoint}`).replace(ApiClient.BASE_URL, "");

    const methodStyles = {
        GET: "bg-slate-100 text-slate-700 border-slate-200",
        POST: "bg-sky-50 text-sky-700 border-sky-200",
        PUT: "bg-amber-50 text-amber-700 border-amber-200",
        PATCH: "bg-violet-50 text-violet-700 border-violet-200",
        DELETE: "bg-rose-50 text-rose-700 border-rose-200"
    };

    httpMethodBadge.className = `inline-flex items-center px-2.5 py-0.5 rounded-md text-[11px] font-bold font-mono uppercase border ${methodStyles[method] || methodStyles.GET}`;
    httpMethodBadge.textContent = method;
    httpEndpointText.textContent = endpointPath;

    let statusClass = "bg-slate-100 text-slate-700 border-slate-200";
    let defaultMsg = "Respuesta recibida del servidor.";

    if (result.networkError || result.status === 0) {
        statusClass = "bg-rose-100 text-rose-800 border-rose-300";
        defaultMsg = "Sin conexión con http://localhost:3000. Verifica json-server.";
    } else if (result.status === 201) {
        statusClass = "bg-sky-100 text-sky-800 border-sky-300";
        defaultMsg = "Registro creado y persistido correctamente en db.json.";
    } else if (result.status >= 200 && result.status < 300) {
        statusClass = "bg-emerald-50 text-emerald-700 border-emerald-200";
        defaultMsg = "Operación completada correctamente.";
    } else if (result.status === 404) {
        statusClass = "bg-rose-100 text-rose-800 border-rose-300";
        defaultMsg = "Recurso no encontrado (404 Not Found capturado sin romper la aplicación).";
    } else {
        statusClass = "bg-amber-100 text-amber-800 border-amber-300";
        defaultMsg = `El servidor respondió con estado ${result.statusLabel}.`;
    }

    httpStatusBadge.className = `inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-bold border ${statusClass}`;
    httpStatusBadge.textContent = result.statusLabel;
    httpMessageText.textContent = customMessage || defaultMsg;
}

// Prueba controlada de error 404 Not Found consultando un ID inexistente (Fase 3)
async function runControlled404Test() {
    const targetId = (test404Input?.value || "").trim() || "999999";
    if (test404Input && !test404Input.value.trim()) {
        test404Input.value = targetId;
    }

    btnTest404.disabled = true;
    btnTest404.classList.add("opacity-70", "cursor-wait");

    try {
        const result = await ApiClient.getById(currentEndpoint, targetId);
        const endpointPath = `/${currentEndpoint}/${targetId}`;

        if (result.status === 404) {
            renderHttpFeedback(
                result,
                `No existe ningún registro con ID "${targetId}" en /${currentEndpoint}. Error capturado de forma segura.`
            );

            if (typeof Swal !== "undefined") {
                await Swal.fire({
                    title: `Error ${result.statusLabel}`,
                    html: `Se consultó <code class="text-xs bg-slate-100 px-1.5 py-0.5 rounded font-mono">GET ${escapeHtml(endpointPath)}</code> y el servidor respondió <strong>404 Not Found</strong> porque el ID <strong class="font-mono">${escapeHtml(targetId)}</strong> no existe.<br><span class="text-xs text-slate-500 mt-2 inline-block">La aplicación capturó el error correctamente sin detener su funcionamiento. Revisa el log 404 en la terminal de json-server.</span>`,
                    icon: "warning",
                    confirmButtonText: "Entendido",
                    confirmButtonColor: "#0284C7",
                    customClass: { popup: "app-swal-modal" }
                });
            } else {
                showToast(`404 Not Found: ${endpointPath} no existe`, "warning");
            }
            return;
        }

        if (result.ok) {
            renderHttpFeedback(
                result,
                `Registro #${targetId} encontrado en /${currentEndpoint} (${result.statusLabel}).`
            );
            showToast(`Registro #${targetId} encontrado (${result.statusLabel})`, "success");
            return;
        }

        renderHttpFeedback(result);
        showToast(`Respuesta inesperada (${result.statusLabel})`, "error");
    } finally {
        btnTest404.disabled = false;
        btnTest404.classList.remove("opacity-70", "cursor-wait");
    }
}

if (btnTest404) {
    btnTest404.addEventListener("click", runControlled404Test);
}

// Cargar datos desde json-server (GET)
async function loadEndpointData({ silentHttpBanner = false } = {}) {
    const meta = getEndpointMeta();
    tableTitle.textContent = currentEndpoint === "cursos"
        ? "Oferta Académica · Cursos Disponibles"
        : currentEndpoint === "calificaciones"
            ? "Historial de Notas y Calificaciones"
            : `Listado de ${meta.plural}`;
    searchInput.placeholder = meta.searchPlaceholder;
    setApiStatus("loading");

    const [result] = await Promise.all([
        ApiClient.getAll(currentEndpoint),
        loadRelatedData(currentEndpoint)
    ]);

    if (!result.ok) {
        setApiStatus("error");
        renderHttpFeedback(result);
        const errorDetail = result.networkError
            ? `Error conectando con ${ApiClient.BASE_URL}`
            : `Error al cargar /${currentEndpoint} (${result.statusLabel})`;
        showToast(errorDetail, "error");
        renderTable([], true);
        return;
    }

    currentData = Array.isArray(result.data) ? result.data : [];
    setApiStatus("connected");
    if (!silentHttpBanner) {
        renderHttpFeedback(
            result,
            `Se cargaron ${currentData.length} ${currentData.length === 1 ? meta.singular.toLowerCase() : meta.plural.toLowerCase()} desde /${currentEndpoint}.`
        );
    }

    detectSchema(currentData);
    updateKPIs(currentData);
    renderFormFields();
    applySearchFilter();
}

// Opciones cerradas para selects específicos por recurso y campo
const FIELD_SELECT_OPTIONS = {
    aprendices: {
        estado: ["Activo", "Inactivo"]
    },
    cursos: {
        estado: ["Disponible", "Cerrado", "Finalizado"]
    },
    matriculas: {
        estado: ["Matriculado", "Retirado", "Finalizado"]
    }
};

// Opciones dinámicas cargadas desde endpoints relacionados (GET)
function getDynamicSelectOptions(endpoint, field) {
    if (endpoint === "cursos" && field === "instructorId") {
        return relatedData.instructores.map((inst) => ({
            value: String(inst.id),
            label: `${getFullName(inst) || `Instructor #${inst.id}`}${inst.especialidad ? ` — ${inst.especialidad}` : ""}`
        }));
    }

    if (endpoint === "matriculas" && field === "aprendizId") {
        return relatedData.aprendices.map((apr) => ({
            value: String(apr.id),
            label: `${getFullName(apr) || `Aprendiz #${apr.id}`} (Doc: ${apr.documento || "N/A"}) · ${apr.estado || "Sin estado"}`
        }));
    }

    if (endpoint === "matriculas" && field === "cursoId") {
        return relatedData.cursos.map((cur) => ({
            value: String(cur.id),
            label: `${cur.nombre || `Curso #${cur.id}`} (${cur.horas ?? 0} hrs · ${cur.estado || "Disponible"})`
        }));
    }

    if (endpoint === "calificaciones" && field === "matriculaId") {
        return relatedData.matriculas.map((mat) => {
            const apr = findRelatedById("aprendices", mat.aprendizId);
            const cur = findRelatedById("cursos", mat.cursoId);
            const aprName = getFullName(apr) || `Aprendiz #${mat.aprendizId}`;
            const curName = cur?.nombre || `Curso #${mat.cursoId}`;
            return {
                value: String(mat.id),
                label: `#${mat.id} · ${aprName} — ${curName}`
            };
        });
    }

    return null;
}

// Generar inputs modernos del formulario con iconos internos según los campos del JSON
function renderFormFields() {
    formFields.innerHTML = currentFields.map((field) => {
        const cfg = FIELD_CONFIG[field] || {};
        const label = formatFieldLabel(field);
        const icon = cfg.icon || "edit-3";
        const placeholder = cfg.placeholder || `Ingrese ${label.toLowerCase()}...`;
        const detectedType = currentFieldTypes[field];
        const dynamicOptions = getDynamicSelectOptions(currentEndpoint, field);
        const selectOptions = FIELD_SELECT_OPTIONS[currentEndpoint]?.[field];

        // Select dinámico cargado desde otros endpoints (aprendices, cursos, instructores, matriculas)
        if (Array.isArray(dynamicOptions)) {
            return `
            <div class="space-y-1.5">
                <label for="field-${field}" class="block text-xs font-semibold text-slate-700">
                    ${escapeHtml(label)}
                </label>
                <div class="relative">
                    <span class="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3.5 text-slate-400">
                        <i data-lucide="${icon}" class="w-4 h-4"></i>
                    </span>
                    <select id="field-${field}" name="${field}" data-field-type="relation" required
                        class="w-full pl-10 pr-9 py-2.5 text-sm bg-slate-50/70 border border-slate-200 rounded-xl text-slate-800 focus:bg-white focus:outline-none focus:border-sky-500 focus:ring-4 focus:ring-sky-500/15 transition-all appearance-none cursor-pointer">
                        <option value="" disabled selected>${escapeHtml(placeholder)}</option>
                        ${dynamicOptions.map((opt) => `<option value="${escapeHtml(opt.value)}">${escapeHtml(opt.label)}</option>`).join("")}
                    </select>
                    <span class="pointer-events-none absolute inset-y-0 right-0 flex items-center pr-3 text-slate-400">
                        <i data-lucide="chevron-down" class="w-4 h-4"></i>
                    </span>
                </div>
            </div>`;
        }

        // Campo con opciones fijas (por ejemplo estado en aprendices: Activo / Inactivo)
        if (Array.isArray(selectOptions)) {
            return `
            <div class="space-y-1.5">
                <label for="field-${field}" class="block text-xs font-semibold text-slate-700">
                    ${escapeHtml(label)}
                </label>
                <div class="relative">
                    <span class="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3.5 text-slate-400">
                        <i data-lucide="${icon}" class="w-4 h-4"></i>
                    </span>
                    <select id="field-${field}" name="${field}" data-field-type="string"
                        class="w-full pl-10 pr-9 py-2.5 text-sm bg-slate-50/70 border border-slate-200 rounded-xl text-slate-800 focus:bg-white focus:outline-none focus:border-sky-500 focus:ring-4 focus:ring-sky-500/15 transition-all appearance-none cursor-pointer">
                        ${selectOptions.map((opt) => `<option value="${escapeHtml(opt)}">${escapeHtml(opt)}</option>`).join("")}
                    </select>
                    <span class="pointer-events-none absolute inset-y-0 right-0 flex items-center pr-3 text-slate-400">
                        <i data-lucide="chevron-down" class="w-4 h-4"></i>
                    </span>
                </div>
            </div>`;
        }

        // Campo booleano (por ejemplo estado: true/false en programas e instructores)
        if (detectedType === "boolean") {
            return `
            <div class="space-y-1.5">
                <label for="field-${field}" class="block text-xs font-semibold text-slate-700">
                    ${escapeHtml(label)}
                </label>
                <div class="relative">
                    <span class="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3.5 text-slate-400">
                        <i data-lucide="${icon}" class="w-4 h-4"></i>
                    </span>
                    <select id="field-${field}" name="${field}" data-field-type="boolean"
                        class="w-full pl-10 pr-9 py-2.5 text-sm bg-slate-50/70 border border-slate-200 rounded-xl text-slate-800 focus:bg-white focus:outline-none focus:border-sky-500 focus:ring-4 focus:ring-sky-500/15 transition-all appearance-none cursor-pointer">
                        <option value="true">Activo</option>
                        <option value="false">Inactivo</option>
                    </select>
                    <span class="pointer-events-none absolute inset-y-0 right-0 flex items-center pr-3 text-slate-400">
                        <i data-lucide="chevron-down" class="w-4 h-4"></i>
                    </span>
                </div>
            </div>`;
        }

        // Determinar tipo de input HTML adecuado preservando el formato esperado por json-server
        let inputType = "text";
        let extraAttrs = "";
        if (detectedType === "number") {
            inputType = "number";
            extraAttrs = field === "nota" ? 'step="0.1" min="0" max="5"' : 'step="any" min="0"';
        } else if (field.toLowerCase().includes("fecha")) {
            inputType = "date";
        } else if (field === "correo") {
            inputType = "email";
        }

        return `
        <div class="space-y-1.5">
            <label for="field-${field}" class="block text-xs font-semibold text-slate-700">
                ${escapeHtml(label)}
            </label>
            <div class="relative">
                <span class="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3.5 text-slate-400">
                    <i data-lucide="${icon}" class="w-4 h-4"></i>
                </span>
                <input type="${inputType}" ${extraAttrs}
                    id="field-${field}"
                    name="${field}"
                    data-field-type="${detectedType || "string"}"
                    required
                    placeholder="${escapeHtml(placeholder)}"
                    class="w-full pl-10 pr-3.5 py-2.5 text-sm bg-slate-50/70 border border-slate-200 rounded-xl text-slate-800 placeholder:text-slate-400 focus:bg-white focus:outline-none focus:border-sky-500 focus:ring-4 focus:ring-sky-500/15 transition-all">
            </div>
        </div>`;
    }).join("");

    refreshIcons();
}

// Formatear celdas con badges pastel modernos según el tipo de campo
function renderCellContent(field, value) {
    if (value === undefined || value === null || value === "") {
        return `<span class="text-slate-300 font-medium select-none">—</span>`;
    }

    const safeVal = escapeHtml(value);

    // Código de programa (badge azul pastel monoespaciado)
    if (field === "codigo") {
        return `
        <span class="inline-flex items-center px-2.5 py-0.5 rounded-md text-xs font-semibold font-mono bg-sky-50 text-sky-700 border border-sky-200/80">
            ${safeVal}
        </span>`;
    }

    // Nivel de formación (badge índigo/celeste pastel)
    if (field === "nivel") {
        const lower = String(value).toLowerCase();
        const badgeStyle = lower.includes("tecnól") || lower.includes("tecnol")
            ? "bg-blue-50 text-blue-700 border-blue-200/80"
            : "bg-indigo-50 text-indigo-700 border-indigo-200/80";
        return `
        <span class="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold border ${badgeStyle}">
            ${safeVal}
        </span>`;
    }

    // Duración en meses
    if (field === "duracion") {
        return `
        <span class="inline-flex items-center gap-1.5 text-slate-700 font-medium whitespace-nowrap">
            <i data-lucide="clock" class="w-3.5 h-3.5 text-slate-400"></i>
            ${safeVal} meses
        </span>`;
    }

    // Intensidad horaria
    if (field === "horas") {
        return `
        <span class="inline-flex items-center gap-1 text-slate-700 font-medium whitespace-nowrap">
            ${safeVal} hrs
        </span>`;
    }

    // Estado (verde esmeralda para activos, rojo suave para inactivos/retirados)
    if (field === "estado") {
        const isBoolean = typeof value === "boolean";
        const strVal = String(value).trim();
        const lower = strVal.toLowerCase();
        const isPositive = value === true || ["activo", "disponible", "matriculado", "true"].includes(lower);
        const displayLabel = isBoolean ? (value ? "Activo" : "Inactivo") : safeVal;

        if (isPositive) {
            return `
            <span class="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200/80 whitespace-nowrap">
                <span class="w-1.5 h-1.5 rounded-full bg-emerald-500"></span>
                ${displayLabel}
            </span>`;
        }
        return `
        <span class="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-rose-50 text-rose-700 border border-rose-200/80 whitespace-nowrap">
            <span class="w-1.5 h-1.5 rounded-full bg-rose-500"></span>
            ${displayLabel}
        </span>`;
    }

    // Nota / Calificación
    if (field === "nota") {
        const num = Number(value);
        let style = "bg-emerald-50 text-emerald-700 border-emerald-200/80";
        if (num < 3.0) style = "bg-rose-50 text-rose-700 border-rose-200/80";
        else if (num < 3.8) style = "bg-amber-50 text-amber-700 border-amber-200/80";
        return `
        <span class="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-bold border ${style}">
            ${safeVal}
        </span>`;
    }

    // Nombre principal en negrita limpia
    if (field === "nombre" || field === "nombres") {
        return `<span class="font-semibold text-slate-900">${safeVal}</span>`;
    }

    return `<span class="text-slate-600">${safeVal}</span>`;
}

// Definir columnas de tabla (personalizadas para Aprendices y dinámicas para el resto)
function getTableColumns() {
    if (currentEndpoint === "aprendices") {
        return [
            {
                key: "documento",
                label: "Documento",
                render: (item) => `
                    <span class="inline-flex items-center px-2.5 py-0.5 rounded-md text-xs font-mono font-semibold bg-slate-100 text-slate-700 border border-slate-200/80 whitespace-nowrap">
                        ${escapeHtml(item.documento || "—")}
                    </span>`
            },
            {
                key: "nombreCompleto",
                label: "Nombre Completo",
                render: (item) => {
                    const fullName = `${item.nombres || ""} ${item.apellidos || ""}`.trim() || "—";
                    const correo = item.correo ? `<p class="text-xs text-slate-400 truncate">${escapeHtml(item.correo)}</p>` : "";
                    return `
                        <div class="min-w-0">
                            <p class="font-semibold text-slate-900 leading-snug">${escapeHtml(fullName)}</p>
                            ${correo}
                        </div>`;
                }
            },
            {
                key: "ciudad",
                label: "Ciudad",
                render: (item) => `
                    <span class="inline-flex items-center gap-1.5 text-slate-600 whitespace-nowrap">
                        <i data-lucide="map-pin" class="w-3.5 h-3.5 text-slate-400"></i>
                        ${escapeHtml(item.ciudad || "—")}
                    </span>`
            },
            {
                key: "estado",
                label: "Estado Actual",
                render: (item) => renderCellContent("estado", item.estado)
            }
        ];
    }

    if (currentEndpoint === "cursos") {
        return [
            {
                key: "curso",
                label: "Curso / Descripción",
                render: (item) => `
                    <div class="min-w-0 max-w-xs">
                        <p class="font-semibold text-slate-900 leading-snug">${escapeHtml(item.nombre || "—")}</p>
                        ${item.descripcion ? `<p class="text-xs text-slate-500 mt-0.5 line-clamp-2">${escapeHtml(item.descripcion)}</p>` : ""}
                    </div>`
            },
            {
                key: "horas",
                label: "Intensidad Horaria",
                render: (item) => `
                    <span class="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-md text-xs font-semibold bg-sky-50 text-sky-700 border border-sky-200/80 whitespace-nowrap">
                        <i data-lucide="clock" class="w-3.5 h-3.5"></i>
                        ${escapeHtml(item.horas ?? 0)} horas
                    </span>`
            },
            {
                key: "instructor",
                label: "Instructor",
                render: (item) => {
                    const inst = findRelatedById("instructores", item.instructorId);
                    if (!inst) return `<span class="text-slate-500 text-xs">Instructor #${escapeHtml(item.instructorId ?? "—")}</span>`;
                    return `
                        <div class="min-w-0">
                            <p class="font-medium text-slate-800 whitespace-nowrap">${escapeHtml(getFullName(inst))}</p>
                            ${inst.especialidad ? `<p class="text-xs text-slate-400 whitespace-nowrap">${escapeHtml(inst.especialidad)}</p>` : ""}
                        </div>`;
                }
            },
            {
                key: "estado",
                label: "Estado",
                render: (item) => renderCellContent("estado", item.estado)
            }
        ];
    }

    if (currentEndpoint === "matriculas") {
        return [
            {
                key: "aprendiz",
                label: "Aprendiz",
                render: (item) => {
                    const apr = findRelatedById("aprendices", item.aprendizId);
                    if (!apr) return `<span class="text-slate-500 text-xs">Aprendiz #${escapeHtml(item.aprendizId ?? "—")}</span>`;
                    return `
                        <div class="min-w-0">
                            <p class="font-semibold text-slate-900 whitespace-nowrap">${escapeHtml(getFullName(apr))}</p>
                            <p class="text-xs text-slate-400 font-mono">Doc: ${escapeHtml(apr.documento || "—")}</p>
                        </div>`;
                }
            },
            {
                key: "curso",
                label: "Curso Matriculado",
                render: (item) => {
                    const cur = findRelatedById("cursos", item.cursoId);
                    if (!cur) return `<span class="text-slate-500 text-xs">Curso #${escapeHtml(item.cursoId ?? "—")}</span>`;
                    return `
                        <div class="min-w-0">
                            <p class="font-medium text-slate-800">${escapeHtml(cur.nombre)}</p>
                            <p class="text-xs text-slate-400">${escapeHtml(cur.horas ?? 0)} horas</p>
                        </div>`;
                }
            },
            {
                key: "fechaMatricula",
                label: "Fecha",
                render: (item) => `<span class="text-slate-600 whitespace-nowrap">${escapeHtml(item.fechaMatricula || "—")}</span>`
            },
            {
                key: "estado",
                label: "Estado",
                render: (item) => renderCellContent("estado", item.estado)
            }
        ];
    }

    if (currentEndpoint === "calificaciones") {
        return [
            {
                key: "detalle",
                label: "Aprendiz y Curso",
                render: (item) => {
                    const mat = findRelatedById("matriculas", item.matriculaId);
                    const apr = mat ? findRelatedById("aprendices", mat.aprendizId) : null;
                    const cur = mat ? findRelatedById("cursos", mat.cursoId) : null;
                    const aprName = getFullName(apr) || `Matrícula #${item.matriculaId ?? "—"}`;
                    const curName = cur?.nombre || "Curso no asociado";
                    return `
                        <div class="min-w-0">
                            <p class="font-semibold text-slate-900 leading-snug">${escapeHtml(aprName)}</p>
                            <p class="text-xs text-slate-500 mt-0.5">${escapeHtml(curName)} · <span class="font-mono text-slate-400">Mat. #${escapeHtml(item.matriculaId ?? "—")}</span></p>
                        </div>`;
                }
            },
            {
                key: "nota",
                label: "Calificación",
                render: (item) => {
                    const num = Number(item.nota);
                    const isLow = !Number.isNaN(num) && num < 3.0;
                    if (isLow) {
                        return `
                            <div class="inline-flex flex-col items-start gap-1">
                                <span class="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-bold bg-rose-100 text-rose-800 border border-rose-300">
                                    <i data-lucide="alert-triangle" class="w-3.5 h-3.5 text-rose-600"></i>
                                    ${escapeHtml(item.nota)} · Reprobada
                                </span>
                                <span class="text-[11px] font-semibold text-rose-600">Nota menor a 3.0</span>
                            </div>`;
                    }
                    return `
                        <div class="inline-flex flex-col items-start gap-1">
                            ${renderCellContent("nota", item.nota)}
                            <span class="text-[11px] font-medium text-emerald-700">Aprobada</span>
                        </div>`;
                }
            },
            {
                key: "observacion",
                label: "Observación",
                render: (item) => {
                    const isLow = !Number.isNaN(Number(item.nota)) && Number(item.nota) < 3.0;
                    return `<span class="${isLow ? "font-semibold text-rose-700" : "text-slate-600"}">${escapeHtml(item.observacion || "—")}</span>`;
                }
            },
            {
                key: "fecha",
                label: "Fecha",
                render: (item) => `<span class="text-slate-600 whitespace-nowrap">${escapeHtml(item.fecha || "—")}</span>`
            }
        ];
    }

    return currentFields.map((field) => ({
        key: field,
        label: formatFieldLabel(field),
        render: (item) => renderCellContent(field, item[field])
    }));
}

// Renderizar tabla con los registros o mostrar estado vacío
function renderTable(items, isConnectionError = false) {
    const meta = getEndpointMeta();
    const searchTerm = searchInput.value.trim();
    tableWrapper.classList.add("responsive-table-wrapper");

    // Actualizar contador de registros en el encabezado de tabla
    if (searchTerm) {
        tableCountBadge.textContent = `${items.length} de ${currentData.length}`;
    } else {
        tableCountBadge.textContent = items.length === 1 ? "1 registro" : `${items.length} registros`;
    }

    // Manejo de Empty State
    if (items.length === 0) {
        tableWrapper.classList.add("hidden");
        emptyState.classList.remove("hidden");
        emptyState.classList.add("animate-fade-in");

        if (isConnectionError) {
            emptyStateIconBox.innerHTML = `<i data-lucide="wifi-off" class="w-7 h-7 text-rose-400"></i>`;
            emptyStateTitle.textContent = "No se pudo conectar con la API";
            emptyStateDesc.textContent = "Verifica que json-server esté ejecutándose en http://localhost:3000 e intenta recargar.";
            btnEmptyClear.classList.add("hidden");
        } else if (searchTerm) {
            emptyStateIconBox.innerHTML = `<i data-lucide="search-x" class="w-7 h-7 text-sky-500"></i>`;
            emptyStateTitle.textContent = "Sin resultados en la búsqueda";
            emptyStateDesc.textContent = `No se encontraron ${meta.plural.toLowerCase()} que coincidan con "${searchTerm}".`;
            btnEmptyClear.classList.remove("hidden");
        } else {
            emptyStateIconBox.innerHTML = `<i data-lucide="folder-open" class="w-7 h-7 text-slate-400"></i>`;
            emptyStateTitle.textContent = `No hay ${meta.plural.toLowerCase()} registrados`;
            emptyStateDesc.textContent = `Utiliza el formulario para crear el primer ${meta.singular.toLowerCase()} en el sistema.`;
            btnEmptyClear.classList.add("hidden");
        }

        refreshIcons();
        return;
    }

    tableWrapper.classList.remove("hidden");
    emptyState.classList.add("hidden");

    const columns = getTableColumns();

    tableHead.innerHTML = `
        <tr>
            <th scope="col" class="px-5 py-3.5 text-[11px] font-bold uppercase tracking-wider text-slate-500 whitespace-nowrap">
                ID
            </th>
            ${columns.map((col) => `
                <th scope="col" class="px-5 py-3.5 text-[11px] font-bold uppercase tracking-wider text-slate-500 whitespace-nowrap">
                    ${escapeHtml(col.label)}
                </th>
            `).join("")}
            <th scope="col" class="px-5 py-3.5 text-right text-[11px] font-bold uppercase tracking-wider text-slate-500 whitespace-nowrap">
                Acciones
            </th>
        </tr>
    `;

    tableBody.innerHTML = items.map((item) => {
        const isEditingRow = editingRecordId !== null && String(editingRecordId) === String(item.id);
        const safeIdAttr = escapeHtml(String(item.id)).replace(/'/g, "\\'");

        let patchActionBtn = "";
        if (currentEndpoint === "aprendices") {
            const isActive = String(item.estado || "").trim().toLowerCase() === "activo";
            const nextLabel = isActive ? "Inactivo" : "Activo";
            const toggleStyle = isActive
                ? "border-emerald-200/80 bg-emerald-50 text-emerald-700 hover:bg-emerald-100 hover:border-emerald-300"
                : "border-slate-200 bg-slate-100 text-slate-600 hover:bg-emerald-50 hover:text-emerald-700 hover:border-emerald-200";
            const toggleIcon = isActive ? "toggle-right" : "toggle-left";

            patchActionBtn = `
                    <button type="button"
                        onclick="toggleAprendizStatus('${safeIdAttr}')"
                        data-tooltip="Cambiar a ${nextLabel} (PATCH)"
                        aria-label="Cambiar estado de aprendiz ${escapeHtml(item.id)} a ${nextLabel}"
                        class="action-tooltip inline-flex items-center justify-center w-8 h-8 rounded-lg border ${toggleStyle} transition-colors cursor-pointer">
                        <i data-lucide="${toggleIcon}" class="w-4 h-4"></i>
                    </button>`;
        }

        const isLowGradeRow = currentEndpoint === "calificaciones"
            && !Number.isNaN(Number(item.nota))
            && Number(item.nota) < 3.0;

        return `
        <tr class="transition-colors hover:bg-sky-50/40 ${isEditingRow ? "row-editing" : ""} ${isLowGradeRow ? "row-low-grade" : ""}">
            <td data-label="ID" class="px-5 py-3.5 whitespace-nowrap">
                <span class="inline-flex items-center px-2 py-0.5 rounded-md text-xs font-mono font-semibold bg-slate-100 text-slate-600 border border-slate-200/70">
                    #${escapeHtml(item.id)}
                </span>
            </td>
            ${columns.map((col) => `
                <td data-label="${escapeHtml(col.label)}" class="px-5 py-3.5 align-middle">
                    ${col.render(item)}
                </td>
            `).join("")}
            <td data-label="Acciones" class="px-5 py-3.5 whitespace-nowrap text-right">
                <div class="inline-flex items-center justify-end gap-1.5">
                    ${patchActionBtn}
                    <button type="button"
                        onclick="editRecord('${safeIdAttr}')"
                        data-tooltip="Editar ${escapeHtml(meta.singular.toLowerCase())}"
                        aria-label="Editar registro ${escapeHtml(item.id)}"
                        class="action-tooltip inline-flex items-center justify-center w-8 h-8 rounded-lg border border-amber-200/80 bg-amber-50 text-amber-700 hover:bg-amber-100 hover:border-amber-300 transition-colors cursor-pointer">
                        <i data-lucide="pencil" class="w-3.5 h-3.5"></i>
                    </button>
                    <button type="button"
                        onclick="deleteRecord('${safeIdAttr}')"
                        data-tooltip="Eliminar ${escapeHtml(meta.singular.toLowerCase())}"
                        aria-label="Eliminar registro ${escapeHtml(item.id)}"
                        class="action-tooltip inline-flex items-center justify-center w-8 h-8 rounded-lg border border-rose-200/80 bg-rose-50 text-rose-600 hover:bg-rose-100 hover:border-rose-300 transition-colors cursor-pointer">
                        <i data-lucide="trash-2" class="w-3.5 h-3.5"></i>
                    </button>
                </div>
            </td>
        </tr>`;
    }).join("");

    refreshIcons();
}

// Filtro de búsqueda en tiempo real (cliente)
function applySearchFilter() {
    const term = searchInput.value.trim().toLowerCase();
    btnClearSearch.classList.toggle("hidden", term.length === 0);

    if (!term) {
        renderTable(currentData);
        return;
    }

    const filtered = currentData.filter((item) => {
        const directMatch = Object.values(item).some((val) => String(val ?? "").toLowerCase().includes(term));
        if (directMatch) return true;

        if (currentEndpoint === "cursos") {
            const inst = findRelatedById("instructores", item.instructorId);
            return getFullName(inst).toLowerCase().includes(term);
        }
        if (currentEndpoint === "matriculas") {
            const apr = findRelatedById("aprendices", item.aprendizId);
            const cur = findRelatedById("cursos", item.cursoId);
            return getFullName(apr).toLowerCase().includes(term)
                || String(apr?.documento ?? "").toLowerCase().includes(term)
                || String(cur?.nombre ?? "").toLowerCase().includes(term);
        }
        if (currentEndpoint === "calificaciones") {
            const mat = findRelatedById("matriculas", item.matriculaId);
            const apr = mat ? findRelatedById("aprendices", mat.aprendizId) : null;
            const cur = mat ? findRelatedById("cursos", mat.cursoId) : null;
            return getFullName(apr).toLowerCase().includes(term)
                || String(cur?.nombre ?? "").toLowerCase().includes(term);
        }
        return false;
    });
    renderTable(filtered);
}

searchInput.addEventListener("input", applySearchFilter);

function clearSearch() {
    searchInput.value = "";
    applySearchFilter();
    searchInput.focus();
}

btnClearSearch.addEventListener("click", clearSearch);
btnEmptyClear.addEventListener("click", clearSearch);

// Validar que el documento de un aprendiz no esté duplicado antes de enviar POST/PUT
async function isDuplicateAprendizDocument(documento, excludeId = null) {
    const normalizedDoc = String(documento ?? "").trim();
    if (!normalizedDoc) return false;

    const serverCheck = await ApiClient.getAll("aprendices");
    const list = serverCheck.ok && Array.isArray(serverCheck.data) ? serverCheck.data : currentData;

    return list.some((aprendiz) => {
        const sameDoc = String(aprendiz.documento ?? "").trim() === normalizedDoc;
        const isSameRecord = excludeId !== null && String(aprendiz.id) === String(excludeId);
        return sameDoc && !isSameRecord;
    });
}

// Alternar estado de un aprendiz (Activo <-> Inactivo) mediante PATCH
window.toggleAprendizStatus = async (id) => {
    const item = currentData.find((d) => String(d.id) === String(id));
    if (!item) return;

    const isCurrentlyActive = String(item.estado || "").trim().toLowerCase() === "activo";
    const nextEstado = isCurrentlyActive ? "Inactivo" : "Activo";
    const fullName = `${item.nombres || ""} ${item.apellidos || ""}`.trim() || `Aprendiz #${id}`;

    const result = await ApiClient.patch("aprendices", id, { estado: nextEstado });
    if (!result.ok) {
        renderHttpFeedback(result);
        showToast(`No se pudo actualizar el estado (${result.statusLabel}).`, "error");
        return;
    }

    renderHttpFeedback(result, `Estado de ${fullName} actualizado a ${nextEstado} en db.json.`);
    showToast(`${fullName} ahora está ${nextEstado} (${result.statusLabel})`, "success");
    await loadEndpointData({ silentHttpBanner: true });
};

// Guardar (POST) o Actualizar (PUT)
form.addEventListener("submit", async (e) => {
    e.preventDefault();
    const meta = getEndpointMeta();
    const payload = {};

    currentFields.forEach((field) => {
        const inputEl = document.getElementById(`field-${field}`);
        if (!inputEl) return;

        const val = inputEl.value;
        const fieldType = inputEl.dataset.fieldType || currentFieldTypes[field];

        if (fieldType === "boolean") {
            payload[field] = val === "true";
        } else if (fieldType === "relation") {
            payload[field] = /^\d+$/.test(val.trim()) ? Number(val) : val.trim();
        } else if (fieldType === "number") {
            payload[field] = val.trim() === "" ? "" : Number(val);
        } else if (fieldType === "string") {
            payload[field] = val.trim();
        } else {
            payload[field] = isNaN(val) || val.trim() === "" ? val.trim() : Number(val);
        }
    });

    const id = recordIdInput.value;

    btnSubmit.disabled = true;
    btnSubmit.classList.add("opacity-75", "cursor-wait");

    try {
        // Validación de documento único en Aprendices antes de enviar
        if (currentEndpoint === "aprendices") {
            const duplicated = await isDuplicateAprendizDocument(payload.documento, id || null);
            if (duplicated) {
                const docInput = document.getElementById("field-documento");
                if (docInput) docInput.focus();

                if (typeof Swal !== "undefined") {
                    await Swal.fire({
                        title: "Documento duplicado",
                        html: `Ya existe un aprendiz registrado con el documento <strong class="text-slate-900 font-mono">${escapeHtml(payload.documento)}</strong>.<br><span class="text-xs text-slate-500 mt-1 inline-block">Verifica el número e intenta nuevamente.</span>`,
                        icon: "warning",
                        confirmButtonText: "Entendido",
                        confirmButtonColor: "#0284C7",
                        customClass: { popup: "app-swal-modal" }
                    });
                } else {
                    showToast(`El documento ${payload.documento} ya está registrado.`, "warning");
                }
                return;
            }
        }

        const result = id
            ? await ApiClient.update(currentEndpoint, id, payload)
            : await ApiClient.create(currentEndpoint, payload);

        if (!result.ok) {
            renderHttpFeedback(result);
            showToast(`No se pudo guardar el registro (${result.statusLabel}).`, "error");
            return;
        }

        renderHttpFeedback(
            result,
            id
                ? `${meta.singular} #${id} actualizado correctamente en db.json.`
                : `Nuevo ${meta.singular.toLowerCase()} creado y guardado en db.json.`
        );
        showToast(
            id
                ? `${meta.singular} actualizado (${result.statusLabel})`
                : `${meta.singular} registrado (${result.statusLabel})`,
            "success"
        );
        resetForm();
        await loadEndpointData({ silentHttpBanner: true });
    } finally {
        btnSubmit.disabled = false;
        btnSubmit.classList.remove("opacity-75", "cursor-wait");
    }
});

// Preparar formulario en modo edición (PUT)
window.editRecord = (id) => {
    const item = currentData.find((d) => String(d.id) === String(id));
    if (!item) return;

    const meta = getEndpointMeta();
    editingRecordId = item.id;
    recordIdInput.value = item.id;

    currentFields.forEach((field) => {
        const inputEl = document.getElementById(`field-${field}`);
        if (!inputEl) return;

        if (inputEl.dataset.fieldType === "boolean") {
            inputEl.value = item[field] === false ? "false" : "true";
        } else {
            inputEl.value = item[field] ?? "";
        }
    });

    // Activar estilos visuales de modo edición (Ámbar SaaS)
    formCard.classList.add("form-card-editing");
    formIconBox.className = "w-9 h-9 rounded-lg bg-amber-50 border border-amber-200 text-amber-600 flex items-center justify-center transition-colors";
    formIconBox.innerHTML = `<i data-lucide="pencil" class="w-4 h-4"></i>`;

    formModeBadge.className = "inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-amber-50 text-amber-700 border border-amber-200";
    formModeBadge.textContent = "PUT · Edición";

    formTitle.textContent = `Editando ${meta.singular} #${item.id}`;
    formSubtitle.textContent = "Modifica los campos deseados y guarda los cambios o cancela la edición.";

    btnSubmit.className = "flex-1 inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold text-white bg-amber-600 hover:bg-amber-700 active:scale-[0.99] shadow-sm shadow-amber-600/20 focus:outline-none focus:ring-2 focus:ring-amber-500/40 focus:ring-offset-1 transition-all cursor-pointer";
    btnSubmit.innerHTML = `<i data-lucide="check-circle" class="w-4 h-4"></i><span id="btn-submit-text">Actualizar ${escapeHtml(meta.singular)}</span>`;

    btnCancel.classList.remove("hidden");

    applySearchFilter();
    refreshIcons();

    // En pantallas pequeñas, desplazar suavemente al formulario
    if (window.innerWidth < 1024) {
        formCard.scrollIntoView({ behavior: "smooth", block: "start" });
    }
};

// Eliminar registro con modal de confirmación moderno (SweetAlert2)
window.deleteRecord = async (id) => {
    const meta = getEndpointMeta();
    const item = currentData.find((d) => String(d.id) === String(id));
    const displayName = item?.nombre
        || (item?.nombres ? `${item.nombres} ${item.apellidos || ""}`.trim() : null)
        || `ID #${id}`;

    let confirmed = false;

    if (typeof Swal !== "undefined") {
        const result = await Swal.fire({
            title: `¿Eliminar ${meta.singular.toLowerCase()}?`,
            html: `Estás a punto de eliminar <strong class="text-slate-900">${escapeHtml(displayName)}</strong> (ID <code class="text-xs bg-slate-100 px-1.5 py-0.5 rounded">#${escapeHtml(id)}</code>).<br><span class="text-xs text-slate-500 mt-1 inline-block">Esta acción no se puede deshacer.</span>`,
            icon: "warning",
            showCancelButton: true,
            confirmButtonText: "Sí, eliminar",
            cancelButtonText: "Cancelar",
            reverseButtons: true,
            focusCancel: true,
            confirmButtonColor: "#E11D48",
            cancelButtonColor: "#64748B",
            customClass: {
                popup: "app-swal-modal"
            }
        });
        confirmed = result.isConfirmed;
    } else {
        confirmed = window.confirm(`¿Eliminar ${meta.singular.toLowerCase()} "${displayName}" (ID #${id})? Esta acción no se puede deshacer.`);
    }

    if (!confirmed) return;

    const result = await ApiClient.remove(currentEndpoint, id);
    if (!result.ok) {
        renderHttpFeedback(result);
        showToast(`Error al eliminar el registro (${result.statusLabel}).`, "error");
        return;
    }

    if (String(editingRecordId) === String(id)) {
        resetForm();
    }
    renderHttpFeedback(result, `${meta.singular} #${id} eliminado permanentemente de db.json.`);
    showToast(`${meta.singular} eliminado (${result.statusLabel})`, "success");
    await loadEndpointData({ silentHttpBanner: true });
};

// Restablecer formulario a modo creación (POST)
function resetForm() {
    const meta = getEndpointMeta();
    form.reset();
    recordIdInput.value = "";
    editingRecordId = null;

    formCard.classList.remove("form-card-editing");
    formIconBox.className = "w-9 h-9 rounded-lg bg-sky-50 border border-sky-100 text-sky-600 flex items-center justify-center transition-colors";
    formIconBox.innerHTML = `<i data-lucide="plus-circle" class="w-4 h-4"></i>`;

    formModeBadge.className = "inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-sky-50 text-sky-700 border border-sky-200/80";
    formModeBadge.textContent = "POST";

    formTitle.textContent = `Nuevo ${meta.singular}`;
    formSubtitle.textContent = `Completa los campos para registrar un nuevo ${meta.singular.toLowerCase()} en el servidor.`;

    btnSubmit.className = "flex-1 inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold text-white bg-[#0284C7] hover:bg-[#0369A1] active:scale-[0.99] shadow-sm shadow-sky-600/20 focus:outline-none focus:ring-2 focus:ring-sky-500/40 focus:ring-offset-1 transition-all cursor-pointer";
    btnSubmit.innerHTML = `<i data-lucide="save" class="w-4 h-4"></i><span id="btn-submit-text">Guardar ${escapeHtml(meta.singular)}</span>`;

    btnCancel.classList.add("hidden");

    if (currentData.length > 0) {
        applySearchFilter();
    }
    refreshIcons();
}

btnCancel.addEventListener("click", resetForm);

// Inicializar aplicación
updateTabsUI();
refreshIcons();
loadEndpointData();
