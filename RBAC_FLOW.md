# 🔐 RBAC Implementation Flow

## Complete Request Flow

```
┌─────────────────────────────────────────────────────────────────┐
│                    USER MAKES REQUEST                           │
│         PATCH /tickets/123 (Update ticket)                      │
│         Authorization: Bearer <JWT_TOKEN>                       │
└────────────────────────┬────────────────────────────────────────┘
                         │
                         ▼
┌─────────────────────────────────────────────────────────────────┐
│  STEP 1: Authentication (auth.middleware.ts)                    │
│  ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━ │
│  ✓ Extract JWT token from header                               │
│  ✓ Verify token signature                                      │
│  ✓ Extract payload: { userId: 5, email: "...", roleId: 3 }    │
│  ✓ Add 'user' to context                                       │
│                                                                 │
│  Result: context.user = { userId: 5, roleId: 3 }               │
└────────────────────────┬────────────────────────────────────────┘
                         │
                         ▼
┌─────────────────────────────────────────────────────────────────┐
│  STEP 2: Role Check (permission.middleware.ts)                  │
│  ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━ │
│  Route uses: .use(requireAuth) → No role restriction here      │
│                                                                 │
│  IF route had .use(adminOrManager):                            │
│    1. Get user.roleId from context = 3                         │
│    2. Convert to role: ROLE_MAP[3] = "user"                    │
│    3. Check if "user" in ["admin", "manager"]                  │
│    4. ✗ DENIED (403 Forbidden)                                 │
│                                                                 │
│  In this case: No role middleware → Proceeds to controller     │
└────────────────────────┬────────────────────────────────────────┘
                         │
                         ▼
┌─────────────────────────────────────────────────────────────────┐
│  STEP 3: Controller (tickets.controller.ts)                     │
│  ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━ │
│  const ticket = await getTicketById(123);                       │
│  ticket = { id: 123, createdBy: 5, ... }                       │
│                                                                 │
│  RESOURCE-LEVEL CHECK:                                          │
│  if (user.roleId === 3 && ticket.createdBy !== user.userId) {  │
│      ✓ roleId = 3 (user role)                                  │
│      ✓ createdBy = 5 = userId                                  │
│      ✓ ALLOWED (owns the ticket)                               │
│  }                                                              │
│                                                                 │
│  Update ticket...                                               │
└────────────────────────┬────────────────────────────────────────┘
                         │
                         ▼
┌─────────────────────────────────────────────────────────────────┐
│                    RETURN SUCCESS                               │
│  { success: true, message: "Ticket updated", data: {...} }     │
└─────────────────────────────────────────────────────────────────┘
```

---

## File Structure & Responsibilities

```
📁 v2-my-auth-app/
│
├── 📁 src/shared/db/
│   └── 📄 schema.ts
│       ↳ 🏗️ Database schema
│         • Defines roles table: { id, name }
│         • Links users.roleId → roles.id
│         • roleEnum: ["admin", "manager", "user"]
│
├── 📁 src/auth/
│   ├── 📄 auth.middleware.ts
│   │   ↳ 🔑 STEP 1: Authentication
│   │     • Validates JWT token
│   │     • Extracts: { userId, email, roleId }
│   │     • No role-based logic here
│   │
│   └── 📄 jwt.config.ts
│       ↳ JWT signing/verification
│
├── 📁 src/shared/middleware/
│   └── 📄 permission.middleware.ts
│       ↳ 🛡️ STEP 2: RBAC Core
│         • ROLE_MAP: { 1: "admin", 2: "manager", 3: "user" }
│         • requireRole(allowedRoles) - generic RBAC function
│         • Exports: adminOnly, adminOrManager, anyRole
│
├── 📁 src/tickets/
│   ├── 📄 tickets.routes.ts
│   │   ↳ 🛣️ Route definitions
│   │     • Applies middleware: .use(requireAuth)
│   │     • Applies RBAC: .use(adminOrManager)
│   │
│   └── 📄 tickets.controller.ts
│       ↳ 🎯 STEP 3: Resource-level checks
│         • Checks ownership: ticket.createdBy === user.userId
│         • Fine-grained authorization
│
└── 📁 src/roles/
    └── 📄 roles.service.ts
        ↳ CRUD operations for roles table
```

---

## Role Hierarchy

```
┌─────────────────────────────────────────────────────────┐
│                     ROLE HIERARCHY                      │
└─────────────────────────────────────────────────────────┘

roleId: 1
┌─────────────────┐
│     ADMIN       │  ✓ Full system access
│                 │  ✓ Manage roles
│   Permissions:  │  ✓ CRUD all tickets
│   - Everything  │  ✓ Assign tickets
│                 │  ✓ Update any status
└─────────────────┘

roleId: 2
┌─────────────────┐
│    MANAGER      │  ✓ CRUD all tickets
│                 │  ✓ Assign tickets
│   Permissions:  │  ✓ Update any status
│   - Moderate    │  ✗ Manage roles
└─────────────────┘

roleId: 3
┌─────────────────┐
│      USER       │  ✓ Create tickets
│                 │  ✓ View own tickets
│   Permissions:  │  ✓ Update own tickets
│   - Limited     │  ✗ View others' tickets
│                 │  ✗ Delete tickets
│                 │  ✗ Assign tickets
└─────────────────┘
```

---

## RBAC Code Paths

### Path 1: Basic Route-Level RBAC
```typescript
// tickets.routes.ts
export const ticketsRoutes = new Elysia({ prefix: "/tickets" })
  .use(requireAuth)           // ← All routes need authentication
  .get("/", handleGetAll)     // ← Any authenticated user
  .post("/", handleCreate)    // ← Any authenticated user
  
  .use(adminOrManager)        // ← Routes below need admin OR manager
  .patch("/:id/assign", ...)  // ← Admin/Manager only
  .patch("/:id/status", ...)  // ← Admin/Manager only
```

### Path 2: Controller-Level Ownership Check
```typescript
// tickets.controller.ts
export async function handleUpdateTicket({ params, user }) {
  const ticket = await getTicketById(params.id);
  
  // RBAC: roleId 3 (user) can only update own tickets
  if (user.roleId === 3 && ticket.createdBy !== user.userId) {
    return { error: "Permission denied" };
  }
  
  // Admins (roleId=1) and Managers (roleId=2) skip this check
  return updateTicket(params.id, data);
}
```

### Path 3: Repository-Level Filtering
```typescript
// tickets.repository.ts
export async function findAllTickets(userId: number, roleId: number) {
  let query = db.select().from(tickets);
  
  // RBAC: Users (roleId=3) see only their tickets
  if (roleId === 3) {
    query = query.where(eq(tickets.createdBy, userId));
  }
  
  // Admins (roleId=1) and Managers (roleId=2) see all
  return query;
}
```

---

## Permission Matrix

| Endpoint | Method | Admin (1) | Manager (2) | User (3) | Middleware |
|----------|--------|-----------|-------------|----------|------------|
| `/tickets` | GET | ✓ All | ✓ All | ✓ Own only | `requireAuth` |
| `/tickets/:id` | GET | ✓ Any | ✓ Any | ✓ Own only | `requireAuth` |
| `/tickets` | POST | ✓ | ✓ | ✓ | `requireAuth` |
| `/tickets/:id` | PATCH | ✓ Any | ✓ Any | ✓ Own only | `requireAuth` |
| `/tickets/:id` | DELETE | ✓ | ✓ | ✗ | `requireAuth` |
| `/tickets/:id/assign` | PATCH | ✓ | ✓ | ✗ | `adminOrManager` |
| `/tickets/:id/status` | PATCH | ✓ | ✓ | ✗ | `adminOrManager` |
| `/roles` | POST | ✓ | ✗ | ✗ | `adminOnly` |

---

## Key Concepts

### 1. Role Mapping
```typescript
// permission.middleware.ts
const ROLE_MAP: Record<number, string> = {
  1: "admin",    // Database roleId → String name
  2: "manager",
  3: "user",
};
```

### 2. Middleware Composition
```typescript
// Routes compose middleware in layers
.use(requireAuth)        // Layer 1: Must be authenticated
.use(adminOrManager)     // Layer 2: Must have specific role
```

### 3. Context Flow
```typescript
// Context is passed through middleware chain
requireAuth → adds 'user' object
requireRole → reads 'user.roleId', checks permission
controller  → uses 'user.userId' and 'user.roleId' for logic
```

---

## Testing RBAC

### Example: Try to assign ticket as regular user

```bash
# Login as user (roleId: 3)
POST /auth/login
{ "email": "user@example.com", "password": "..." }
# Response: { token: "..." }

# Try to assign ticket (should fail)
PATCH /tickets/123/assign
Authorization: Bearer <user_token>
{ "assignedTo": 5 }

# Response: 403 Forbidden
# Reason: Route uses adminOrManager middleware
# user.roleId = 3 → ROLE_MAP[3] = "user"
# "user" NOT IN ["admin", "manager"] → DENIED
```

---

## Summary

**3 Layers of RBAC:**

1. **Authentication Layer** (`requireAuth`)
   - Validates identity
   - Extracts roleId

2. **Role Layer** (`requireRole`, `adminOrManager`, etc.)
   - Checks if user's role is allowed
   - Route-level enforcement

3. **Resource Layer** (Controllers)
   - Checks ownership
   - Fine-grained rules
   - Contextual permissions

**Files to Remember:**
- `schema.ts` - Database foundation
- `auth.middleware.ts` - Authentication (who?)
- `permission.middleware.ts` - ⭐ **RBAC core** (what role?)
- `*.routes.ts` - Apply middleware
- `*.controller.ts` - Resource-level checks
