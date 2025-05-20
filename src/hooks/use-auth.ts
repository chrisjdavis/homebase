import { LoginSchemaType, SignupFormData } from "@/schemas";
import { signIn } from "next-auth/react";

// Define error types for better type safety
type AuthError = "CredentialsSignin" | "Default" | "UserExists";

const errorMessages: Record<AuthError, string> = {
  CredentialsSignin: "Invalid email or password",
  UserExists: "An account with this email already exists",
  Default: "An error occurred during sign in"
};

export const useAuth = () => {
  const login = async (data: LoginSchemaType) => {
    try {
      const result = await signIn("credentials", {
        email: data.email,
        password: data.password,
        rememberMe: data.rememberMe,
        redirect: false,
      });

      if (!result) {
        throw new Error(errorMessages.Default);
      }

      if (result.error) {
        const errorType = (result.error as AuthError) || "Default";
        throw new Error(errorMessages[errorType]);
      }

      // Store rememberMe preference in localStorage if browser environment
      if (typeof window !== "undefined") {
        localStorage.setItem("rememberMe", data.rememberMe.toString());
      }

      return result;
    } catch (error) {
      if (error instanceof Error) {
        throw error;
      }
      throw new Error(errorMessages.Default);
    }
  };

  const signup = async (data: SignupFormData) => {
    try {
      const response = await fetch('/api/auth/register', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(data),
      });

      if (!response.ok) {
        const error = await response.json();
        if (error.code === 'user_exists') {
          throw new Error(errorMessages.UserExists);
        }
        throw new Error(errorMessages.Default);
      }

      // After successful registration, log the user in
      return login({
        email: data.email,
        password: data.password,
        rememberMe: false,
      });
    } catch (error) {
      if (error instanceof Error) {
        throw error;
      }
      throw new Error(errorMessages.Default);
    }
  };

  return { login, signup };
}; 