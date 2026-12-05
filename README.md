# Cafetería Fiores

Aplicación de la Evaluación Sumativa N.º 4 de Programación Back End. Incluye una API REST con Django REST Framework y JWT, y una interfaz React creada con Vite.

## Requisitos locales

- Python 3.12 o superior.
- Node.js 20.19 o superior y npm.
- Git.

## Ejecutar en VS Code

1. Abre la carpeta del proyecto en VS Code.
2. En una terminal, prepara el backend:

   ```powershell
   cd backend
   py -3.12 -m venv .venv
   .\.venv\Scripts\Activate.ps1
   pip install -r requirements.txt
   ```

3. Define las variables de entorno en la terminal (usa una clave propia, no la guardes en Git):

   ```powershell
   $env:SECRET_KEY = "reemplaza-por-una-clave-larga-generada-localmente"
   $env:DEBUG = "true"
   $env:ALLOWED_HOSTS = "localhost,127.0.0.1"
   $env:CORS_ALLOWED_ORIGINS = "http://localhost:5173"
   ```

4. Crea las tablas y la información de prueba:

   ```powershell
   python manage.py migrate
   python manage.py seed_data
   python manage.py runserver
   ```

5. Abre otra terminal:

   ```powershell
   cd frontend
   npm install
   Copy-Item .env.example .env
   npm run dev
   ```

6. Abre la dirección que indique Vite, por defecto `http://localhost:5173`.

La API local está en `http://127.0.0.1:8000/api/`. También puedes instalar las dependencias desde la raíz con `pip install -r requirements.txt` y ejecutar el build del cliente con `npm run build`. La configuración sensible se obtiene del entorno. `backend/.env.example` solo enumera los nombres de variables, y los archivos `.env` están excluidos de Git.

## Usuarios de demostración

`python manage.py seed_data` crea estos usuarios locales; la contraseña de demostración es `demo1234`:

| Usuario | Rol |
| --- | --- |
| `encargado` | Encargado |
| `barista` | Barista: ve los pedidos y avanza su estado; no puede modificar el catálogo. |
| `cliente1` | Cliente |
| `cliente2` | Cliente |

El comando carga cuatro categorías y 22 productos, con existencias positivas, productos sin stock y un producto marcado no disponible. Correrlo otra vez no duplica categorías ni productos. Las cuentas son únicamente datos de demostración; cambia o elimina sus contraseñas antes de usar una base de datos real.

## API

Todas las rutas protegidas usan `Authorization: Bearer <access>`. El access token dura 30 minutos. `/auth/refresh/` recibe el refresh token para emitir un nuevo access token (y rotar el refresh); como es el mecanismo de renovación JWT, recibe refresh token en vez de un access token expirado. El resto requiere access token, excepto el inicio de sesión.

Las listas usan paginación de 10 elementos. Los errores de validación son JSON con el campo correspondiente; los errores generales usan `detail`.

| Método | Ruta | Acceso | Descripción |
| --- | --- | --- | --- |
| `POST` | `/auth/login/` | Público | Login; devuelve access y refresh JWT. |
| `POST` | `/auth/refresh/` | Refresh JWT | Renueva access y rota refresh. |
| `GET` | `/me/` | Autenticado | Usuario actual y rol. |
| `GET` | `/categories/` | Autenticado | Lista paginada de categorías. |
| `GET` | `/categories/{id}/` | Autenticado | Detalle de categoría. |
| `POST`, `PUT`, `PATCH`, `DELETE` | `/categories/`, `/categories/{id}/` | Encargado | CRUD de categorías; no elimina las que tienen productos (`409`). |
| `GET` | `/products/` | Autenticado | Catálogo paginado. Admite `search` (nombre/código), `category` y `available`. |
| `GET` | `/products/{id}/` | Autenticado | Detalle de producto. |
| `POST`, `PUT`, `PATCH`, `DELETE` | `/products/`, `/products/{id}/` | Encargado | CRUD de productos; validación `CAF-000`, precio entre $100 y $20.000 y stock no negativo. |
| `GET` | `/orders/` | Autenticado | Cliente: ve sus pedidos. Encargado y barista: ven todos, incluidos los del día con `date=AAAA-MM-DD`. Admite `status`. |
| `POST` | `/orders/` | Cliente | Crea pedido y descuenta stock de forma atómica. Máximo 10 unidades, retiro hoy de 08:00 a 18:00 y al menos 20 minutos de anticipación. |
| `GET` | `/orders/{id}/` | Dueño, encargado o barista | Detalle del pedido. Un pedido ajeno devuelve `404` al cliente. |
| `POST` | `/orders/{id}/cancel/` | Dueño, pedido pendiente | Cancela el pedido y repone stock dentro de una transacción. |
| `POST` | `/orders/{id}/advance/` | Encargado o barista | Avanza solo a la siguiente etapa: Pendiente → En preparación → Listo → Entregado. |

Un cliente y un barista solo pueden leer categorías y productos. Las escrituras del catálogo son exclusivas del encargado; el barista comparte con él la consulta y el avance de pedidos. El servidor valida cada regla de negocio; la interfaz no es una barrera de seguridad.

## Publicación

El repositorio público es [JusepeSanchez/cafeteria-fiores](https://github.com/JusepeSanchez/cafeteria-fiores). El frontend está publicado en Netlify y la API con PostgreSQL en Render. `render.yaml` define ambos recursos y `netlify.toml` configura la compilación y las rutas del cliente.

| Componente | URL pública |
| --- | --- |
| Frontend (Netlify) | https://cafeteria-fiores-1xs4.netlify.app |
| API (Render) | https://cafeteria-fiores-api-dd7m.onrender.com/api/ |

`netlify.toml` configura `VITE_API_URL` como `https://cafeteria-fiores-api-dd7m.onrender.com/api`. En Render, `CORS_ALLOWED_ORIGINS` permite el origen `https://cafeteria-fiores-1xs4.netlify.app`. Después de cambiar cualquiera de estas variables, se debe volver a desplegar el servicio o sitio correspondiente.

Las cuentas de demostración se cargan al desplegar con `python manage.py seed_data`; la contraseña de prueba es `demo1234`. Render puede suspender los servicios gratuitos por inactividad y su base PostgreSQL gratuita expira a los 30 días. Mantén los servicios y los datos disponibles hasta la evaluación y verifica las [limitaciones vigentes de Render](https://render.com/docs/free).

## Commits

El historial registra la configuración inicial y cada bloque de funcionalidad por separado. No se usa un único commit final para agrupar las funciones.

## Bitácora de IA

Consulta [BITACORA_IA.md](BITACORA_IA.md) para el uso de IA, las correcciones hechas durante la revisión y sus motivos.
