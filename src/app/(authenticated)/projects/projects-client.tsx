"use client"

import { useState } from "react"
import { Input } from "@/components/ui/input"
import { CreateProjectDialog } from "@/components/projects/create-project-dialog"
import { Search, FolderIcon, Eye } from "lucide-react"
import { DataTable } from "@/components/ui/data-table"
import { ColumnDef } from "@tanstack/react-table"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import Image from "next/image"
import { cn } from "@/lib/utils"
import { useProjects } from "@/hooks/useProjects"
import { useRouter } from "next/navigation"

interface Project {
  id: string
  name: string
  description: string | null
  status: "active" | "completed" | "archived"
  avatarUrl: string | null
  createdAt: string
  updatedAt: string
}

export function ProjectsClient() {
  const [searchQuery, setSearchQuery] = useState("")
  const router = useRouter()
  const { data: projects = [], isLoading } = useProjects()

  const columns: ColumnDef<Project>[] = [
    {
      accessorKey: "name",
      header: "Name",
      cell: ({ row }) => {
        const avatarUrl = row.original.avatarUrl
        return (
          <div className="flex items-center gap-3">
            <div className="relative flex h-10 w-10 shrink-0 items-center justify-center overflow-hidden rounded-lg bg-muted">
              {avatarUrl ? (
                <Image
                  src={avatarUrl}
                  alt={`${row.getValue("name")} avatar`}
                  className="object-cover"
                  fill
                />
              ) : (
                <FolderIcon className="h-5 w-5 text-muted-foreground" />
              )}
            </div>
            <span className="font-medium">{row.getValue("name")}</span>
          </div>
        )
      },
    },
    {
      accessorKey: "description",
      header: "Description",
      cell: ({ row }) => row.getValue("description") || "No description",
    },
    {
      accessorKey: "status",
      header: "Status",
      cell: ({ row }) => {
        const status = row.getValue("status") as string
        return (
          <Badge
            variant={
              status === "active"
                ? "default"
                : status === "completed"
                ? "success"
                : "secondary"
            }
          >
            {status.charAt(0).toUpperCase() + status.slice(1)}
          </Badge>
        )
      },
    },
    {
      accessorKey: "updatedAt",
      header: "Last Updated",
      cell: ({ row }) => {
        const date = new Date(row.getValue("updatedAt"))
        return <span>{date.toLocaleDateString()}</span>
      },
    },
    {
      id: "actions",
      cell: ({ row }) => {
        return (
          <Button
            variant="ghost"
            size="sm"
            onClick={() => router.push(`/projects/${row.original.id}`)}
          >
            <Eye className="h-4 w-4" />
            <span className="sr-only">View project</span>
          </Button>
        )
      },
    },
  ]

  // Filter projects based on search query
  const filteredProjects = projects.filter((project: Project) =>
    project.name.toLowerCase().includes(searchQuery.toLowerCase())
  )

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Projects</h1>
          <p className="text-muted-foreground">View and manage your projects</p>
        </div>
        <CreateProjectDialog />
      </div>

      <div className="flex items-center gap-2">
        <div className="relative flex-1">
          <Search className="absolute left-2 top-2.5 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Search projects..."
            className="pl-8"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>
      </div>

      <DataTable
        columns={columns}
        data={filteredProjects}
        isLoading={isLoading}
      />
    </div>
  )
} 