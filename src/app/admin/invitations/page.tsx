"use client";
import React, { useState, useEffect } from "react";
import { DataTable } from "@/components/ui/data-table";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ColumnDef } from "@tanstack/react-table";
import { format } from "date-fns";
import {
  Dialog,
  DialogTrigger,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";

interface Invitation {
  id: string;
  email: string;
  name?: string | null;
  status: string;
  token: string;
  expiresAt: string;
  createdAt: string;
  inviter: { id: string; name: string | null; email: string };
}

export default function AdminInvitationsPage() {
  const [invitations, setInvitations] = useState<Invitation[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [refresh, setRefresh] = useState(0);
  const [showModal, setShowModal] = useState(false);
  const [modalLoading, setModalLoading] = useState(false);
  const [modalError, setModalError] = useState<string | null>(null);
  const [form, setForm] = useState({ name: "", email: "" });

  useEffect(() => {
    setLoading(true);
    fetch("/api/invitations/app")
      .then((res) => res.json())
      .then((data) => {
        setInvitations(data);
        setLoading(false);
      })
      .catch(() => {
        setError("Failed to load invitations");
        setLoading(false);
      });
  }, [refresh]);

  const handleOpenModal = () => {
    setForm({ name: "", email: "" });
    setModalError(null);
    setShowModal(true);
  };

  const handleCloseModal = () => {
    setShowModal(false);
    setModalError(null);
  };

  const handleFormChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleInvite = async (e: React.FormEvent) => {
    e.preventDefault();
    setModalLoading(true);
    setModalError(null);
    try {
      const res = await fetch("/api/invitations/app", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      if (!res.ok) {
        const data = await res.json();
        setModalError(data.error || "Failed to send invitation");
      } else {
        setShowModal(false);
        setRefresh((r) => r + 1);
      }
    } catch {
      setModalError("Failed to send invitation");
    } finally {
      setModalLoading(false);
    }
  };

  const columns: ColumnDef<Invitation>[] = [
    {
      accessorKey: "email",
      header: "Email",
    },
    {
      accessorKey: "name",
      header: "Name",
      cell: ({ row }) => row.original.name || "-",
    },
    {
      accessorKey: "inviter",
      header: "Inviter",
      cell: ({ row }) => {
        const inviter = row.original.inviter;
        return <span>{inviter?.name || inviter?.email}</span>;
      },
    },
    {
      accessorKey: "status",
      header: "Status",
      cell: ({ row }) => {
        const status = row.original.status;
        return (
          <Badge variant="outline" className="capitalize">
            {status.toLowerCase()}
          </Badge>
        );
      },
    },
    {
      accessorKey: "createdAt",
      header: "Created",
      cell: ({ row }) => {
        return <span>{format(new Date(row.original.createdAt), "MMM d, yyyy")}</span>;
      },
    },
    {
      id: "actions",
      header: "Actions",
      cell: ({ row }) => {
        // Placeholder for resend functionality
        return (
          <Button
            variant="ghost"
            size="sm"
            disabled={row.original.status !== "PENDING"}
            onClick={() => alert("Resend coming soon")}
          >
            Resend
          </Button>
        );
      },
    },
  ];

  return (
    <div className="container py-6 space-y-6">
      <h1 className="text-2xl font-bold mb-4">App Invitations</h1>
      <Dialog>
        <DialogTrigger asChild>
          <Button className="mb-4">Invite User</Button>
        </DialogTrigger>
        <DialogContent className="sm:max-w-[425px] bg-popover border border-border">
          <DialogHeader>
            <DialogTitle>Invite User</DialogTitle>
          </DialogHeader>
          <form onSubmit={handleInvite} className="space-y-4">
            <div>
              <label className="block text-sm font-medium mb-1">Name</label>
              <Input
                type="text"
                name="name"
                placeholder="Full name"
                value={form.name}
                onChange={handleFormChange}
                required
                disabled={modalLoading}
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">Email</label>
              <Input
                type="email"
                name="email"
                placeholder="Email address"
                value={form.email}
                onChange={handleFormChange}
                required
                disabled={modalLoading}
              />
            </div>
            {modalError && <div className="text-red-500 text-sm">{modalError}</div>}
            <DialogFooter>
              <Button type="submit" disabled={modalLoading}>
                {modalLoading ? "Inviting..." : "Invite"}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
      {error && <div className="text-red-500 mb-4">{error}</div>}
      <DataTable
        columns={columns}
        data={invitations}
        isLoading={loading}
        emptyMessage="No invitations found."
        searchPlaceholder="Search invitations..."
        searchColumn="email"
      />
    </div>
  );
} 