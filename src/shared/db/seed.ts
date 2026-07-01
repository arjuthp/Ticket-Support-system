import { db } from "./connection";
import { users, roles, permissions, rolePermissions } from "./schema";
import { hashPassword } from "../../auth/password.utils";

/**
 * 🌱 Database Seed Script
 * 
 * Seeds initial data into the database:
 * 1. Default Roles (admin, manager, user)
 * 2. Default Granular Permissions
 * 3. Role-Permission mappings
 * 4. Test Users with roles
 */

async function seed() {
  console.log("🌱 Starting database seed...\n");

  try {
    // ═══════════════════════════════════════════════════════════
    // STEP 1: Seed Roles
    // ═══════════════════════════════════════════════════════════
    console.log("🎭 Seeding roles...");
    const roleInsert = await db.insert(roles).values([
      { name: "admin", description: "Administrator with full system access" },
      { name: "manager", description: "Support manager who can assign and manage tickets" },
      { name: "user", description: "Standard user who can create and view own tickets" }
    ]).returning();

    const adminRole = roleInsert.find(r => r.name === "admin")!;
    const managerRole = roleInsert.find(r => r.name === "manager")!;
    const userRole = roleInsert.find(r => r.name === "user")!;

    console.log(`✅ Created roles: admin (${adminRole.id}), manager (${managerRole.id}), user (${userRole.id})\n`);

    // ═══════════════════════════════════════════════════════════
    // STEP 2: Seed Permissions
    // ═══════════════════════════════════════════════════════════
    console.log("🔑 Seeding permissions...");
    const systemPermissions = [
      // Users resource
      { resource: "users", action: "create", description: "Create new users" },
      { resource: "users", action: "read_all", description: "View all user profiles" },
      { resource: "users", action: "read_self", description: "View own user profile" },
      { resource: "users", action: "update", description: "Update user profiles" },
      { resource: "users", action: "delete", description: "Delete users" },

      // Roles resource
      { resource: "roles", action: "manage", description: "Manage roles and role permissions" },

      // Tickets resource
      { resource: "tickets", action: "create", description: "Create tickets" },
      { resource: "tickets", action: "read_all", description: "View all tickets" },
      { resource: "tickets", action: "read_own", description: "View own tickets" },
      { resource: "tickets", action: "update_all", description: "Update all tickets" },
      { resource: "tickets", action: "update_own", description: "Update own tickets" },
      { resource: "tickets", action: "delete", description: "Delete tickets" },
      { resource: "tickets", action: "assign", description: "Assign tickets to users" },
      { resource: "tickets", action: "update_status", description: "Change ticket status" },

      // Comments resource
      { resource: "comments", action: "create", description: "Add comments to tickets" },
      { resource: "comments", action: "read_all", description: "View all comments (including internal)" },
      { resource: "comments", action: "read_public", description: "View public comments on owned tickets" },
      { resource: "comments", action: "delete_own", description: "Delete own comments" },
      { resource: "comments", action: "delete_all", description: "Delete any comments" },
    ];

    const insertedPermissions = await db.insert(permissions).values(systemPermissions).returning();
    console.log(`✅ Created ${insertedPermissions.length} permissions\n`);

    // ═══════════════════════════════════════════════════════════
    // STEP 3: Seed Role-Permission Mappings
    // ═══════════════════════════════════════════════════════════
    console.log("🔗 Mapping permissions to roles...");
    const rolePermissionMappings: { roleId: number; permissionId: number }[] = [];

    // Admin gets all permissions
    insertedPermissions.forEach(perm => {
      rolePermissionMappings.push({ roleId: adminRole.id, permissionId: perm.id });
    });

    // Manager permissions
    const managerAllowed = [
      "users:read_all", "users:read_self", "users:update",
      "tickets:create", "tickets:read_all", "tickets:update_all", "tickets:assign", "tickets:update_status",
      "comments:create", "comments:read_all", "comments:delete_own"
    ];
    // User permissions
    const userAllowed = [
      "users:read_self", "users:update",
      "tickets:create", "tickets:read_own", "tickets:update_own",
      "comments:create", "comments:read_public", "comments:delete_own"
    ];

    insertedPermissions.forEach(perm => {
      const key = `${perm.resource}:${perm.action}`;
      if (managerAllowed.includes(key)) {
        rolePermissionMappings.push({ roleId: managerRole.id, permissionId: perm.id });
      }
      if (userAllowed.includes(key)) {
        rolePermissionMappings.push({ roleId: userRole.id, permissionId: perm.id });
      }
    });

    await db.insert(rolePermissions).values(rolePermissionMappings);
    console.log(`✅ Associated permissions successfully\n`);

    // ═══════════════════════════════════════════════════════════
    // STEP 4: Seed Test Users
    // ═══════════════════════════════════════════════════════════
    console.log("👥 Seeding test users...");

    // Hash passwords
    const adminPassword = await hashPassword("Admin123!");
    const managerPassword = await hashPassword("Manager123!");
    const userPassword1 = await hashPassword("User123!");
    const userPassword2 = await hashPassword("User456!");

    const seedUsers = [
      {
        email: "admin@example.com",
        passwordHash: adminPassword,
        fullName: "System Admin",
        roleId: adminRole.id,
        isActive: true,
      },
      {
        email: "manager@example.com",
        passwordHash: managerPassword,
        fullName: "Support Manager",
        roleId: managerRole.id,
        isActive: true,
      },
      {
        email: "user1@example.com",
        passwordHash: userPassword1,
        fullName: "Test User One",
        roleId: userRole.id,
        isActive: true,
      },
      {
        email: "user2@example.com",
        passwordHash: userPassword2,
        fullName: "Test User Two",
        roleId: userRole.id,
        isActive: true,
      },
    ];

    const insertedUsers = await db.insert(users).values(seedUsers).returning();
    console.log(`✅ Created ${insertedUsers.length} users\n`);

    // ═══════════════════════════════════════════════════════════
    // Display Test Credentials
    // ═══════════════════════════════════════════════════════════
    console.log("╔════════════════════════════════════════════════════╗");
    console.log("║              TEST USER CREDENTIALS                 ║");
    console.log("╠════════════════════════════════════════════════════╣");
    console.log("║                                                    ║");
    console.log("║  🔑 Admin:                                         ║");
    console.log("║     Email:    admin@example.com                    ║");
    console.log("║     Password: Admin123!                            ║");
    console.log("║                                                    ║");
    console.log("║  🔑 Manager:                                       ║");
    console.log("║     Email:    manager@example.com                  ║");
    console.log("║     Password: Manager123!                          ║");
    console.log("║                                                    ║");
    console.log("║  🔑 User 1:                                        ║");
    console.log("║     Email:    user1@example.com                    ║");
    console.log("║     Password: User123!                             ║");
    console.log("║                                                    ║");
    console.log("║  🔑 User 2:                                        ║");
    console.log("║     Email:    user2@example.com                    ║");
    console.log("║     Password: User456!                             ║");
    console.log("║                                                    ║");
    console.log("╚════════════════════════════════════════════════════╝");
    console.log("\n✨ Database seeding completed successfully!\n");

    process.exit(0);
  } catch (error: any) {
    console.error("\n❌ Error seeding database:");
    console.error(error);
    process.exit(1);
  }
}

// Run seed function
seed();
