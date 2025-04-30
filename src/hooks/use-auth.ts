import { LoginSchemaType } from "@/schemas";
import { signIn } from "next-auth/react";

export const useAuth = () => {
  const login = async (data: LoginSchemaType) => {
    try {
      const result = await signIn("credentials", {
        email: data.email,
        password: data.password,
        rememberMe: data.rememberMe,
        redirect: false,
      });

      if (result?.error) {
        // Map NextAuth error codes to user-friendly messages
        const errorMessages: Record<string, string> = {
          CredentialsSignin: "Invalid email or password",
          Default: "An error occurred during sign in"
        };

        const errorMessage = errorMessages[result.error] || errorMessages.Default;
        throw new Error(errorMessage);
      }

      // Store rememberMe preference in localStorage
      if (typeof window !== "undefined") {
        localStorage.setItem("rememberMe", data.rememberMe.toString());
      }

      return result;
    } catch (error) {
      if (error instanceof Error) {
        throw error;
      }
      throw new Error("An unexpected error occurred");
    }
  };

  return { login };
}; 