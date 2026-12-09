<<<<<<< HEAD
# Gestión Académica — Cliente REST

Aplicación web de gestión académica que utiliza HTML, CSS y JavaScript para consumir una API REST simulada con `json-server`. Los datos se guardan en `db.json`.

Los nombres y datos de contacto de las personas en `db.json` son ejemplos anonimizados.

## Requisitos

- Node.js y npm instalados.
- Navegador web actualizado.
- `json-server` se instala con npm desde `package.json` (versión estable `0.17.4`).

## Instalación y ejecución

Desde la carpeta del proyecto:

```bash
npm install
npm start
```

`npm start` inicia `json-server` en primer plano, observando `db.json` y usando el puerto `3000`. Mantén esa terminal abierta para observar cada solicitud HTTP. Luego abre **http://localhost:3000/** en el navegador; `json-server` sirve el cliente estático desde `public/`.

Si el puerto `3000` ya está ocupado, no inicies una segunda instancia: revisa el proceso que lo está usando antes de continuar.

## Arquitectura

```text
.
├── db.json
├── package.json
├── README.md
├── public/
│   ├── api.js       # Peticiones fetch y respuestas HTTP
│   ├── app.js       # Interfaz, validación y renderizado
│   ├── index.html   # Estructura de la página
│   └── styles.css   # Estilos
└── evidencias/      # Capturas de la aplicación y sus pruebas
```

La capa HTTP se mantiene en `public/api.js`; `public/app.js` gestiona la interfaz y usa `ApiClient`, sin llamar directamente a `fetch`.

## Colecciones y funciones

La API expone `/programas`, `/aprendices`, `/instructores`, `/cursos`, `/matriculas` y `/calificaciones`.

- **Aprendices:** consulta, creación con validación de documento duplicado, cambio de estado con `PATCH` y eliminación con confirmación.
- **Oferta académica:** programas con duración y cursos con intensidad horaria.
- **Matrículas:** creación con listas de aprendices y cursos cargadas desde la API.
- **Calificaciones:** consulta de notas y observaciones; las notas inferiores a `3.0` se resaltan.
- **Respuestas HTTP:** la interfaz muestra el método, endpoint y estado devuelto. El botón **Probar 404** consulta un ID inexistente para demostrar el manejo amigable del error.

Las operaciones de escritura se reflejan en `db.json`. Verifica el resultado revisando el archivo después de cada operación.

## Comprobación manual y persistencia

1. Con el servidor en ejecución, abre la aplicación y selecciona **Aprendices**.
2. Crea un registro de prueba con un documento no usado. La interfaz debe mostrar la respuesta HTTP y el registro debe aparecer en `db.json`.
3. Intenta crear otro aprendiz con el mismo documento: la interfaz debe impedir el envío duplicado.
4. Cambia el estado de un aprendiz con el botón de la fila y comprueba el `PATCH` y el nuevo estado en `db.json`.
5. Elimina el registro de prueba, confirma la acción y comprueba que ya no esté en la colección.
6. Usa **Probar 404** con `999999`. La interfaz debe mostrar `404 Not Found` sin dejar de funcionar.

Utiliza datos de prueba y no elimines registros académicos existentes durante la demostración.

## Evidencias

Las evidencias actuales se encuentran en `evidencias/`:

- [`cliente-gestion-academica.png`](evidencias/cliente-gestion-academica.png): página servida localmente.
- [`ejecucion-cliente-servidor.png`](evidencias/ejecucion-cliente-servidor.png): captura del cliente y la salida real de la terminal del servidor durante la misma sesión, con respuestas `200`, `201` y `404`.
- [`json-server.log`](evidencias/json-server.log): salida de consola capturada durante esa sesión.

La salida registrada también contiene las operaciones de alta, cambio de estado y eliminación hechas desde la interfaz. Se comprobó que el registro temporal apareció y cambió en `db.json`, y luego se eliminó; el archivo quedó con los tres aprendices de ejemplo.

## Git y entrega remota

El proyecto debe publicarse en GitHub, GitLab o Bitbucket. Tras crear el repositorio remoto vacío, vincúlalo e incluye los commits realizados:

```bash
git remote add origin <URL_DEL_REPOSITORIO>
git push -u origin main
```

No agregues `node_modules/`: está excluido mediante `.gitignore`. Incluye `db.json`, el código fuente, las instrucciones y las evidencias requeridas.
=======
# servidor-usuarios
>>>>>>> 8eea542b0315ae873e5496f2617193e243df7d6f
