"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";

const adminNavItems = [
  { title: "Dashboard", href: "/admin" },
  { title: "Users", href: "/admin/users" },
  { title: "Invitations", href: "/admin/invitations" },
  { title: "Settings", href: "/admin/settings" },
  { title: "Audit Logs", href: "/admin/audit" },
];

export default function AdminNav() {
  const pathname = usePathname();
  return (
    <nav className="grid items-start gap-2 p-4">
      {adminNavItems.map((item) => (
        <Link
          key={item.href}
          href={item.href}
          className={`group flex items-center rounded-md px-3 py-2 text-sm font-medium hover:bg-accent hover:text-accent-foreground ${pathname === item.href ? "bg-accent" : ""}`}
        >
          <span>{item.title}</span>
        </Link>
      ))}
    </nav>
  );
} 