# 🔐 Complete Authorization Guide

## Table of Contents
1. [How Authorization Works in This Project](#how-authorization-works-in-this-project)
2. [Authorization vs Authentication](#authorization-vs-authentication)
3. [Types of Authorization Models](#types-of-authorization-models)
4. [Real-World Implementation Examples](#real-world-implementation-examples)
5. [Best Practices & Security](#best-practices--security)

---

## How Authorization Works in This Project

Your project uses a **layered authorization approach** combining multiple strategies:

### 🏗️ Architecture Overview

```
User Request → Authentication → Role Check → Resource Check → Allow/Deny
     ↓              ↓               ↓             ↓
   JWT Token    requireAuth    requireRole   Controller Logic
```

### 1️⃣ **Authentication Layer** (`auth.middleware.ts`)
```typescript
// WHAT IT DOES: Verifies WHO the user is
// INPUT: JWT token from Authorization header
// OUTPUT: user object { userId, email, roleId }

requireAuth → Validates JWT → Extracts user info → Passes to next layer
```

**Key Code:**
```typescript
const token = extractTokenFromHeader(headers.authorization);
const payload = await verifyAccessToken(token, jwt);
return { user: { userId, email, roleId } };
```

### 2️⃣ **Role-Based Authorization** (`permission.middleware.ts`)
```typescript
// WHAT IT DOES: Checks WHAT the user can do
// INPUT: user object with roleId
// OUTPUT: Allows or denies based on role

Role Mapping:
1 → admin     (Full access)
2 → manager   (Moderate access)
3 → user      (Limited access)
```

**Usage Examples:**
```typescript
// Only admins can access
.use(adminOnly)

// Admins OR managers can access
.use(adminOrManager)

// Any authenticated user
.use(anyRole)
```

### 3️⃣ **Resource-Level Authorization** (Controllers)
```typescript
// WHAT IT DOES: Checks ownership and specific permissions
// WHERE: Inside controller functions
// EXAMPLE: Users can only edit THEIR OWN tickets......

// In tickets.controller.ts
if (user.roleId === 3 && ticket.createdBy !== user.userId) {
  return { error: "You don't have permission" };
}
```

### 📊 Real Example Flow: Updating a Ticket

```typescript
// Route Definition (tickets.routes.ts)
.patch("/:id", ticketsController.handleUpdateTicket)

// Step 1: Authentication (requireAuth middleware)
✓ JWT valid? → user = { userId: 5, roleId: 3 }

// Step 2: Controller Authorization (tickets.controller.ts)
const ticket = await getTicketById(params.id);

if (user.roleId === 3 && ticket.createdBy !== user.userId) {
  ✗ DENIED: User can only update their own tickets
}

✓ ALLOWED: Proceed with update
```

### 🎯 Permission Matrix

| Action | Admin | Manager | User |
|--------|-------|---------|------|
| Create Ticket | ✓ | ✓ | ✓ |
| View All Tickets | ✓ | ✓ | Only own |
| Update Any Ticket | ✓ | ✓ | Only own |
| Delete Ticket | ✓ | ✓ | ✗ |
| Assign Ticket | ✓ | ✓ | ✗ |
| Update Status | ✓ | ✓ | ✗ |
| Create Role | ✓ | ✗ | ✗ |

---

## Authorization vs Authentication

### 🔑 Authentication: "Who are you?"
```
User provides credentials → System verifies identity → Issues token
Example: Login with email/password
```

### 🛡️ Authorization: "What can you do?"
```
System checks permissions → Compares against policy → Allow/Deny action
Example: Can this user delete this resource?
```

### Analogy
- **Authentication** = Showing ID at airport security (proving who you are)
- **Authorization** = Boarding pass check at gate (proving you can board this flight)

---

## Types of Authorization Models

### 1️⃣ **Role-Based Access Control (RBAC)** ⭐ *Used in your project*

**Concept:** Users assigned roles → Roles have permissions

```typescript
// Database Structure
Roles: [admin, manager, user]
Users: { userId: 1, roleId: 2 }  // This user is a manager

// Permission Check
if (userRole === "admin" || userRole === "manager") {
  allowAccess();
}
```

**Pros:**
- ✅ Simple to understand and implement
- ✅ Easy to manage (change role, not individual permissions)
- ✅ Scales well for most applications

**Cons:**
- ❌ Inflexible for complex scenarios
- ❌ Role explosion (too many roles)

**Real-World Examples:**
- Content Management Systems (Admin, Editor, Author, Viewer)
- E-commerce (SuperAdmin, StoreManager, Sales, Customer)
- Healthcare (Doctor, Nurse, Receptionist, Patient)

---

### 2️⃣ **Attribute-Based Access Control (ABAC)**

**Concept:** Decisions based on attributes (user, resource, environment)

```typescript
// Policy Example
allow if (
  user.department === "HR" &&
  resource.type === "employee_record" &&
  resource.department === user.department &&
  currentTime.between("09:00", "17:00")
)
```

**Attributes:**
- User: role, department, clearance level
- Resource: owner, sensitivity, type
- Environment: time, location, device

**Pros:**
- ✅ Extremely flexible
- ✅ Fine-grained control
- ✅ Dynamic policies

**Cons:**
- ❌ Complex to implement
- ❌ Harder to debug
- ❌ Performance overhead

**Real-World Examples:**
- Government systems with security clearances
- Financial systems with time-based access
- Multi-tenant SaaS with complex rules

---

### 3️⃣ **Access Control Lists (ACL)**

**Concept:** Each resource has a list of who can access it

```typescript
// Document ACL
document_123: {
  owner: user_5,
  permissions: [
    { userId: 5, can: ["read", "write", "delete"] },
    { userId: 10, can: ["read", "write"] },
    { userId: 15, can: ["read"] }
  ]
}
```

**Implementation:**
```typescript
function canAccess(userId, resourceId, action) {
  const acl = getACL(resourceId);
  const userPermissions = acl.find(p => p.userId === userId);
  return userPermissions?.can.includes(action);
}
```

**Pros:**
- ✅ Resource-specific control
- ✅ Easy to understand per-resource
- ✅ Good for sharing/collaboration features

**Cons:**
- ❌ Doesn't scale (millions of resources)
- ❌ Hard to manage globally
- ❌ Database overhead

**Real-World Examples:**
- File sharing (Google Drive, Dropbox)
- Collaborative documents
- Project management boards

---

### 4️⃣ **Relationship-Based Access Control (ReBAC)**

**Concept:** Authorization based on relationships in a graph

```typescript
// Relationship Graph
User A --owns--> Document X
User A --member_of--> Team Y
Team Y --can_edit--> Document X

// Query
canEdit(User B, Document X) if
  B --member_of--> Team Y and
  Team Y --can_edit--> X
```

**Pros:**
- ✅ Natural for social networks
- ✅ Handles complex relationships
- ✅ Flexible inheritance

**Cons:**
- ❌ Requires graph database
- ❌ Complex queries
- ❌ Performance challenges

**Real-World Examples:**
- Social media (friends, followers, blockers)
- Organization hierarchies
- Google Zanzibar (used by Google Drive, YouTube)

---

### 5️⃣ **Permission-Based Access Control (PBAC)**

**Concept:** Direct assignment of granular permissions to users

```typescript
// User Permissions
user_123: [
  "tickets:create",
  "tickets:read:own",
  "tickets:update:own",
  "comments:create",
  "comments:delete:own"
]

// Check
if (user.permissions.includes("tickets:delete:any")) {
  allowDelete();
}
```

**Pros:**
- ✅ Maximum flexibility
- ✅ Precise control
- ✅ Easy to audit

**Cons:**
- ❌ Permission sprawl
- ❌ Hard to manage at scale
- ❌ Difficult to visualize

**Real-World Examples:**
- Admin panels with granular controls
- API key scopes (OAuth)
- Microservices authorization

---

## Real-World Implementation Examples

### 🏢 **Scenario 1: Corporate Document System**

**Requirements:**
- Employees can view all documents in their department
- Managers can approve documents
- HR can access all employee documents
- External auditors can read financial documents (time-limited)

**Best Model:** ABAC

```typescript
function canAccess(user, document, action) {
  // HR has full access to employee documents
  if (user.role === "HR" && document.type === "employee") {
    return true;
  }
  
  // Same department access
  if (user.department === document.department) {
    return true;
  }
  
  // Manager approval rights
  if (action === "approve" && user.role === "manager") {
    return user.department === document.department;
  }
  
  // Auditor time-limited access
  if (user.role === "auditor" && document.type === "financial") {
    return user.accessExpiresAt > Date.now();
  }
  
  return false;
}
```

---

### 🛒 **Scenario 2: E-Commerce Platform**

**Requirements:**
- Store owners manage their products
- Platform admins can access all stores
- Support staff can view but not modify
- Customers see only published products

**Best Model:** Hybrid RBAC + Ownership

```typescript
// tickets.controller.ts pattern (similar to your project)
async function updateProduct(user, productId, updates) {
  const product = await getProduct(productId);
  
  // Admin bypass
  if (user.role === "admin") {
    return await updateProductDb(productId, updates);
  }
  
  // Owner check
  if (user.role === "store_owner" && product.ownerId === user.id) {
    return await updateProductDb(productId, updates);
  }
  
  // Support read-only
  if (user.role === "support") {
    throw new Error("Support cannot modify products");
  }
  
  throw new Error("Unauthorized");
}
```

---

### 🏥 **Scenario 3: Healthcare System**

**Requirements:**
- Doctors access only their patients
- Nurses access patients in their ward
- Emergency staff access all records (logged)
- Patients view only their own records

**Best Model:** RBAC + Context

```typescript
async function canAccessMedicalRecord(user, recordId, context) {
  const record = await getRecord(recordId);
  
  // Patient self-access
  if (user.role === "patient" && record.patientId === user.id) {
    return true;
  }
  
  // Emergency override (always logged)
  if (context.isEmergency && user.role === "emergency_staff") {
    await logEmergencyAccess(user.id, recordId);
    return true;
  }
  
  // Doctor-patient relationship
  if (user.role === "doctor") {
    const isMyPatient = await checkDoctorPatientRelation(user.id, record.patientId);
    return isMyPatient;
  }
  
  // Ward-based nurse access
  if (user.role === "nurse") {
    return user.wardId === record.wardId;
  }
  
  return false;
}
```

---

### 🎓 **Scenario 4: Learning Management System**

**Requirements:**
- Students access enrolled courses
- Teachers manage their courses
- Teaching assistants grade assignments
- Students can't see grades before release

**Best Model:** RBAC + Status/State

```typescript
async function canViewGrade(user, gradeId) {
  const grade = await getGrade(gradeId);
  
  // Teachers see all grades in their course
  if (user.role === "teacher" && grade.course.teacherId === user.id) {
    return true;
  }
  
  // TAs see grades in assigned course
  if (user.role === "ta" && grade.course.taIds.includes(user.id)) {
    return true;
  }
  
  // Students see only released grades for themselves
  if (user.role === "student") {
    return grade.studentId === user.id && grade.status === "released";
  }
  
  return false;
}
```

---

## Best Practices & Security

### ✅ **Do's**

1. **Always authenticate before authorizing**
```typescript
// Good
.use(requireAuth)  // ← First authenticate
.use(requireRole(["admin"]))  // ← Then authorize
```

2. **Check authorization at multiple layers**
```typescript
// Route level (coarse-grained)
.use(adminOrManager)

// Controller level (fine-grained)
if (user.roleId === 3 && resource.ownerId !== user.userId) {
  throw new UnauthorizedError();
}
```

3. **Fail closed (deny by default)**
```typescript
// Good
function canAccess(user, resource) {
  if (user.role === "admin") return true;
  if (user.id === resource.ownerId) return true;
  return false;  // ← Default deny
}
```

4. **Use parameterized queries (prevent injection)**
```typescript
// Good (using Drizzle ORM)
await db.select().from(tickets).where(eq(tickets.id, id));

// Bad (string concatenation)
await db.query(`SELECT * FROM tickets WHERE id = ${id}`);
```

5. **Log authorization failures**
```typescript
if (!authorized) {
  logger.warn({
    userId: user.id,
    action: "delete_ticket",
    resourceId: ticketId,
    reason: "insufficient_permissions"
  });
  throw new ForbiddenError();
}
```

### ❌ **Don'ts**

1. **Don't trust client-side authorization**
```typescript
// Bad: Only checking on frontend
if (user.role === "admin") {
  showDeleteButton();
}

// Good: Always verify on backend
async function deleteTicket(ticketId, userId) {
  await checkPermission(userId, "delete_ticket");  // ← Backend check
  await db.delete(tickets).where(eq(tickets.id, ticketId));
}
```

2. **Don't expose sensitive data in errors**
```typescript
// Bad
throw new Error(`User ${userId} cannot access ticket owned by ${ownerId}`);

// Good
throw new Error("Access denied");
```

3. **Don't hardcode roles in business logic**
```typescript
// Bad
if (user.roleId === 1 || user.roleId === 2) { ... }

// Good
const ADMIN_ROLES = ["admin", "manager"];
if (ADMIN_ROLES.includes(user.role)) { ... }
```

4. **Don't skip authorization for "internal" APIs**
```typescript
// Bad
// /internal/admin/delete-user (no auth check)

// Good
// Always require authentication + authorization
```

5. **Don't use GET requests for state-changing operations**
```typescript
// Bad
GET /tickets/123/delete  // ← Can be triggered by image tag

// Good
DELETE /tickets/123  // ← Requires explicit AJAX call
```

---

## 🎯 **Choosing the Right Model**

| Scenario | Recommended Model |
|----------|------------------|
| Simple CRUD app with fixed roles | **RBAC** ⭐ |
| Document sharing with per-file permissions | **ACL** |
| Complex enterprise with many rules | **ABAC** |
| Social network with relationships | **ReBAC** |
| API with granular scopes | **PBAC** |
| Multi-tenant SaaS | **Hybrid RBAC + Tenant Isolation** |

---

## 🚀 **Evolving Your Authorization**

### **Current State** (Your Project)
```
RBAC with 3 roles + Resource ownership checks
```

### **Next Steps for Scaling**

1. **Add Permission Table** (RBAC → RBAC+PBAC)
```sql
CREATE TABLE role_permissions (
  role_id INT,
  permission VARCHAR(50),  -- e.g., "tickets:delete"
  PRIMARY KEY (role_id, permission)
);
```

2. **Add Organization/Tenant Isolation**
```typescript
// Multi-tenant check
if (user.organizationId !== resource.organizationId) {
  throw new Error("Cross-organization access denied");
}
```

3. **Implement Policy Engine** (Move to ABAC)
```typescript
const policy = {
  effect: "allow",
  actions: ["read", "write"],
  resources: ["tickets/*"],
  conditions: {
    departmentMatch: true,
    timeRange: ["09:00", "17:00"]
  }
};
```

---

## 📚 **Further Reading**

- [OWASP Authorization Cheat Sheet](https://cheatsheetseries.owasp.org/cheatsheets/Authorization_Cheat_Sheet.html)
- [Google Zanzibar (ReBAC)](https://research.google/pubs/pub48190/)
- [NIST RBAC Model](https://csrc.nist.gov/projects/role-based-access-control)
- [OAuth 2.0 Scopes](https://oauth.net/2/scope/)

---

**Need help implementing a specific pattern? Let me know! 🚀**
