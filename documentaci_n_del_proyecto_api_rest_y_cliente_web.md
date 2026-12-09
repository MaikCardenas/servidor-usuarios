# Guía de Desarrollo: Servidor API REST, Cliente Web y Pruebas con Postman

Este documento resume la arquitectura, herramientas y pasos realizados para levantar un servidor local de datos, construir una interfaz web (Frontend) modular que consuma y alimente dicha API mediante operaciones CRUD (`GET`, `POST`, `PUT`, `PATCH`, `DELETE`), validar respuestas HTTP (incluida la captura de `404 Not Found`) y probar los endpoints utilizando Postman.

---

## 1. Tecnologías Utilizadas
* **Entorno de ejecución:** Node.js (`v26.13.1`) y gestor de paquetes `npm`.
* **Servidor API REST:** `json-server` (`^0.17.4`) para simular una API RESTful completa con persistencia real en archivo JSON y registro de solicitudes en consola.
* **Frontend (Cliente Web):** HTML5, CSS3 (Tailwind CSS CDN, Lucide Icons, SweetAlert2 y estilos personalizados en `styles.css`) y JavaScript modular (`Fetch API` asíncrono desacoplado en `api.js` y lógica de interfaz en `app.js`).
* **Pruebas de API:** Postman Desktop.

---

## 2. Estructura del Proyecto (`servidor-usuarios/`)

```text
servidor-usuarios/
├── node_modules/                                             # Dependencias instaladas (json-server)
├── .gitignore                                                # Excluye dependencias y archivos locales
├── README.md                                                 # Instrucciones de instalación, uso y entrega
├── evidencias/                                               # Capturas de la interfaz y demostraciones
│   ├── cliente-gestion-academica.png                         # Captura actual de la aplicación
│   ├── ejecucion-cliente-servidor.png                        # Cliente y salida real del servidor
│   └── json-server.log                                        # Salida de consola de la prueba
├── public/                                                   # Cliente Web servido estáticamente
│   ├── index.html                                            # Estructura de la interfaz, monitor HTTP y formularios
│   ├── styles.css                                            # Estilos SaaS personalizados y resalte de notas < 3.0
│   ├── api.js                                                # Capa de peticiones HTTP (fetch y códigos de estado)
│   └── app.js                                                # Lógica de interfaz, validaciones y manejo del DOM
├── db.json                                                   # Base de datos en formato JSON (6 colecciones)
├── package.json                                              # Configuración del proyecto Node.js y script start
├── package-lock.json                                         # Registro exacto de dependencias
├── Taller API REST - Gestion Academica.postman_collection.json # Colección exportada de pruebas en Postman
└── documentaci_n_del_proyecto_api_rest_y_cliente_web.md      # Documentación del proyecto
```

---

## 3. Configuración y Ejecución del Servidor (Backend)
1. Se inicializó el proyecto en la carpeta de trabajo mediante `npm init -y`.
2. Se instaló `json-server` como dependencia de desarrollo con `npm install -D json-server`.
3. Se configuró el script `start` en `package.json` para observar la base de datos `db.json`, mostrar las solicitudes HTTP en la terminal y usar el puerto `3000`:
   ```bash
   npm start
   ```
   *(Equivalente a `npx json-server --watch db.json --port 3000` en primer plano para visualizar los logs HTTP en consola).*
4. **Endpoints habilitados en `http://localhost:3000`:**
   * `/programas`
   * `/aprendices`
   * `/instructores`
   * `/cursos`
   * `/matriculas`
   * `/calificaciones`

---

## 4. Desarrollo del Cliente Web (Frontend)
Alojado dentro de la carpeta `./public`, `json-server` lo sirve automáticamente en la ruta raíz **`http://localhost:3000/`**.

* **Arquitectura modular desacoplada:**
  * `public/api.js` (`ApiClient`): centraliza todas las llamadas `fetch` (`getAll`, `getById`, `create`, `update`, `patch`, `remove`) y normaliza las respuestas con `{ ok, status, statusText, statusLabel, data, networkError }`.
  * `public/app.js`: gestiona exclusivamente la interfaz, validaciones de negocio, renderizado del DOM y alertas, sin llamadas `fetch` directas.
* **Navegación dinámica:** Permite alternar entre los 6 endpoints disponibles mediante pestañas y muestra KPIs actualizados en tiempo real.
* **Funcionalidades académicas implementadas:**
  * **Gestión de aprendices (`GET`, `POST`, `PATCH`, `DELETE`):** Tabla con documento, nombre completo, ciudad y estado actual; formulario con validación previa de documento duplicado antes de enviar `POST`/`PUT` y selector de estado (`Activo` / `Inactivo`); botón por fila para alternar el estado mediante `PATCH /aprendices/:id`; y eliminación con confirmación previa mediante SweetAlert2.
  * **Oferta académica (`GET`):** Visualización de `programas` (con duración en meses) y `cursos` (con intensidad horaria e instructor resuelto desde `/instructores`, más `<select>` dinámico de instructores).
  * **Proceso de matrícula (`POST` / `GET`):** Formulario con `<select>` poblados dinámicamente desde `/aprendices` y `/cursos`, y tabla legible con nombres reales en lugar de IDs numéricos.
  * **Historial de notas (`GET`):** Muestra aprendiz, curso, calificación y observación; resalta visualmente las calificaciones menores a `3.0` con fila destacada (`.row-low-grade`), insignia de alerta y texto en rojo.
* **Manejo de códigos HTTP y prueba controlada `404`:**
  * **Barra de monitoreo HTTP:** Muestra dinámicamente el método ejecutado, el endpoint, el código de estado con color (`200 OK`, `201 Created`, `404 Not Found`, etc.) y un mensaje descriptivo.
  * **Prueba controlada de `404 Not Found`:** Control en la interfaz para consultar un ID inexistente (por defecto `999999`) mediante `GET /:recurso/:id`, capturando el `404 Not Found` con una alerta amigable sin interrumpir la aplicación.

---

## 5. Validación y Pruebas con Postman
Se creó y exportó la colección **`Taller API REST - Gestion Academica`** y se definieron las verificaciones principales contra `http://localhost:3000`:

| Operación | Método HTTP | Endpoint | Código Esperado | Descripción |
| :--- | :--- | :--- | :--- | :--- |
| **Listar** | `GET` | `http://localhost:3000/programas` | `200 OK` | Consulta todos los registros almacenados. |
| **Crear** | `POST` | `http://localhost:3000/programas` | `201 Created` | Inserta un nuevo objeto JSON enviado en el *Body (raw)*. |
| **Actualizar completo** | `PUT` | `http://localhost:3000/programas/:id` | `200 OK` | Modifica los datos de un registro específico según su ID. |
| **Actualizar estado** | `PATCH` | `http://localhost:3000/aprendices/:id` | `200 OK` | Actualiza parcialmente el campo `estado` (`Activo` / `Inactivo`). |
| **Eliminar** | `DELETE` | `http://localhost:3000/programas/:id` | `200 OK` | Elimina un registro de la base de datos por su ID. |
| **Error controlado** | `GET` | `http://localhost:3000/aprendices/999999` | `404 Not Found` | Verifica la respuesta del servidor al consultar un ID inexistente. |

---

## 6. Cómo ejecutar el proyecto nuevamente
1. Abrir una terminal en la carpeta `servidor-usuarios`.
2. Ejecutar `npm start` (o `npx json-server db.json --port 3000`).
3. Abrir el navegador en `http://localhost:3000/` para usar el cliente web y observar los logs HTTP en la terminal.
