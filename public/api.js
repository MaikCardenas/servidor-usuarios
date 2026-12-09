/**
 * Capa de comunicación HTTP (API Client) para Gestión Académica.
 * Centraliza todas las peticiones fetch hacia json-server y normaliza
 * los códigos de estado HTTP (200 OK, 201 Created, 404 Not Found, etc.).
 */

const API_BASE_URL = "http://localhost:3000";

const HTTP_STATUS_TEXT = {
    200: "OK",
    201: "Created",
    204: "No Content",
    400: "Bad Request",
    401: "Unauthorized",
    403: "Forbidden",
    404: "Not Found",
    409: "Conflict",
    500: "Internal Server Error"
};

function getHttpStatusLabel(status, statusText = "") {
    if (!status) return "Error de red";
    const text = (statusText || HTTP_STATUS_TEXT[status] || "").trim();
    return text ? `${status} ${text}` : `${status}`;
}

async function parseResponseBody(response) {
    const text = await response.text();
    if (!text) return null;
    try {
        return JSON.parse(text);
    } catch {
        return text;
    }
}

async function apiRequest(path, { method = "GET", body = undefined, headers = {} } = {}) {
    const url = `${API_BASE_URL}${path.startsWith("/") ? path : `/${path}`}`;
    const config = {
        method,
        headers: {
            Accept: "application/json",
            ...headers
        }
    };

    if (body !== undefined) {
        config.headers["Content-Type"] = "application/json";
        config.body = JSON.stringify(body);
    }

    try {
        const response = await fetch(url, config);
        const data = await parseResponseBody(response);
        const statusText = response.statusText || HTTP_STATUS_TEXT[response.status] || "";

        return {
            ok: response.ok,
            status: response.status,
            statusText,
            statusLabel: getHttpStatusLabel(response.status, statusText),
            data,
            method,
            url,
            networkError: false
        };
    } catch (error) {
        return {
            ok: false,
            status: 0,
            statusText: "Network Error",
            statusLabel: "Sin conexión",
            data: null,
            method,
            url,
            networkError: true,
            errorMessage: error?.message || "No se pudo conectar con el servidor"
        };
    }
}

const ApiClient = {
    BASE_URL: API_BASE_URL,
    getHttpStatusLabel,

    getAll(resource, query = "") {
        const suffix = query ? `?${query.replace(/^\?/, "")}` : "";
        return apiRequest(`/${resource}${suffix}`, { method: "GET" });
    },

    getById(resource, id) {
        return apiRequest(`/${resource}/${encodeURIComponent(id)}`, { method: "GET" });
    },

    create(resource, payload) {
        return apiRequest(`/${resource}`, { method: "POST", body: payload });
    },

    update(resource, id, payload) {
        return apiRequest(`/${resource}/${encodeURIComponent(id)}`, { method: "PUT", body: payload });
    },

    patch(resource, id, partialPayload) {
        return apiRequest(`/${resource}/${encodeURIComponent(id)}`, { method: "PATCH", body: partialPayload });
    },

    remove(resource, id) {
        return apiRequest(`/${resource}/${encodeURIComponent(id)}`, { method: "DELETE" });
    }
};

window.ApiClient = ApiClient;

