import type { User, CreateUserInput, UpdateUserInput } from "../users.types";

export interface IUserRepository {
  findAllUsers(): Promise<any[]>;
  findUserById(id: number): Promise<any | null>;
  findUserByEmail(email: string): Promise<any | null>;
  createUser(data: {
    email: string;
    passwordHash: string;
    fullName: string;
    roleId: number;
  }): Promise<any>;
  updateUser(id: number, data: Partial<{
    email: string;
    passwordHash: string;
    fullName: string;
    roleId: number;
    isActive: boolean;
  }>): Promise<any | null>;
  deleteUser(id: number): Promise<boolean>;
}
