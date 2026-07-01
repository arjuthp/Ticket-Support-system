import type { IUserRepository } from "./interfaces/users-repository.interface";
import { hashPassword } from "../auth/password.utils";
import type { CreateUserInput, UpdateUserInput, UserResponse } from "./users.types";
import { ROLES } from "../shared/constants/roles";
import { NotFoundError } from "../shared/errors/domain-errors";

/**
 * 🔧 Users Service Layer Class
 * 
 * Handles business logic, injecting repository dependencies.
 */
export class UsersService {
  constructor(private readonly usersRepository: IUserRepository) {}

  private sanitizeUser(user: any): UserResponse {
    const { passwordHash, ...safeUser } = user;
    return safeUser;
  }

  async getAllUsers() {
    return await this.usersRepository.findAllUsers();
  }

  async getUserById(id: number) {
    const user = await this.usersRepository.findUserById(id);
    if (!user) {
      throw new NotFoundError("User not found");
    }
    return user;
  }

  async getUserByEmail(email: string) {
    return await this.usersRepository.findUserByEmail(email);
  }

  async createUser(data: CreateUserInput) {
    const passwordHash = await hashPassword(data.password);
    
    const newUser = await this.usersRepository.createUser({
      email: data.email,
      passwordHash,
      fullName: data.fullName,
      roleId: data.roleId || ROLES.USER, // Centralized role default (OCP)
    });
    
    return this.sanitizeUser(newUser);
  }

  async updateUser(id: number, data: UpdateUserInput) {
    const updateData: any = { ...data };
    
    if (data.password) {
      updateData.passwordHash = await hashPassword(data.password);
      delete updateData.password;
    }
    
    const updated = await this.usersRepository.updateUser(id, updateData);
    if (!updated) {
      throw new NotFoundError("User not found");
    }
    
    return this.sanitizeUser(updated);
  }

  async deleteUser(id: number) {
    const deleted = await this.usersRepository.deleteUser(id);
    if (!deleted) {
      throw new NotFoundError("User not found");
    }
    return true;
  }
}
