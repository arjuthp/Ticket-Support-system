import type { UsersService } from "../users/users.service";
import { verifyPassword } from "./password.utils";
import { generateTokens, verifyRefreshToken } from "./jwt.config";
import type { CreateUserInput } from "../users/users.types";
import { UnauthorizedError } from "../shared/errors/domain-errors";

/**
 * 🔧 Auth Service Layer Class
 * 
 * Handles authentication business logic and coordinates with UsersService.
 */
export class AuthService {
  constructor(private readonly usersService: UsersService) {}

  async signup(data: CreateUserInput, jwt: any) {
    // Create user (password hashing and verification handled in usersService)
    const newUser = await this.usersService.createUser(data);
    
    // Generate JWT tokens
    const tokens = await generateTokens(
      {
        userId: newUser.id,
        email: newUser.email,
        roleId: newUser.roleId,
        roleName: newUser.roleName || "user",
      },
      jwt
    );
    
    return {
      user: newUser,
      ...tokens,
    };
  }

  async signin(email: string, password: string, jwt: any) {
    // Find user by email
    const user = await this.usersService.getUserByEmail(email);
    
    if (!user || !user.isActive) {
      throw new UnauthorizedError("Invalid email or password");
    }
    
    // Verify password
    const isPasswordValid = await verifyPassword(password, user.passwordHash);
    if (!isPasswordValid) {
      throw new UnauthorizedError("Invalid email or password");
    }
    
    // Generate JWT tokens
    const tokens = await generateTokens(
      {
        userId: user.id,
        email: user.email,
        roleId: user.roleId,
        roleName: user.roleName || "user",
      },
      jwt
    );

    const { passwordHash, ...safeUser } = user;
    
    return {
      user: safeUser,
      ...tokens,
    };
  }

  async refreshAccessToken(refreshToken: string, jwt: any) {
    const payload = await verifyRefreshToken(refreshToken, jwt);
    if (!payload) {
      throw new UnauthorizedError("Invalid or expired refresh token");
    }
    
    const user = await this.usersService.getUserById(payload.userId);
    if (!user || !user.isActive) {
      throw new UnauthorizedError("User not found or deactivated");
    }
    
    const newAccessToken = await jwt.accessToken.sign({
      userId: user.id,
      email: user.email,
      roleId: user.roleId,
      roleName: user.roleName || "user",
    });

    return {
      accessToken: newAccessToken,
    };
  }
}
