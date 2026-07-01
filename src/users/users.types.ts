/**
 * 👤 User Types & Interfaces
 * 
 * TypeScript type definitions for user-related data structures.
 */

/**
 * ═══════════════════════════════════════════════════════════════
 * TYPE 1: User (Database Model)
 * ═══════════════════════════════════════════════════════════════
 * 
 * PURPOSE:
 * - Represents a user record from database
 * - Matches users table schema
 * 
 * FIELDS:
 * - id: User's unique identifier
 * - email: User's email (unique)
 * - passwordHash: Bcrypt hashed password
 * - fullName: User's full name
 * - isActive: Account status (true/false)
 * - createdAt: Account creation timestamp
 * - updatedAt: Last update timestamp
 */
export interface User {
  id: number;
  email: string;
  passwordHash: string;
  fullName: string;
  roleId: number;
  roleName?: string; // 👈 Add this line
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}



/**
 * ═══════════════════════════════════════════════════════════════
 * TYPE 2: CreateUserInput
 * ═══════════════════════════════════════════════════════════════
 * 
 * PURPOSE:
 * - Input data for creating a new user
 * - Plain text password (will be hashed)
 * 
 * FIELDS:
 * - email: User's email
 * - password: Plain text password (not hashed yet)
 * - fullName: User's full name
 */
export interface CreateUserInput {
  email: string;
  password: string;
  fullName: string;
  roleId?: number; // 👈 Add this line
}


/**
 * ═══════════════════════════════════════════════════════════════
 * TYPE 3: UpdateUserInput
 * ═══════════════════════════════════════════════════════════════
 * 
 * PURPOSE:
 * - Input data for updating a user
 * - All fields optional (partial update)
 * 
 * FIELDS:
 * - email?: Update email
 * - password?: Update password (will be hashed)
 * - fullName?: Update name
 * - isActive?: Activate/deactivate account
 */
export interface UpdateUserInput {
  email?: string;
  password?: string;
  fullName?: string;
  roleId?: number; // 👈 Add this line
  isActive?: boolean;
}

/**
 * ═══════════════════════════════════════════════════════════════
 * TYPE 4: UserResponse
 * ═══════════════════════════════════════════════════════════════
 * 
 * PURPOSE:
 * - Safe user data for API responses
 * - Excludes sensitive fields (passwordHash)
 * 
 * FIELDS:
 * - All User fields EXCEPT passwordHash
 * 
 * USAGE:
 * - Return this in API responses
 * - Never expose passwordHash to clients
 */
export interface UserResponse {
  id: number;
  email: string;
  fullName: string;
  roleId: number; // 👈 Add this line
  roleName?: string; // 👈 Add this line
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}
