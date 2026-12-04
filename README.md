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
| `GET` | `/orders/` | Autenticado | El cliente ve solo sus pedidos; el encargado ve todos. Admite `date=AAAA-MM-DD` y `status`. |
| `POST` | `/orders/` | Cliente | Crea pedido y descuenta stock de forma atómica. Máximo 10 unidades, retiro hoy de 08:00 a 18:00 y al menos 20 minutos de anticipación. |
| `GET` | `/orders/{id}/` | Dueño o encargado | Detalle del pedido. Un pedido ajeno devuelve `404` al cliente. |
| `POST` | `/orders/{id}/cancel/` | Dueño, pedido pendiente | Cancela el pedido y repone stock dentro de una transacción. |
| `POST` | `/orders/{id}/advance/` | Encargado | Avanza solo a la siguiente etapa: Pendiente → En preparación → Listo → Entregado. |

Un cliente solo puede leer categorías y productos. Las escrituras del catálogo y el avance de pedidos son del encargado. El servidor valida cada regla de negocio; la interfaz no es una barrera de seguridad.

## Publicación

La configuración inicial usa Render para la API y PostgreSQL, y Netlify para el cliente. `render.yaml` crea la API y la base; `netlify.toml` configura el build del cliente y la carga directa de sus rutas. El proyecto necesita estar en un repositorio GitHub vinculado a ambas cuentas.

1. Publica el repositorio en GitHub y conéctalo a Render.
2. En Render, crea el Blueprint desde `render.yaml`. Render genera `SECRET_KEY`, migra y carga usuarios/productos al desplegar.
3. Copia la URL `onrender.com` de la API y configúrala en Netlify como `VITE_API_URL=https://<api-publica>/api`.
4. Publica `frontend/` en Netlify desde el mismo repositorio.
5. Añade en Render el dominio de Netlify a `CORS_ALLOWED_ORIGINS`, por ejemplo `https://<sitio>.netlify.app`, y guarda la URL de la API en `README.md`.
6. Verifica login, catálogo, creación de pedido y avance de estado en las URLs públicas; deja ambas URLs y las credenciales de prueba activas hasta la evaluación.

**URLs públicas:** se completan después de crear el repositorio y desplegar los servicios. El entorno de trabajo no tiene acceso a las cuentas GitHub, Render o Netlify del estudiante, por lo que no puede inventar ni publicar URLs a nombre de esas cuentas.

Los recursos gratuitos de Render pueden suspenderse por inactividad; además, su PostgreSQL gratuito expira a los 30 días. Comprueba que el plazo de la evaluación cabe en ese periodo o usa la alternativa gratuita que indique el curso y deja los datos y URLs activos hasta la calificación. Consulta las [limitaciones vigentes de Render](https://render.com/docs/free).

## Commits

El historial registra la configuración inicial y cada bloque de funcionalidad por separado. No se usa un único commit final para agrupar las funciones.

## Bitácora de IA

Consulta [BITACORA_IA.md](BITACORA_IA.md) para el uso de IA, las correcciones hechas durante la revisión y sus motivos.
