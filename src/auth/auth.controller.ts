import type { AuthService } from "./auth.service";

/**
 * 🎮 Auth Controller Class
 * 
 * Handles HTTP requests for authentication operations, delegating to AuthService.
 * Relies on global error middleware.
 */
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  handleSignup = async ({ body, accessToken, refreshToken }: any) => {
    const jwt = { accessToken, refreshToken };
    const result = await this.authService.signup(body, jwt);
    
    return {
      success: true,
      message: "User registered successfully",
      data: result,
    };
  };

  handleSignin = async ({ body, accessToken, refreshToken }: any) => {
    const { email, password } = body;
    const jwt = { accessToken, refreshToken };
    const result = await this.authService.signin(email, password, jwt);
    
    return {
      success: true,
      message: "Login successful",
      data: result,
    };
  };

  handleRefreshToken = async ({ body, accessToken, refreshToken }: any) => {
    const { refreshToken: refreshTokenValue } = body;
    const jwt = { accessToken, refreshToken };
    const result = await this.authService.refreshAccessToken(refreshTokenValue, jwt);
    
    return {
      success: true,
      message: "Access token refreshed successfully",
      data: result,
    };
  };
}
