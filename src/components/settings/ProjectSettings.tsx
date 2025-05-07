import React from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import type { Project, User, ProjectMember } from '@/types';

interface ExtendedProject extends Project {
  owner: User;
  members: (ProjectMember & { user: User })[];
}

interface ProjectSettingsProps {
  projectId: string;
  project: ExtendedProject;
}

export function ProjectSettings({ projectId, project }: ProjectSettingsProps) {
  return (
    <Card className="w-full">
      <CardHeader>
        <CardTitle>Project Settings</CardTitle>
        <CardDescription>
          Manage your project's basic information and configuration
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        <div className="space-y-2">
          <Label htmlFor="projectName">Project Name</Label>
          <Input 
            id="projectName" 
            placeholder="Enter project name" 
            defaultValue={project.name}
          />
        </div>
        
        <div className="space-y-2">
          <Label htmlFor="projectDescription">Project Description</Label>
          <Textarea 
            id="projectDescription" 
            placeholder="Enter project description"
            className="min-h-[100px]"
            defaultValue={project.description || ''}
          />
        </div>

        <div className="space-y-2">
          <Label htmlFor="projectStatus">Project Status</Label>
          <select 
            id="projectStatus"
            className="w-full rounded-md border border-input bg-background px-3 py-2"
            defaultValue={project.status}
          >
            <option value="active">Active</option>
            <option value="archived">Archived</option>
            <option value="completed">Completed</option>
          </select>
        </div>

        <Button className="w-full">Save Changes</Button>
      </CardContent>
    </Card>
  );
} 