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
├── .gitignore
├── db.json
├── package.json
├── package-lock.json
├── README.md
├── documentaci_n_del_proyecto_api_rest_y_cliente_web.md
├── Taller API REST - Gestion Academica.postman_collection.json
├── public/
│   ├── api.js       # Peticiones fetch y respuestas HTTP
│   ├── app.js       # Interfaz, validación y renderizado
│   ├── index.html   # Estructura de la página
│   └── styles.css   # Estilos
└── evidencias/      # Capturas de la aplicación y logs del servidor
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

Las evidencias de ejecución se encuentran en `evidencias/`:

### Ejecución simultánea: cliente web y logs de `json-server`

![Ejecución cliente y servidor](evidencias/ejecucion-cliente-servidor.png)

### Vista general del cliente web

![Cliente web de gestión académica](evidencias/cliente-gestion-academica.png)

- Registro completo de consola capturado durante la sesión de pruebas: [`evidencias/json-server.log`](evidencias/json-server.log).
- La salida registrada incluye operaciones reales de consulta (`200 OK`), creación (`201 Created`), actualización parcial de estado (`PATCH`), eliminación (`DELETE`) y prueba controlada de recurso inexistente (`404 Not Found`), verificando la persistencia directa en `db.json`.

## Flujo de trabajo de ramas (Git)

El desarrollo y la publicación de cambios siguen un orden progresivo entre tres ramas:

```text
QA  ──▶  develop  ──▶  main
```

1. **`QA`**: rama de validación inicial y pruebas donde se registran y verifican primero los cambios nuevos.
2. **`develop`**: rama de integración donde se consolidan los cambios validados desde `QA`.
3. **`main`**: rama principal y estable lista para entrega/producción, actualizada únicamente con los cambios integrados desde `develop`.

### Orden estándar para publicar cambios

```bash
# 1. Registrar y subir cambios primero en QA
git checkout QA
git add .
git commit -m "tipo: descripción del cambio"
git push origin QA

# 2. Integrar QA en develop y subir
git checkout develop
git merge QA
git push origin develop

# 3. Integrar develop en main y subir
git checkout main
git merge develop
git push origin main
```

## Notas del repositorio

- `node_modules/` está excluido mediante `.gitignore`.
- El repositorio incluye `db.json`, el código fuente modular en `public/`, la colección de pruebas de Postman, la documentación técnica y las evidencias de ejecución.
