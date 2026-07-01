import type { UsersService } from "./users.service";

/**
 * 🎮 Users Controller Class
 * 
 * Handles HTTP presentation logic and delegates to UsersService.
 * Relies on global error handling middleware for exceptions.
 */
export class UsersController {
  constructor(private readonly usersService: UsersService) {}

  // We type the context parameter as `any` to prevent Elysia route registration type mismatch
  handleGetAllUsers = async (ctx: any) => {
    const allUsers = await this.usersService.getAllUsers();
    return {
      success: true,
      data: allUsers,
    };
  };

  handleGetUserById = async ({ params }: any) => {
    const user = await this.usersService.getUserById(params.id);
    return {
      success: true,
      data: user,
    };
  };

  handleGetCurrentUser = async ({ user }: any) => {
    const currentUser = await this.usersService.getUserById(user.userId);
    return {
      success: true,
      data: currentUser,
    };
  };

  handleCreateUser = async ({ body }: any) => {
    const newUser = await this.usersService.createUser(body);
    return {
      success: true,
      message: "User created successfully",
      data: newUser,
    };
  };

  handleUpdateUser = async ({ params, body }: any) => {
    const updated = await this.usersService.updateUser(params.id, body);
    return {
      success: true,
      message: "User updated successfully",
      data: updated,
    };
  };

  handleDeleteUser = async ({ params }: any) => {
    await this.usersService.deleteUser(params.id);
    return {
      success: true,
      message: "User deleted successfully",
    };
  };
}
