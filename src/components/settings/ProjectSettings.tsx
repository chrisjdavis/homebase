import React, { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import type { Project, User, ProjectMember } from '@/types';
import { toast } from 'sonner';

interface ExtendedProject extends Project {
  owner: User;
  members: (ProjectMember & { user: User })[];
}

interface ProjectSettingsProps {
  projectId: string;
  project: ExtendedProject;
}

export function ProjectSettings({ projectId, project }: ProjectSettingsProps) {
  const [name, setName] = useState(project.name);
  const [description, setDescription] = useState(project.description || '');
  const [status, setStatus] = useState(project.status);
  const [pulseEnabled, setPulseEnabled] = useState(
    typeof project.pulseEnabled === 'boolean' ? project.pulseEnabled : true
  );
  const [rollupTime, setRollupTime] = useState(project.rollupTime || '');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      // Convert local time to UTC string (HH:mm)
      let utcRollupTime = null;
      if (pulseEnabled && rollupTime) {
        const [hours, minutes] = rollupTime.split(":").map(Number);
        const now = new Date();
        now.setHours(hours, minutes, 0, 0);
        const utcHours = now.getUTCHours().toString().padStart(2, '0');
        const utcMinutes = now.getUTCMinutes().toString().padStart(2, '0');
        utcRollupTime = `${utcHours}:${utcMinutes}`;
      }
      const res = await fetch(`/api/projects/${projectId}/settings`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name,
          description,
          status,
          pulseEnabled,
          rollupTime: pulseEnabled ? utcRollupTime : null,
        }),
      });
      if (!res.ok) throw new Error('Failed to update project');
      toast.success('Project settings updated!');
    } catch (err) {
      toast.error('Failed to update project');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Card className="w-full">
      <CardHeader>
        <CardTitle>Project Settings</CardTitle>
        <CardDescription>
          Manage your project's basic information and configuration
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="space-y-2">
            <Label htmlFor="projectName">Project Name</Label>
            <Input
              id="projectName"
              placeholder="Enter project name"
              value={name}
              onChange={e => setName(e.target.value)}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="projectDescription">Project Description</Label>
            <Textarea
              id="projectDescription"
              placeholder="Enter project description"
              className="min-h-[100px]"
              value={description}
              onChange={e => setDescription(e.target.value)}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="projectStatus">Project Status</Label>
            <select
              id="projectStatus"
              className="w-full rounded-md border border-input bg-background px-3 py-2"
              value={status}
              onChange={e => setStatus(e.target.value)}
            >
              <option value="active">Active</option>
              <option value="archived">Archived</option>
              <option value="completed">Completed</option>
            </select>
          </div>

          <div className="space-y-2">
            <Label htmlFor="pulseEnabled">Project Pulse (Daily Rollup)</Label>
            <div className="flex items-center gap-4">
              <input
                id="pulseEnabled"
                type="checkbox"
                className="form-checkbox h-5 w-5 text-blue-600"
                checked={pulseEnabled}
                onChange={e => setPulseEnabled(e.target.checked)}
              />
              <span className="text-sm text-muted-foreground">Enable daily project pulse (rollup)</span>
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="rollupTime">Pulse Time</Label>
            <input
              id="rollupTime"
              type="time"
              className="w-full rounded-md border border-input bg-background px-3 py-2"
              value={rollupTime}
              onChange={e => setRollupTime(e.target.value)}
              disabled={!pulseEnabled}
            />
            <span className="text-xs text-muted-foreground">Time of day to generate the daily project pulse (24h format, e.g., 14:00)</span>
          </div>

          <Button className="w-full" type="submit" disabled={loading}>
            {loading ? 'Saving...' : 'Save Changes'}
          </Button>
        </form>
      </CardContent>
    </Card>
  );
} 