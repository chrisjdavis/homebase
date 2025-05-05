"use client";

import { ColumnDef } from "@tanstack/react-table";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { DataTable } from "@/components/ui/data-table";
import { Trash2 } from "lucide-react";

interface TeamMember {
  id: string;
  name: string | null;
  email: string;
  image: string | null;
  role: "MEMBER" | "ADMIN" | "OWNER";
  isOwner: boolean;
}

interface TeamMembersTableProps {
  members: TeamMember[];
  onUpdateRole: (memberId: string, role: "MEMBER" | "ADMIN") => void;
  onRemoveMember: (memberId: string) => void;
}

export function TeamMembersTable({ 
  members, 
  onUpdateRole, 
  onRemoveMember 
}: TeamMembersTableProps) {
  const columns: ColumnDef<TeamMember>[] = [
    {
      id: "avatar",
      cell: ({ row }) => {
        const member = row.original;
        const initials = member.name
          ?.split(" ")
          .map((n) => n[0])
          .join("")
          .toUpperCase() || member.email[0].toUpperCase();

        return (
          <Avatar className="h-8 w-8">
            {member.image && (
              <AvatarImage 
                src={member.image.startsWith('http') ? member.image : `/avatars/${member.image}`}
                alt={member.name || member.email}
                className="object-cover"
              />
            )}
            <AvatarFallback>{initials}</AvatarFallback>
          </Avatar>
        );
      },
    },
    {
      accessorKey: "name",
      header: "Name",
      cell: ({ row }) => {
        const member = row.original;
        return member.name || member.email;
      },
    },
    {
      accessorKey: "email",
      header: "Email",
    },
    {
      accessorKey: "role",
      header: "Role",
      cell: ({ row }) => {
        const member = row.original;
        return (
          <Select
            value={member.role}
            onValueChange={(value) => onUpdateRole(member.id, value as "MEMBER" | "ADMIN")}
          >
            <SelectTrigger className="w-[120px]">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="MEMBER">Member</SelectItem>
              <SelectItem value="ADMIN">Admin</SelectItem>
            </SelectContent>
          </Select>
        );
      },
    },
    {
      id: "actions",
      header: "Actions",
      cell: ({ row }) => {
        const member = row.original;
        return (
          <div className="flex items-center gap-2">
            {!member.isOwner && (
              <Button
                variant="destructive"
                size="sm"
                onClick={() => onRemoveMember(member.id)}
                className="h-8"
              >
                <Trash2 className="h-4 w-4 mr-1" />
                Remove
              </Button>
            )}
          </div>
        );
      },
    },
  ];

  return (
    <DataTable
      columns={columns}
      data={members}
      emptyMessage="No team members yet"
      searchPlaceholder="Search members..."
      searchColumn="name"
    />
  );
} 