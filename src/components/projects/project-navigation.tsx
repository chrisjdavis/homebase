"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";
import { LayoutDashboard, ListTodo, Kanban, FileText, Calendar, MessageSquare, Settings, Users, GitBranch } from "lucide-react";

interface NavItem {
  label: string;
  href: string;
  icon: React.ComponentType<{ className?: string }>;
}

interface ProjectNavigationProps {
  projectId: string;
  activeTab?: string;
  rollupTime?: string | null;
  lastLogin?: Date | string | null;
}

export function ProjectNavigation({ projectId, activeTab, rollupTime, lastLogin }: ProjectNavigationProps) {
  const pathname = usePathname();
  const [hasGitHub, setHasGitHub] = useState(false);

  useEffect(() => {
    async function checkGitHubConnection() {
      try {
        const response = await fetch(`/api/projects/${projectId}/github`);
        if (response.ok) {
          setHasGitHub(true);
        } else {
          setHasGitHub(false);
        }
      } catch (error) {
        setHasGitHub(false);
      }
    }

    checkGitHubConnection();
  }, [projectId]);

  const baseNavItems: NavItem[] = [
    {
      label: "Overview",
      href: `/projects/${projectId}`,
      icon: LayoutDashboard,
    },
    {
      label: "Team",
      href: `/projects/${projectId}/team`,
      icon: Users,
    },
    {
      label: "List",
      href: `/projects/${projectId}/list`,
      icon: ListTodo,
    },
    {
      label: "Board",
      href: `/projects/${projectId}/board`,
      icon: Kanban,
    },
  ];

  const navItems = [
    {
      label: "Overview",
      href: `/projects/${projectId}`,
      icon: LayoutDashboard,
    },
    {
      label: "Project Pulse",
      href: `/projects/${projectId}/rollups`,
      icon: FileText,
    },
    {
      label: "List",
      href: `/projects/${projectId}/list`,
      icon: ListTodo,
    },
    {
      label: "Board",
      href: `/projects/${projectId}/board`,
      icon: Kanban,
    },
    {
      label: "Documents",
      href: `/projects/${projectId}/documents`,
      icon: FileText,
    },
    ...(hasGitHub
      ? [
          {
            label: "Commits",
            href: `/projects/${projectId}/commits`,
            icon: GitBranch,
          },
        ]
      : []),
    {
      label: "Team",
      href: `/projects/${projectId}/team`,
      icon: Users,
    },
    {
      label: "Settings",
      href: `/projects/${projectId}/settings`,
      icon: Settings,
    },
  ];

  return (
    <nav className="flex items-center space-x-4 border-b">
      {navItems.map((item) => {
        const isActive = activeTab
          ? item.label.toLowerCase() === activeTab.toLowerCase()
          : pathname === item.href;
        const isPulse = item.label === "Project Pulse";
        let showPulseIndicator = false;
        if (isPulse && rollupTime && lastLogin) {
          const rollupDate = new Date(rollupTime);
          const lastLoginDate = new Date(lastLogin);
          showPulseIndicator = rollupDate > lastLoginDate;
        }
        return (
          <Link
            key={item.href}
            href={item.href}
            className={cn(
              "flex items-center gap-2 px-4 py-3 text-sm font-medium transition-colors hover:text-primary",
              isActive
                ? "border-b-2 border-primary text-primary"
                : "text-muted-foreground"
            )}
          >
            <span className="relative flex items-center">
              <item.icon className="h-4 w-4 mr-2" />
              {item.label}
              {showPulseIndicator && (
                <span className="absolute -top-1 -right-3 w-2 h-2 bg-green-500 rounded-full" />
              )}
            </span>
          </Link>
        );
      })}
    </nav>
  );
} 