"use client";

import { UserAvatar } from "@/components/user-avatar";
import { AppNav } from "@/components/app-nav";
import { Tent } from "lucide-react";
import type { ReactNode } from "react";
import type { Session } from "next-auth";

interface AuthenticatedClientLayoutProps {
  children: ReactNode;
  session: Session;
}

export default function AuthenticatedClientLayout({ children, session }: AuthenticatedClientLayoutProps) {
  return (
    <>
      {/* Left Navigation */}
      <div className="hidden md:block">
        <div className="fixed left-0 top-0 z-40 h-screen w-64 border-r bg-muted/40 flex flex-col gap-2">
          <div className="flex h-14 items-center border-b px-6">
            <a className="flex items-center gap-2 font-semibold" href="/dashboard">
              <Tent className="h-5 w-5 text-primary" />
              <span>HomeBase</span>
            </a>
          </div>
          <div className="flex-1 overflow-auto py-4 px-4">
            <AppNav session={session} />
          </div>
        </div>
      </div>
      {/* Main Content */}
      <div className="flex flex-1 flex-col md:ml-64">
        <header className="sticky top-0 z-50 w-full border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
          <div className="container flex h-14 items-center justify-end px-6 sm:px-8">
            <div className="flex items-center">
              <UserAvatar user={session.user} />
            </div>
          </div>
        </header>
        <main className="flex-1 overflow-auto">
          <div className="container py-6 px-6 sm:px-8">
            {children}
          </div>
        </main>
      </div>
    </>
  );
} 