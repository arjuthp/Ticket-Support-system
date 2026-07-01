# 🎫 Ticket Support Management System

A production-ready, enterprise-grade **Ticket Support System** with **Role-Based Access Control (RBAC)**, **JWT Authentication**, and **Audit Logging** built with **Bun + Elysia + Drizzle ORM + PostgreSQL**.

## 🌟 Key Features

### 🔐 **Authentication & Authorization**
- **JWT-based authentication** with secure token management
- **Role-Based Access Control (RBAC)** with 3 hierarchical roles (Admin, Manager, User)
- **Permission-based middleware** for fine-grained access control
- **Bcrypt password hashing** (10 rounds) for maximum security
- **Secure password validation** and enforcement
- **Token expiration management** (configurable, default 7 days)
- **Protected routes** with automatic authentication checks

### 🎫 **Ticket Management**
- **Create, Read, Update, Delete (CRUD)** ticket operations
- **Ticket assignment** to users (Manager/Admin)
- **Priority levels**: Low, Medium, High, Critical
- **Status tracking**: Open, In Progress, Resolved, Closed
- **Category classification**: Bug, Billing, Feature Request, Technical Issue, Other
- **Ownership-based access control** (users can only manage their own tickets)
- **Resolved timestamp tracking** for SLA compliance
- **Automatic timestamp management** (created_at, updated_at)
- **Soft delete support** with deletedAt field

### 💬 **Comment System**
- **Comment on tickets** for communication and updates
- **Internal comments** (staff-only notes) for managers and admins
- **Full CRUD operations** on comments
- **Nested comments** linked to tickets
- **User attribution** for all comments
- **Soft delete support** for comments

### 📊 **Audit Trail & History**
- **Comprehensive ticket history tracking**
- **Change logging** (field name, old value, new value)
- **User attribution** for all changes
- **Timestamp tracking** for audit compliance
- **Immutable history** (append-only design)

### 👥 **User Management**
- **User registration** with role assignment
- **Profile management** (view/update own profile)
- **User activation/deactivation** (Admin only)
- **List all users** (Admin/Manager only)
- **Get current user profile** endpoint
- **Soft delete support** for users

### 🛡️ **Security Features**
- **SQL injection prevention** using parameterized queries (Drizzle ORM)
- **Password hashing** with bcrypt
- **JWT token verification** on all protected routes
- **Role-based endpoint protection**
- **Ownership validation** for resource access
- **CORS configuration** for cross-origin security
- **Secure headers** and best practices

### 🏗️ **Architecture & Design**
- **SOLID principles** implementation
- **Dependency Injection** pattern
- **Repository pattern** for data access
- **Service layer** for business logic
- **Controller layer** for request handling
- **Middleware pattern** for cross-cutting concerns
- **Type-safe** with TypeScript
- **Clean separation of concerns**
- **Interface-based design** for testability

### 📚 **API & Documentation**
- **Auto-generated Swagger/OpenAPI documentation**
- **RESTful API design**
- **Consistent response format**
- **Error handling middleware**
- **Validation schemas** with Elysia Typebox
- **Health check endpoint**

### 🗄️ **Database Features**
- **PostgreSQL** relational database
- **Drizzle ORM** for type-safe queries
- **Database migrations** support
- **Seed data** for quick setup
- **Foreign key constraints** for data integrity
- **Cascade deletes** for related data
- **Enum types** for status/priority/category
- **Timestamp triggers** for audit trails

---

## 📋 Table of Contents
- [Key Features](#-key-features)
- [Tech Stack](#-tech-stack)
- [Database Design](#-database-design)
- [Authentication & Authorization](#-authentication--authorization)
- [API Endpoints](#-api-endpoints)
- [Setup Instructions](#-setup-instructions)
- [Project Structure](#-project-structure)
- [Usage Examples](#-usage-examples)
- [Security Best Practices](#-security-best-practices)
- [Contributing](#-contributing)
- [License](#-license)

---

## 🛠️ Tech Stack

- **Runtime**: Bun v1.x
- **Framework**: Elysia.js
- **Database**: PostgreSQL
- **ORM**: Drizzle ORM
- **Authentication**: JWT (JSON Web Tokens)
- **Password Hashing**: bcrypt (10 rounds)
- **Validation**: Elysia Typebox
- **API Docs**: Swagger (auto-generated)

---

## 🗄️ Database Design

### **Tables & Relationships**

The database schema implements a rich, relational model supporting granular role-based permissions, ticket management, commenting, and history tracking.

```mermaid
erDiagram
  ROLES {
    serial id PK
    varchar name UK
    varchar description
    timestamp created_at
  }
  PERMISSIONS {
    serial id PK
    varchar resource
    varchar action
    varchar description
  }
  ROLE_PERMISSIONS {
    integer role_id FK
    integer permission_id FK
  }
  USERS {
    serial id PK
    varchar email UK
    varchar password_hash
    varchar full_name
    integer role_id FK
    boolean is_active
    timestamp created_at
    timestamp updated_at
  }
  TICKETS {
    serial id PK
    varchar title
    text description
    priority_enum priority
    status_enum status
    category_enum category
    integer created_by FK
    integer assigned_to FK
    timestamp resolved_at
    timestamp created_at
    timestamp updated_at
  }
  COMMENTS {
    serial id PK
    integer ticket_id FK
    integer user_id FK
    text content
    boolean is_internal
    timestamp created_at
  }
  TICKET_HISTORY {
    serial id PK
    integer ticket_id FK
    integer changed_by FK
    varchar field_name
    text old_value
    text new_value
    timestamp changed_at
  }

  ROLES ||--o{ ROLE_PERMISSIONS : "has"
  PERMISSIONS ||--o{ ROLE_PERMISSIONS : "granted via"
  ROLES ||--o{ USERS : "assigned to"
  USERS ||--o{ TICKETS : "creates"
  USERS ||--o{ TICKETS : "assigned to"
  TICKETS ||--o{ COMMENTS : "has"
  USERS ||--o{ COMMENTS : "writes"
  TICKETS ||--o{ TICKET_HISTORY : "tracked in"
  USERS ||--o{ TICKET_HISTORY : "changed by"
```

### **Table Explanations**

1. **`roles`**: Stores the roles in the system (e.g., `admin`, `manager`, `user`).
2. **`permissions`** *(New)*: Stores granular permissions by specifying a `resource` (e.g., `tickets`, `users`, `comments`) and an `action` (e.g., `create`, `read`, `update`, `delete`, `assign`).
3. **`role_permissions`** *(New)*: A junction table that maps roles to their corresponding permissions, enabling a robust Role-Based Access Control (RBAC) model.
4. **`users`**: Stores user profiles. Now links to `roles` via `role_id` for role assignment.
5. **`tickets`**: Stores support tickets. Modified to include a ticket `category` and a `resolved_at` timestamp. Links to users via `created_by` and `assigned_to`.
6. **`comments`**: Allows users to leave comments on tickets. Includes an `is_internal` flag to mark comments visible only to staff (`admin` and `manager`).
7. **`ticket_history`**: Tracks auditing history for changes made to tickets, logging the `field_name`, `old_value`, `new_value`, and the user who performed the change (`changed_by`).

### **Enums**

**Priority Enum**: `low`, `medium`, `high`, `critical`

**Status Enum**: `open`, `in_progress`, `resolved`, `closed`

**Category Enum** *(New)*: `bug`, `billing`, `feature_request`, `technical_issue`, `other`

---

## 🔐 Authentication & Authorization

### **Authentication Flow**

1. **Signup**: POST `/auth/signup`
   - User provides email, password, full_name, role_id
   - Password is hashed with bcrypt (10 rounds)
   - User record created in database
   - JWT token returned

2. **Signin**: POST `/auth/signin`
   - User provides email and password
   - Password verified against hash
   - JWT token generated and returned

3. **Protected Routes**:
   - Client sends JWT in `Authorization: Bearer <token>` header
   - Middleware verifies token and extracts user info
   - User context added to request

### **Authorization (RBAC - Role-Based Access Control)**

| Role    | Permissions |
|---------|-------------|
| **admin** | Full access: manage users, roles, all tickets, all comments |
| **manager** | Manage tickets assigned to them, view all tickets, manage comments |
| **user** | Create tickets, comment on own tickets, view own tickets |

### **Permission Matrix**

| Resource | Admin | Manager | User |
|----------|-------|---------|------|
| **Roles** | CRUD | Read | Read |
| **Users** | CRUD | Read All | Read Self |
| **Tickets** | CRUD All | CRUD Assigned + Read All | CRUD Own |
| **Comments** | CRUD All | CRUD on Accessible Tickets | CRUD on Own Tickets |

---

## 🚀 API Endpoints

### **Health Check**
```
GET /
Response: { message: "Server is running" }
```

### **Authentication Endpoints**

#### **Signup**
```http
POST /auth/signup
Content-Type: application/json

{
  "email": "user@example.com",
  "password": "StrongPass123!",
  "full_name": "John Doe",
  "role_id": 3
}

Response:
{
  "success": true,
  "message": "User created successfully",
  "data": {
    "user": { "id": 1, "email": "user@example.com", "full_name": "John Doe" },
    "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
  }
}
```

#### **Signin**
```http
POST /auth/signin
Content-Type: application/json

{
  "email": "user@example.com",
  "password": "StrongPass123!"
}

Response:
{
  "success": true,
  "message": "Login successful",
  "data": {
    "user": { "id": 1, "email": "user@example.com", "role": "user" },
    "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
  }
}
```

---

### **Roles Endpoints**

```http
GET    /roles              # Get all roles
GET    /roles/:id          # Get role by ID
POST   /roles              # Create new role (Admin only)
PATCH  /roles/:id          # Update role (Admin only)
DELETE /roles/:id          # Delete role (Admin only)
```

**Example - Create Role:**
```http
POST /roles
Authorization: Bearer <admin_token>
Content-Type: application/json

{
  "name": "moderator",
  "description": "Moderates content and tickets"
}
```

---

### **Users Endpoints**

```http
GET    /users              # Get all users (Admin/Manager)
GET    /users/:id          # Get user by ID
GET    /users/me           # Get current user profile
POST   /users              # Create user (Admin only)
PATCH  /users/:id          # Update user (Admin or Self)
DELETE /users/:id          # Delete user (Admin only)
```

**Example - Get Current User:**
```http
GET /users/me
Authorization: Bearer <token>

Response:
{
  "success": true,
  "data": {
    "id": 1,
    "email": "user@example.com",
    "full_name": "John Doe",
    "role": "user",
    "is_active": true
  }
}
```

---

### **Tickets Endpoints**

```http
GET    /tickets            # Get all tickets (filtered by role)
GET    /tickets/:id        # Get ticket by ID
POST   /tickets            # Create new ticket
PATCH  /tickets/:id        # Update ticket
DELETE /tickets/:id        # Delete ticket (Admin only)
PATCH  /tickets/:id/status # Update ticket status
PATCH  /tickets/:id/assign # Assign ticket to user
```

**Example - Create Ticket:**
```http
POST /tickets
Authorization: Bearer <token>
Content-Type: application/json

{
  "title": "Login page broken",
  "description": "Users cannot login after password reset",
  "priority": "high"
}

Response:
{
  "success": true,
  "message": "Ticket created successfully",
  "data": {
    "id": 101,
    "title": "Login page broken",
    "status": "open",
    "priority": "high",
    "created_by": 1,
    "created_at": "2026-06-23T10:30:00Z"
  }
}
```

**Example - Assign Ticket:**
```http
PATCH /tickets/101/assign
Authorization: Bearer <manager_token>
Content-Type: application/json

{
  "assigned_to": 5
}
```

---

### **Comments Endpoints**

```http
GET    /tickets/:ticketId/comments     # Get all comments for a ticket
POST   /tickets/:ticketId/comments     # Add comment to ticket
PATCH  /comments/:id                   # Update comment (own only)
DELETE /comments/:id                   # Delete comment (Admin or own)
```

**Example - Add Comment:**
```http
POST /tickets/101/comments
Authorization: Bearer <token>
Content-Type: application/json

{
  "content": "I'm investigating this issue now."
}

Response:
{
  "success": true,
  "message": "Comment added successfully",
  "data": {
    "id": 501,
    "ticket_id": 101,
    "user_id": 2,
    "content": "I'm investigating this issue now.",
    "created_at": "2026-06-23T11:15:00Z"
  }
}
```

---

## 📦 Setup Instructions

### **1. Prerequisites**
```bash
# Install Bun
curl -fsSL https://bun.sh/install | bash

# Install PostgreSQL
sudo apt install postgresql
```

### **2. Clone & Install**
```bash
git clone <repository-url>
cd v2-my-auth-app
bun install
```

### **3. Configure Environment**
Create `.env` file:
```env
DB_HOST=localhost
DB_PORT=5432
DB_USER=auth_user
DB_PASSWORD=your_password
DB_NAME=auth_app

JWT_SECRET=your-super-secret-jwt-key-change-this
JWT_EXPIRES_IN=7d

PORT=3000
```

### **4. Setup Database**
```bash
# Create database
sudo -u postgres psql -c "CREATE DATABASE auth_app;"
sudo -u postgres psql -c "CREATE USER auth_user WITH PASSWORD 'your_password';"
sudo -u postgres psql -c "GRANT ALL PRIVILEGES ON DATABASE auth_app TO auth_user;"

# Run migrations
bun run drizzle-kit generate
bun run migrate

# Seed default roles (optional)
bun run seed
```

### **5. Run Development Server**
```bash
bun run dev
```

Server runs on: `http://localhost:3000`

API Docs (Swagger): `http://localhost:3000/swagger`

---

## 📁 Project Structure

```
v2-my-auth-app/
├── 📁 src/
│   ├── 📁 auth/                      # 🔐 Authentication Module
│   │   ├── auth.controller.ts       # Auth route handlers (signup, signin)
│   │   ├── auth.service.ts          # Business logic for authentication
│   │   ├── auth.routes.ts           # Auth endpoint definitions
│   │   ├── auth.validator.ts        # Input validation schemas
│   │   ├── auth.middleware.ts       # JWT verification middleware
│   │   ├── jwt.config.ts            # JWT configuration
│   │   ├── jwt.utils.ts             # JWT sign/verify utilities
│   │   └── password.utils.ts        # Bcrypt hash/compare utilities
│   │
│   ├── 📁 users/                     # 👥 User Management Module
│   │   ├── users.controller.ts      # User CRUD handlers
│   │   ├── users.service.ts         # User business logic
│   │   ├── users.repository.ts      # Database access layer
│   │   ├── users.routes.ts          # User API endpoints
│   │   ├── users.validator.ts       # Validation schemas
│   │   ├── users.types.ts           # TypeScript types/interfaces
│   │   └── 📁 interfaces/
│   │       └── users-repository.interface.ts
│   │
│   ├── 📁 tickets/                   # 🎫 Ticket Management Module
│   │   ├── tickets.controller.ts    # Ticket CRUD + assignment handlers
│   │   ├── tickets.service.ts       # Ticket business logic
│   │   ├── tickets.repository.ts    # Ticket database operations
│   │   ├── tickets.routes.ts        # Ticket API endpoints
│   │   ├── tickets.validator.ts     # Ticket validation schemas
│   │   ├── tickets.types.ts         # Type definitions
│   │   ├── history.repository.ts    # Audit trail repository
│   │   └── 📁 interfaces/
│   │       ├── tickets-repository.interface.ts
│   │       └── history-repository.interface.ts
│   │
│   ├── 📁 comments/                  # 💬 Comment System Module
│   │   ├── comments.controller.ts   # Comment CRUD handlers
│   │   ├── comments.service.ts      # Comment business logic
│   │   ├── comments.repository.ts   # Comment database operations
│   │   ├── comments.routes.ts       # Comment API endpoints
│   │   ├── comments.validator.ts    # Validation schemas
│   │   ├── comments.types.ts        # Type definitions
│   │   └── 📁 interfaces/
│   │       └── comments-repository.interface.ts
│   │
│   ├── 📁 shared/                    # 🔧 Shared Resources
│   │   ├── 📁 db/
│   │   │   ├── connection.ts        # PostgreSQL connection pool
│   │   │   ├── schema.ts            # Database schema definitions
│   │   │   ├── migrate.ts           # Migration runner script
│   │   │   └── seed.ts              # Database seeding script
│   │   ├── 📁 middleware/
│   │   │   ├── error.middleware.ts  # Global error handler
│   │   │   └── permission.middleware.ts  # RBAC authorization
│   │   ├── 📁 constants/
│   │   │   └── roles.ts             # Role definitions
│   │   └── 📁 errors/
│   │       └── domain-errors.ts     # Custom error classes
│   │
│   └── index.ts                     # 🚀 Main application entry point
│
├── 📁 drizzle/                       # Database Migrations
│   ├── 0000_legal_nextwave.sql      # Initial migration
│   └── 📁 meta/
│       ├── 0000_snapshot.json
│       └── _journal.json
│
├── 📄 .env                           # Environment variables
├── 📄 .gitignore                     # Git ignore rules
├── 📄 drizzle.config.ts              # Drizzle ORM configuration
├── 📄 tsconfig.json                  # TypeScript configuration
├── 📄 package.json                   # Dependencies and scripts
├── 📄 bun.lock                       # Bun lock file
│
├── 📄 README.md                      # This file
├── 📄 AUTHORIZATION_GUIDE.md         # Deep-dive authorization docs
├── 📄 RBAC_FLOW.md                   # RBAC implementation details
└── 📄 RBAC_CHEATSHEET.md             # Quick reference guide
```

---

## 🔑 Key Implementation Details

### **Password Security**
- Passwords hashed with bcrypt using **10 salt rounds**
- Plain text passwords **never stored** in database
- Secure password comparison using `bcrypt.compare()`
- Password validation enforced at API level

### **JWT Tokens**
- Token payload: `{ userId, email, roleId }`
- **Default expiration**: 7 days (configurable via `.env`)
- Signed with secret from `JWT_SECRET` environment variable
- Verified on each protected route via middleware
- Bearer token format: `Authorization: Bearer <token>`

### **Validation**
- All inputs validated using **Elysia Typebox**
- Email format validation (RFC 5322 compliant)
- Password strength requirements enforced
- Required field checks on all endpoints
- Type-safe validation schemas

### **Error Handling**
- Standardized error responses with consistent format
- HTTP status codes properly implemented:
  - `200` OK - Successful GET/PATCH
  - `201` Created - Successful POST
  - `400` Bad Request - Validation errors
  - `401` Unauthorized - Missing/invalid token
  - `403` Forbidden - Insufficient permissions
  - `404` Not Found - Resource doesn't exist
  - `500` Server Error - Internal errors
- Detailed error messages for debugging
- Safe error messages for production (no sensitive data)

### **Database Optimization**
- Connection pooling for performance
- Indexed foreign keys for faster joins
- Cascade deletes for data consistency
- Soft deletes preserve data integrity
- Transaction support for complex operations

---

## 🚀 Usage Examples

### **User Registration**
```bash
curl -X POST http://localhost:3000/auth/signup \
  -H "Content-Type: application/json" \
  -d '{
    "email": "john@example.com",
    "password": "SecurePass123!",
    "full_name": "John Doe",
    "role_id": 3
  }'
```

### **Login**
```bash
curl -X POST http://localhost:3000/auth/signin \
  -H "Content-Type: application/json" \
  -d '{
    "email": "john@example.com",
    "password": "SecurePass123!"
  }'
```

### **Create Ticket**
```bash
curl -X POST http://localhost:3000/tickets \
  -H "Authorization: Bearer YOUR_JWT_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "title": "Cannot login to dashboard",
    "description": "Getting 500 error when trying to access dashboard",
    "priority": "high",
    "category": "bug"
  }'
```

### **Add Comment**
```bash
curl -X POST http://localhost:3000/tickets/123/comments \
  -H "Authorization: Bearer YOUR_JWT_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "content": "I am investigating this issue now.",
    "is_internal": false
  }'
```

### **Assign Ticket (Manager/Admin)**
```bash
curl -X PATCH http://localhost:3000/tickets/123/assign \
  -H "Authorization: Bearer YOUR_JWT_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "assigned_to": 5
  }'
```

---

## 🛡️ Security Best Practices

### **Implemented Security Measures**
✅ Password hashing with bcrypt  
✅ JWT token authentication  
✅ CORS configuration  
✅ SQL injection prevention (parameterized queries)  
✅ Input validation on all endpoints  
✅ Role-based access control  
✅ Ownership verification for resources  
✅ Secure error messages (no data leakage)  
✅ Environment variable configuration  

### **Recommended Production Enhancements**
- [ ] Rate limiting for API endpoints
- [ ] HTTPS/TLS encryption
- [ ] Refresh token implementation
- [ ] Account lockout after failed attempts
- [ ] Password complexity requirements
- [ ] CSRF protection for web clients
- [ ] Security headers (Helmet.js)
- [ ] API request logging
- [ ] Database backups
- [ ] Monitoring and alerting

---

## 🧪 Testing

### **Manual Testing with Swagger**
1. Start the server: `bun run dev`
2. Open browser: `http://localhost:3000/swagger`
3. Test endpoints interactively
4. View request/response schemas

### **Testing RBAC**
```bash
# Test as Admin (roleId: 1)
# - Can access all endpoints
# - Can manage roles, users, tickets, comments

# Test as Manager (roleId: 2)
# - Can manage all tickets
# - Can assign tickets
# - Cannot manage roles

# Test as User (roleId: 3)
# - Can create tickets
# - Can only view/update own tickets
# - Cannot assign tickets or manage users
```

---

## 🌐 Deployment

### **Environment Variables for Production**
```env
# Database
DB_HOST=your-production-db.example.com
DB_PORT=5432
DB_USER=prod_user
DB_PASSWORD=strong_production_password
DB_NAME=ticket_system_prod
DB_SSL=true

# JWT
JWT_SECRET=your-super-secure-random-secret-key-min-32-chars
JWT_EXPIRES_IN=7d

# Server
PORT=3000
NODE_ENV=production

# Optional: Monitoring
SENTRY_DSN=your-sentry-dsn
LOG_LEVEL=error
```

### **Deployment Checklist**
- [ ] Set strong `JWT_SECRET` (minimum 32 characters)
- [ ] Use SSL/TLS for database connections
- [ ] Configure CORS for your domain only
- [ ] Set up database backups
- [ ] Enable connection pooling
- [ ] Configure log management
- [ ] Set up health monitoring
- [ ] Use process manager (PM2, systemd)
- [ ] Configure reverse proxy (Nginx, Caddy)
- [ ] Enable rate limiting

---

## 🤝 Contributing

Contributions are welcome! Please follow these guidelines:

1. **Fork the repository**
2. **Create a feature branch**: `git checkout -b feature/amazing-feature`
3. **Commit your changes**: `git commit -m 'Add amazing feature'`
4. **Push to the branch**: `git push origin feature/amazing-feature`
5. **Open a Pull Request**

### **Code Style**
- Follow TypeScript best practices
- Use meaningful variable/function names
- Add comments for complex logic
- Follow SOLID principles
- Write type-safe code

---

## 📚 Additional Documentation

- **[AUTHORIZATION_GUIDE.md](./AUTHORIZATION_GUIDE.md)** - Deep dive into authorization concepts and implementations
- **[RBAC_FLOW.md](./RBAC_FLOW.md)** - Detailed RBAC request flow and implementation
- **[RBAC_CHEATSHEET.md](./RBAC_CHEATSHEET.md)** - Quick reference for RBAC patterns

---

## 🐛 Troubleshooting

### **Database Connection Issues**
```bash
# Check PostgreSQL is running
sudo systemctl status postgresql

# Test connection
psql -h localhost -U auth_user -d auth_app

# Check .env file has correct credentials
cat .env
```

### **JWT Token Issues**
```bash
# Verify token is being sent correctly
curl -H "Authorization: Bearer YOUR_TOKEN" http://localhost:3000/users/me

# Check JWT_SECRET is set in .env
echo $JWT_SECRET
```

### **Migration Issues**
```bash
# Reset database (WARNING: deletes all data)
bun run drizzle-kit drop
bun run drizzle-kit generate
bun run migrate

# Re-seed data
bun run seed
```

---

## 📄 License

MIT License - feel free to use this project for personal or commercial purposes.

---

## 👨‍💻 Author

Built with ❤️ using Bun, Elysia, and modern TypeScript

---

## 🔗 Links

- **Bun Runtime**: [https://bun.sh](https://bun.sh)
- **Elysia Framework**: [https://elysiajs.com](https://elysiajs.com)
- **Drizzle ORM**: [https://orm.drizzle.team](https://orm.drizzle.team)
- **PostgreSQL**: [https://www.postgresql.org](https://www.postgresql.org)

---

## ⭐ Show Your Support

If you find this project helpful, please give it a star ⭐ on GitHub!

---
