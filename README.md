# TaskFlow

Aplicación web para la gestión y organización de tareas, desarrollada con React, Node.js, Express y MongoDB. El proyecto está contenerizado con Docker y Docker Compose para facilitar su instalación, ejecución y despliegue en diferentes entornos.

## Tecnologías utilizadas

- **Frontend:** React y Vite.
- **Backend:** Node.js y Express.
- **Base de datos:** MongoDB 7.
- **Servidor web:** Nginx.
- **Contenerización:** Docker y Docker Compose.
- **Comunicación:** Red interna de Docker Compose.
- **Almacenamiento:** Volumen persistente de Docker.
- **Logging:** Pino y Pino HTTP.
- **Pruebas:** Vitest.
- **Calidad de código:** ESLint.
- **Integración continua:** GitHub Actions.
- **Entrega continua:** GitHub Actions y GitHub Container Registry.
- **Despliegue frontend:** Vercel.
- **Despliegue backend:** Render.
- **Base de datos en producción:** MongoDB Atlas.

## Requisitos previos

Antes de ejecutar el proyecto, es necesario tener instalado:

- Docker Desktop.
- Docker Compose (incluido en Docker Desktop).
- Git (para clonar el repositorio).

Se recomienda utilizar Docker Desktop con el motor de contenedores en ejecución.

## Estructura del proyecto

```text
taskflow/
├── .github/
│   └── workflows/
│       ├── ci.yml
│       └── cd.yml
├── api/
│   ├── src/
│   │   ├── config/
│   │   ├── middlewares/
│   │   └── ...
│   ├── tests/
│   ├── Dockerfile
│   ├── .dockerignore
│   ├── package.json
│   └── package-lock.json
├── web/
│   ├── src/
│   ├── Dockerfile
│   ├── .dockerignore
│   ├── nginx.conf
│   ├── package.json
│   └── package-lock.json
├── .env.example
├── .gitignore
├── docker-compose.yml
└── README.md
```

Nota: El archivo `.env` se crea localmente y no se incluye en el repositorio por razones de seguridad.

## Configuración del entorno

Antes de iniciar el proyecto, es necesario crear el archivo `.env` en la raíz utilizando la plantilla `.env.example`.

Desde PowerShell, ejecutar:

```powershell
Copy-Item .env.example .env
```

Después, configurar las siguientes variables en el archivo `.env`:

```env
PORT=3000
MONGO_URI=mongodb://127.0.0.1:27017/taskflow
MONGO_URI_DOCKER=mongodb://mongo:27017/taskflow
VITE_API_URL=http://localhost:3000
```

### Descripción de las variables

| Variable | Descripción |
|---|---|
| `PORT` | Puerto utilizado por la API. |
| `MONGO_URI` | Dirección de conexión a MongoDB desde el entorno local. |
| `MONGO_URI_DOCKER` | Dirección de conexión a MongoDB dentro de Docker. |
| `VITE_API_URL` | Dirección de la API utilizada por el frontend. |

**Importante:**

- El archivo `.env` contiene la configuración local y no debe subirse a GitHub.
- El archivo `.env.example` funciona como plantilla para otros desarrolladores.
- No se deben incluir contraseñas ni credenciales reales en el repositorio.

## Instalación y ejecución

Desde la carpeta raíz del proyecto, seguir estos pasos:

### 1. Clonar el repositorio

```bash
git clone https://github.com/lissennyrodriguez/TaskFlow.git
cd TaskFlow
```

### 2. Construir las imágenes

```bash
docker compose build
```

También se puede construir e iniciar todo el proyecto en un solo comando:

```bash
docker compose up -d --build
```

### 3. Iniciar los servicios

Si las imágenes ya están construidas:

```bash
docker compose up -d
```

### 4. Verificar los contenedores

```bash
docker compose ps
```

Los servicios deben aparecer en estado `Up`. Los servicios que tengan comprobación de salud deben mostrar el estado `healthy` cuando esta haya terminado correctamente.

### 5. Consultar los registros

Para visualizar los registros de todos los servicios:

```bash
docker compose logs -f
```

Para consultar un servicio específico:

```bash
docker compose logs -f api
docker compose logs -f web
docker compose logs -f mongo
```

### 6. Detener los servicios

```bash
docker compose down
```

Este comando detiene y elimina los contenedores, pero conserva los volúmenes persistentes.

Para detener los servicios y eliminar también los volúmenes:

```bash
docker compose down -v
```

**Advertencia:** este último comando elimina los datos almacenados en los volúmenes de Docker.

## Acceso a la aplicación

Una vez iniciados los servicios, se puede acceder a través de las siguientes direcciones:

| Servicio | Dirección |
|---|---|
| Frontend | http://localhost:8080 |
| API - Estado y conexión | http://localhost:3000/api/health |
| API - Health check | http://localhost:3000/health |
| API - Categorías | http://localhost:3000/api/categories |
| API - Transacciones | http://localhost:3000/api/transactions |

MongoDB se ejecuta internamente en el contenedor y no publica su puerto al equipo anfitrión.

## Arquitectura de Docker

El proyecto está compuesto por tres servicios principales:

### MongoDB

- Utiliza la imagen oficial `mongo:7`.
- Almacena la información de la aplicación.
- Utiliza un volumen persistente llamado `mongo_data`.
- Incluye una comprobación de salud (`healthcheck`).
- No publica el puerto de MongoDB al equipo anfitrión.

### API

- Ejecuta el servidor Node.js con Express.
- Utiliza un Dockerfile multi-stage para optimizar la imagen de producción.
- Se conecta a MongoDB mediante las variables de entorno configuradas.
- Expone el servicio en el puerto 3000.
- Utiliza Pino para registrar eventos y solicitudes HTTP.
- Incluye un middleware centralizado para el manejo de errores.
- Dispone de una ruta `/health` para comprobar el estado del servicio.
- Ejecuta el contenedor con un usuario sin privilegios de root.
- Incluye un `HEALTHCHECK` de Docker.

### Frontend

- Desarrollado con React y Vite.
- Utiliza Nginx para servir la aplicación.
- Se comunica con la API mediante la variable `VITE_API_URL`.
- Se ejecuta en el puerto 8080.

### Comunicación y disponibilidad

- Los servicios se comunican mediante la red interna de Docker Compose.
- El frontend depende de que la API esté saludable antes de iniciar, según la configuración de Compose.
- MongoDB utiliza almacenamiento persistente para conservar los datos.

## Logging y manejo de errores

La API incorpora Pino para mejorar el registro de eventos y facilitar el diagnóstico de problemas.

Se implementaron:

- Logger centralizado mediante Pino.
- Registro de solicitudes HTTP mediante Pino HTTP.
- Middleware centralizado de errores.
- Respuestas de error con códigos HTTP apropiados.
- Registro de errores con información de la solicitud.
- Mensajes de error controlados para evitar exponer detalles internos del servidor.

## Health checks

Se incorporaron comprobaciones de salud para verificar la disponibilidad de los servicios.

La API dispone de dos rutas:

- `/health`
- `/api/health`

Ambas verifican el estado de la conexión con MongoDB.

Cuando la conexión está disponible, la API responde con HTTP 200. Si MongoDB no está conectado, responde con HTTP 503.

Docker también incorpora una comprobación automática de salud para la API, mientras que Docker Compose utiliza las condiciones de disponibilidad configuradas para coordinar los servicios.

## Integración continua (CI)

El proyecto utiliza GitHub Actions para automatizar la validación del código.

El workflow se encuentra en:

`.github/workflows/ci.yml`

Se ejecuta cuando se realizan cambios mediante `push` a `main` o cuando se abre o actualiza un Pull Request dirigido a esa rama.

El pipeline contiene los siguientes trabajos:

| Trabajo | Validaciones |
|---|---|
| `api` | Instala dependencias, ejecuta ESLint y pruebas automatizadas. |
| `web` | Instala dependencias, ejecuta ESLint, pruebas y construcción del frontend. |
| `docker` | Construye las imágenes de Docker Compose después de que los trabajos de API y frontend hayan finalizado correctamente. |

La integración utiliza Pull Requests y comprobaciones de estado para validar los cambios antes de incorporarlos a `main`.

### Validación del Pull Request #4

Se completó la integración de mejoras de API y Docker mediante el Pull Request #4:

**Mejoras de API: logging, errores y health checks**

Resultados de las validaciones:

| Check | Resultado |
|---|---|
| CI - TaskFlow / API | Successful |
| CI - TaskFlow / Web | Successful |
| CI - TaskFlow / Docker | Successful |
| Vercel | Deployment completed |
| Vercel Preview Comments | Sin comentarios pendientes |

El Pull Request fue fusionado correctamente en la rama `main`.

## Entrega continua (CD)

El proyecto utiliza un segundo workflow de GitHub Actions:

`.github/workflows/cd.yml`

Este workflow publica las imágenes de Docker en GitHub Container Registry (GHCR).

Se ejecuta después de los cambios integrados en `main` y cuando se publican etiquetas de versión con el formato `v*.*.*`, según la configuración del workflow.

Se publican dos imágenes:

- `taskflow-api`
- `taskflow-web`

Las imágenes se identifican mediante etiquetas como:

- `sha-<commit>`: identifica el commit publicado.
- `latest`: identifica la publicación más reciente.
- `1.0.0` y `1.0`: identifican la versión publicada mediante el tag `v1.0.0`.

La autenticación con GitHub Container Registry utiliza el token automático `GITHUB_TOKEN` de GitHub Actions.

### Imágenes publicadas

Las imágenes del proyecto se encuentran en GitHub Container Registry:

- TaskFlow API: `ghcr.io/lissennyrodriguez/taskflow-api`
- TaskFlow Web: `ghcr.io/lissennyrodriguez/taskflow-web`

## Variables y seguridad en GitHub Actions

El pipeline utiliza la variable de repositorio:

`VITE_API_URL`: configura la dirección de la API que utiliza el frontend durante su construcción.

La variable se administra desde:

`Settings → Secrets and variables → Actions → Variables`

Las credenciales y los valores sensibles deben administrarse mediante GitHub Secrets y no deben escribirse directamente en los archivos del workflow.

## Despliegue en producción

TaskFlow está desplegado utilizando servicios externos para mantener disponibles el frontend, backend y base de datos.

### Frontend - Vercel

La aplicación React está desplegada en Vercel.

URL de producción:

https://task-flow-chi-snowy.vercel.app/

Vercel realiza el despliegue del frontend desde el repositorio conectado.

### Backend - Render

La API Node.js y Express está desplegada en Render.

URL de producción:

https://taskflow-api-8s8n.onrender.com

La API utiliza las variables de entorno configuradas en Render para conectarse con MongoDB Atlas.

Nota: La instancia gratuita de Render puede entrar en reposo después de un período de inactividad, lo que puede retrasar la primera solicitud.

### Base de datos - MongoDB Atlas

MongoDB Atlas proporciona la base de datos administrada utilizada por la aplicación en producción.

La conexión se configura mediante la variable de entorno `MONGO_URI`, almacenada en la configuración del servicio backend.

Las credenciales de conexión no se publican en el repositorio.

### Verificación de producción

La API dispone de una ruta de comprobación:

https://taskflow-api-8s8n.onrender.com/api/health

Respuesta esperada cuando el servicio y la base de datos están disponibles:

```json
{
  "status": "ok",
  "service": "TaskFlow API",
  "database": "connected"
}
```

Durante la validación de producción se confirmó:

- Render: despliegue exitoso y servicio en estado Live.
- MongoDB Atlas: conexión establecida correctamente.
- API: respuesta satisfactoria en `/api/health`.
- Vercel: despliegue de frontend completado.
- Frontend: aplicación accesible desde su URL pública.

## CORS y seguridad

La API incorpora una configuración de CORS que limita los orígenes autorizados.

Actualmente contempla:

- Frontend de producción en Vercel.
- Entorno local de desarrollo en `localhost:5173`.

También se aplican las siguientes medidas:

- Uso de variables de entorno.
- Exclusión de `.env` del repositorio.
- Middleware centralizado de errores.
- Ejecución de la API con usuario no root en Docker.
- Separación de servicios mediante la red interna de Docker Compose.

## Pruebas y validación

El proyecto utiliza pruebas automatizadas para comprobar el funcionamiento del código.

GitHub Actions ejecuta las pruebas como parte del pipeline de integración continua.

Las validaciones incluyen:

- ESLint para revisar la calidad del código.
- Vitest para ejecutar las pruebas automatizadas.
- Construcción del frontend.
- Construcción de las imágenes Docker.

Si una prueba falla, el trabajo correspondiente se marca como fallido y evita que continúe la construcción dependiente.

## Repositorio

**TaskFlow - GitHub**

https://github.com/lissennyrodriguez/TaskFlow

## Autor

**Lissenny Esther Rodriguez Meran**

Proyecto desarrollado como parte del módulo de integración, contenerización y despliegue de aplicaciones web.
