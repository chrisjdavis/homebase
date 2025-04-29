import { LoginForm } from "@/components/auth/login-form";

export default function HomePage() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-background p-4">
      <div className="w-full max-w-md space-y-8 rounded-lg border bg-card p-8 shadow-lg">
        <div className="space-y-2 text-center">
          <h1 className="text-2xl font-bold text-primary">Welcome to HomeBase</h1>
          <p className="text-sm text-muted-foreground">
            Sign in to manage your projects
          </p>
        </div>
        <LoginForm />
        <div className="text-center text-sm">
          <span className="text-muted-foreground">Don't have an account? </span>
          <a
            href="/auth/register"
            className="text-primary hover:underline"
          >
            Sign up
          </a>
        </div>
      </div>
    </div>
  );
}
