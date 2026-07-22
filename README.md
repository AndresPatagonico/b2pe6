# Backend de Eventos e Inscripciones (Pre-entrega 4)

API REST desarrollada con Node.js, Express, MongoDB, Mongoose y **Passport.js** para la gestión centralizada de usuarios y autenticación segura basada en JWT y Cookies HTTP Only.

## 🛡️ Arquitectura de Autenticación con Passport.js
El sistema implementa una arquitectura modular centralizada mediante estrategias de **Passport.js** ubicadas en `src/config/passport.config.js`:
* **Estrategia Local ('register'):** Valida campos obligatorios, normaliza correos electrónicos, previene duplicados y aplica hashing seguro con `bcrypt` al registrar un usuario.
* **Estrategia Local ('login'):** Autentica credenciales de forma segura devolviendo un mensaje genérico ante cualquier fallo para evitar enumeración de usuarios. El controlador asociado se encarga de emitir el JWT y configurar la cookie.
* **Estrategia JWT ('current'):** Extrae, decodifica y valida el token almacenado de forma segura en la cookie `currentUser`, protegiendo la ruta del perfil actual.
* **Escalabilidad:** El diseño actual permite incorporar fácilmente nuevos proveedores de autenticación externos (como Google u OAuth de GitHub) directamente en la configuración de Passport sin alterar la lógica de `app.js` ni las rutas existentes.

---

## 📋 Endpoints de la API

| Método | Ruta | Descripción | Estrategia de Passport |
| :--- | :--- | :--- | :--- |
| **POST** | `/api/sessions/register` | Registra un nuevo usuario en el sistema. | `passport.authenticate('register')` |
| **POST** | `/api/sessions/login` | Inicia sesión y almacena el JWT en una cookie `currentUser`. | `passport.authenticate('login')` |
| **GET** | `/api/sessions/current` | Ruta protegida que retorna la información del usuario autenticado. | `passport.authenticate('current')` |
| **POST** | `/api/sessions/logout` | Cierra la sesión eliminando la cookie de autenticación. | *N/A (Directo en controller)* |

---

## ⚙️ Ejemplos de Request / Response

### 1. Registro de Usuario
* **POST** `/api/sessions/register`
* **Request Body:**
  ```json
  {
    "first_name": "Carlos",
    "last_name": "Gómez",
    "email": "carlos@mail.com",
    "password": "Password123"
  }

### Response (201 Created):
{
  "status": "success",
  "payload": {
    "id": "665f2a...",
    "first_name": "Carlos",
    "last_name": "Gómez",
    "email": "carlos@mail.com",
    "role": "user"
  }
}

# 2. Login de Usuario
{
  "email": "carlos@mail.com",
  "password": "Password123"
}

# Response (200 OK): Setea la cookie currentUser (HttpOnly) y responde:
{
  "status": "success",
  "message": "Login correcto"
}

# Consultar Usuario Actual
### GET /api/sessions/current (Requiere cookie activa)
### Response (200 OK):

{
  "status": "success",
  "payload": {
    "id": "665f2a...",
    "email": "carlos@mail.com",
    "role": "user",
    "iat": 1718000000,
    "exp": 1718003600
  }
}

# Variables de Entorno (.env.example)
PORT=8080
NODE_ENV=development
MONGO_URL=tu_conexion_mongodb_aqui
JWT_SECRET=tu_secreto_super_seguro_jwt
JWT_EXPIRES_IN=1h

## +++++++++++++++++++++++++++++++++++++
## Autorización y Roles (Pre-entrega 5)
## +++++++++++++++++++++++++++++++++++++
El sistema implementa middlewares reutilizables para separar la validación de sesión de los permisos de usuario:
*   **Error 401 (No autenticado):** Se devuelve cuando el usuario no posee una cookie de sesión válida o el token expiró.
*   **Error 403 (Prohibido):** Se devuelve cuando el usuario está autenticado, pero su rol actual no tiene los privilegios necesarios para acceder a la ruta o ejecutar la acción solicitada.

### Matriz de Permisos

| Acción | user | organizer | admin |
| --- | --- | --- | --- |
| Consultar eventos publicados | ✅ | ✅ | ✅ |
| Crear eventos | ❌ | ✅ | ✅ |
| Modificar/cancelar eventos propios | ❌ | ✅ | ✅ |
| Modificar cualquier evento | ❌ | ❌ | ✅ |
| Ver todos los usuarios | ❌ | ❌ | ✅ |

## Instrucciones de Instalación y Ejecución

1. Clonar el repositorio.
2. Ejecutar `npm install` para instalar las dependencias.
3. Renombrar el archivo `.env.example` a `.env` y completar las **variables de entorno obligatorias**. Si falta `MONGO_URL` o `JWT_SECRET`, la aplicación detendrá su ejecución por seguridad.
4. Ejecutar el servidor en modo desarrollo con `npm run dev`.

## +++++++++++++++++++++++++++++++++++++++++++++++++++++++++++
## Tickets, inscripciones y relaciones prolija (Pre-entrega 6)
## +++++++++++++++++++++++++++++++++++++++++++++++++++++++++++
GET /api/events — Público. Retorna el listado de eventos con soporte para filtros, paginación y ordenamiento.
  Filtros disponibles por Query Params: status, category, location, dateFrom, dateTo, page, limit, sort.
  Ejemplo: /api/events?status=published&category=workshop&page=1&limit=5&sort=date

GET /api/events/:id — Público. Consulta un evento específico por su ID (incluye datos poblados del organizador).

POST /api/events — Protegido (Organizer / Admin). Crea un nuevo evento. El campo organizer se asigna automáticamente desde el token del usuario.

PUT /api/events/:id — Protegido (Dueño del evento / Admin). Actualiza los datos de un evento.

PATCH /api/events/:id/status — Protegido (Dueño del evento / Admin). Permite cambiar exclusivamente el estado de un evento (draft, published, cancelled, finished).

# Reglas de Negocio Principales
Asignación Automática: El organizador de un evento se asigna de forma automática desde las credenciales del token (req.user), evitando manipulaciones maliciosas desde el cuerpo de la petición.

Restricción de Propiedad: Un usuario con rol organizer solo puede modificar o cambiar el estado de los eventos de los cuales es creador. Los administradores pueden gestionar cualquier evento.

Validaciones de Fechas: No se permite crear eventos con fechas anteriores a la actual.

Validaciones de Capacidades y Precios: La capacidad (capacity) debe ser estricta y mayor a 0, y el precio (price) no puede ser negativo.

Inmutabilidad de Cancelados: Un evento que se encuentre en estado cancelled no puede ser modificado posteriormente. Los eventos cancelados no se eliminan físicamente de la base de datos.

Publicación Restringida: No se pueden publicar eventos que ya hayan sido finalizados o cancelados previamente.