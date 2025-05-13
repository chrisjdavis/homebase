"use client";
import React, { useState, useEffect } from "react";
import { DataTable } from "@/components/ui/data-table";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ColumnDef } from "@tanstack/react-table";
import { format } from "date-fns";
import { Input } from "@/components/ui/input";

interface User {
  id: string;
  name: string | null;
  email: string;
  role: string;
  createdAt: string;
}

export default function AdminUsersPage() {
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [refresh, setRefresh] = useState(0);
  const [showModal, setShowModal] = useState(false);
  const [modalLoading, setModalLoading] = useState(false);
  const [modalError, setModalError] = useState<string | null>(null);
  const [form, setForm] = useState({ name: "", email: "" });

  useEffect(() => {
    setLoading(true);
    fetch("/api/admin/users")
      .then((res) => res.json())
      .then((data) => {
        setUsers(data);
        setLoading(false);
      })
      .catch(() => {
        setError("Failed to load users");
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

  const handleCreateUser = async (e: React.FormEvent) => {
    e.preventDefault();
    setModalLoading(true);
    setModalError(null);
    try {
      const res = await fetch("/api/admin/users", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      if (!res.ok) {
        const data = await res.json();
        setModalError(data.error || "Failed to create user");
      } else {
        setShowModal(false);
        setRefresh((r) => r + 1);
      }
    } catch {
      setModalError("Failed to create user");
    } finally {
      setModalLoading(false);
    }
  };

  const columns: ColumnDef<User>[] = [
    {
      accessorKey: "name",
      header: "Name",
      cell: ({ row }) => row.original.name || "-",
    },
    {
      accessorKey: "email",
      header: "Email",
    },
    {
      accessorKey: "role",
      header: "Role",
      cell: ({ row }) => (
        <Badge variant="outline" className="capitalize">
          {row.original.role.toLowerCase()}
        </Badge>
      ),
    },
    {
      accessorKey: "createdAt",
      header: "Created",
      cell: ({ row }) => (
        <span>{format(new Date(row.original.createdAt), "MMM d, yyyy")}</span>
      ),
    },
    {
      id: "actions",
      header: "Actions",
      cell: ({ row }) => (
        <div className="flex gap-2">
          <Button size="sm" variant="outline" onClick={() => alert("Edit coming soon")}>Edit</Button>
          <Button size="sm" variant="destructive" onClick={() => alert("Delete coming soon")}>Delete</Button>
        </div>
      ),
    },
  ];

  return (
    <div className="container py-6 space-y-6">
      <h1 className="text-2xl font-bold mb-4">Users</h1>
      <Button className="mb-4" onClick={handleOpenModal}>Create User</Button>
      {error && <div className="text-red-500 mb-4">{error}</div>}
      <DataTable
        columns={columns}
        data={users}
        isLoading={loading}
        emptyMessage="No users found."
        searchPlaceholder="Search users..."
        searchColumn="email"
      />
      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40">
          <div className="bg-white rounded-lg shadow-lg p-6 w-full max-w-md">
            <h2 className="text-xl font-semibold mb-4">Create User</h2>
            <form onSubmit={handleCreateUser} className="space-y-4">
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
              <div className="flex justify-end gap-2">
                <Button type="button" variant="outline" onClick={handleCloseModal} disabled={modalLoading}>Cancel</Button>
                <Button type="submit" disabled={modalLoading}>
                  {modalLoading ? "Creating..." : "Create"}
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
} 