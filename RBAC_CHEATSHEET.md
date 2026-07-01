# 🚀 RBAC Quick Reference Cheat Sheet

## 📋 The 5 Essential Files

### 1️⃣ **Database Schema** (`src/shared/db/schema.ts`)
```typescript
// Role IDs in database
1 = admin
2 = manager
3 = user

// Users table links to roles
users.roleId → references roles.id
```

### 2️⃣ **Authentication** (`src/auth/auth.middleware.ts`)
```typescript
export const requireAuth = ...
// Extracts from JWT:
// → user.userId
// → user.email
// → user.roleId ← IMPORTANT for RBAC
```

### 3️⃣ **RBAC Core** (`src/shared/middleware/permission.middleware.ts`) ⭐
```typescript
// THE HEART OF RBAC
const ROLE_MAP = {
  1: "admin",
  2: "manager",
  3: "user"
};

// Pre-built helpers:
export const adminOnly = requireRole(["admin"]);
export const adminOrManager = requireRole(["admin", "manager"]);
export const anyRole = requireRole(["admin", "manager", "user"]);
```

### 4️⃣ **Route Application** (`src/*/*.routes.ts`)
```typescript
export const routes = new Elysia()
  .use(requireAuth)           // Everyone below must be logged in
  .get("/public", handler)    // Any authenticated user
  
  .use(adminOrManager)        // Everyone below must be admin/manager
  .post("/admin", handler)    // Admin or Manager only
```

### 5️⃣ **Resource Checks** (`src/*/*.controller.ts`)
```typescript
// Check ownership
if (user.roleId === 3 && resource.createdBy !== user.userId) {
  return { error: "Permission denied" };
}
// Admins & Managers bypass this (roleId 1 or 2)
```

---

## 🎯 Quick Decision Tree

```
Need to protect a route?
│
├─ Any authenticated user?
│  └─ Use: .use(requireAuth)
│
├─ Admins only?
│  └─ Use: .use(adminOnly)
│
├─ Admins or Managers?
│  └─ Use: .use(adminOrManager)
│
└─ Ownership-based?
   └─ Use: requireAuth + controller check
      if (user.roleId === 3 && resource.owner !== user.userId)
```

---

## 💡 Common Patterns

### Pattern 1: Public Routes
```typescript
// No middleware needed
.get("/health", () => ({ status: "ok" }))
```

### Pattern 2: Authenticated Routes
```typescript
.use(requireAuth)
.get("/profile", getProfile)
```

### Pattern 3: Role-Restricted Routes
```typescript
.use(requireAuth)
.use(adminOnly)
.post("/roles", createRole)
```

### Pattern 4: Mixed Permissions
```typescript
.use(requireAuth)
.get("/tickets", getAll)        // All users (filtered in controller)
.post("/tickets", create)       // All users

.use(adminOrManager)            // New restriction starts here
.delete("/tickets/:id", del)    // Admin/Manager only
```

### Pattern 5: Ownership Check
```typescript
async function updateTicket({ user, params }) {
  const ticket = await getTicket(params.id);
  
  // Users can only edit their own tickets
  if (user.roleId === 3 && ticket.createdBy !== user.userId) {
    throw new Error("Forbidden");
  }
  
  // Admin (roleId=1) and Manager (roleId=2) can edit any
  return update(params.id, data);
}
```

---

## 🔍 Debugging Checklist

### "Getting 401 Unauthorized"
- [ ] Is JWT token in `Authorization: Bearer <token>` header?
- [ ] Is token expired?
- [ ] Is `requireAuth` middleware applied to route?

### "Getting 403 Forbidden"
- [ ] What is user's roleId? (check JWT payload)
- [ ] What roles does the route require? (check middleware)
- [ ] Does `ROLE_MAP[roleId]` match required role?

### "Can access route but not resource"
- [ ] Check controller ownership logic
- [ ] Is `user.userId === resource.createdBy`?
- [ ] Is user roleId = 3 (limited user)?

---

## 🧪 Testing Commands

```bash
# 1. Login to get token
curl -X POST http://localhost:3000/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"admin@example.com","password":"password"}'

# 2. Use token in requests
curl -X GET http://localhost:3000/tickets \
  -H "Authorization: Bearer <YOUR_TOKEN>"

# 3. Decode JWT to see roleId
# Visit: https://jwt.io
# Paste token → See payload: { userId, roleId, email }
```

---

## 📊 Role Capabilities Matrix

| Capability | Admin | Manager | User |
|-----------|-------|---------|------|
| Login/Register | ✓ | ✓ | ✓ |
| View own tickets | ✓ | ✓ | ✓ |
| View all tickets | ✓ | ✓ | ✗ |
| Create ticket | ✓ | ✓ | ✓ |
| Update own ticket | ✓ | ✓ | ✓ |
| Update any ticket | ✓ | ✓ | ✗ |
| Delete ticket | ✓ | ✓ | ✗ |
| Assign ticket | ✓ | ✓ | ✗ |
| Update status | ✓ | ✓ | ✗ |
| Create/Edit roles | ✓ | ✗ | ✗ |
| Delete roles | ✓ | ✗ | ✗ |

---

## 🎓 Key Takeaways

1. **3 Layers of Security:**
   - Authentication (requireAuth) → Who are you?
   - Role Check (requireRole) → What's your role?
   - Resource Check (controller) → Do you own this?

2. **Role IDs matter:**
   - 1 = admin (full access)
   - 2 = manager (moderate access)
   - 3 = user (limited access)

3. **Middleware order matters:**
   ```typescript
   .use(requireAuth)        // ← Must come first
   .use(adminOrManager)     // ← Then role checks
   ```

4. **Controllers add fine-grained control:**
   - Route middleware = coarse-grained (all or nothing)
   - Controller logic = fine-grained (ownership, context)

5. **Always check server-side:**
   - Never trust client-side role checks
   - Backend is the source of truth

---

## 🆘 Need Help?

1. **Where is RBAC logic?**
   → `src/shared/middleware/permission.middleware.ts`

2. **How to add a new role?**
   → Add to database, update ROLE_MAP, create middleware

3. **How to protect a route?**
   → Add `.use(requireRole([...]))` before route definition

4. **How to check ownership?**
   → In controller: `if (user.roleId === 3 && resource.owner !== user.userId)`

5. **How to see user's role?**
   → `console.log(user.roleId)` in controller
   → Decode JWT at jwt.io
