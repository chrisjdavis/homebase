import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { User } from 'lucide-react';
import ReactMarkdown from "react-markdown";
import Link from 'next/link';
import { prisma } from '@/lib/prisma';
import React from 'react';

/**
 * Page to display details for a single daily rollup.
 * @param params.projectId - The project ID from the route
 * @param params.rollupId - The rollup ID from the route
 */
interface PageProps {
  params?: Promise<{ projectId: string; rollupId: string }>;
}

export default async function RollupDetailPage({ params }: PageProps) {
  const { projectId, rollupId } = params ? await params : { projectId: '', rollupId: '' };
  const rollup = await prisma.dailyRollup.findUnique({
    where: { id: rollupId },
    include: { creator: true },
  });

  if (!rollup) {
    return <div className="p-6">Rollup not found.</div>;
  }

  const project = await prisma.project.findUnique({
    where: { id: rollup.projectId },
    include: { tasks: true },
  });

  // Calculate completion percentage
  let completionPercent = 0;
  if (project && project.tasks.length > 0) {
    const doneCount = project.tasks.filter((t: { status: string }) => t.status === 'DONE').length;
    completionPercent = Math.round((doneCount / project.tasks.length) * 100);
  }

  // Parse commit count from summary (matches the markdown format)
  let commitCount = 0;
  const commitHeaderMatch = rollup.summary?.match(/## Commits \((\d+)\)/);
  if (commitHeaderMatch) {
    commitCount = parseInt(commitHeaderMatch[1], 10);
  }

  // Parse the markdown summary into sections for custom rendering
  // We'll use regex to split the summary into sections
  const summary = rollup.summary || '';
  const completedTasksMatch = summary.match(/## Completed Tasks \(\d+\)\n([\s\S]*?)\n## Commits/);
  const commitsMatch = summary.match(/## Commits \(\d+\)\n([\s\S]*?)\n## Comments/);
  const commentsMatch = summary.match(/## Comments \(\d+\)\n([\s\S]*)/);

  const completedTasks = completedTasksMatch ? completedTasksMatch[1].trim().split('\n').filter(Boolean) : [];
  const commits = commitsMatch ? commitsMatch[1].trim().split('\n').filter(Boolean) : [];
  const comments = commentsMatch ? commentsMatch[1].trim().split('\n').filter(Boolean) : [];

  return (
    <div className="max-w-2xl mx-auto p-6">
      <Link href={`/projects/${projectId}/rollups`} className="text-blue-600 hover:underline mb-4 inline-block">&larr; Back to Project Pulse</Link>
      <Card>
        <CardHeader>
          <CardTitle>Project Pulse for {new Date(rollup.generatedAt).toLocaleDateString()}</CardTitle>
          <div className="text-sm text-muted-foreground mt-1">
            Created by: {rollup.creator?.name || 'System'}
          </div>
          {/* Metrics Grid */}
          <div className="grid grid-cols-2 gap-4 mt-4">
            <div className="flex flex-col items-start">
              <span className="text-xs text-muted-foreground">Project Complete</span>
              <span className="text-lg font-semibold">{completionPercent}%</span>
            </div>
            <div className="flex flex-col items-start">
              <span className="text-xs text-muted-foreground">Total Commits for that day</span>
              <span className="text-lg font-semibold">{commitCount}</span>
            </div>
          </div>
        </CardHeader>
        <CardContent className="space-y-8">
          <section>
            <h2 className="text-lg font-semibold mb-2">Completed Tasks</h2>
            {completedTasks.length ? (
              <ul className="space-y-2">
                {completedTasks.map((task: string, i: number) => (
                  <li key={i} className="flex items-center gap-2 bg-muted/40 rounded px-3 py-2">
                    <span className="text-green-600">✔</span>
                    <span>{task.replace(/^- /, "")}</span>
                  </li>
                ))}
              </ul>
            ) : (
              <div className="text-muted-foreground">No tasks completed today.</div>
            )}
          </section>
          <section>
            <h2 className="text-lg font-semibold mb-2">Commits</h2>
            {commits.length ? (
              <ul className="space-y-2">
                {commits.map((commit: string, i: number) => {
                  // Try to extract [view](url) and author
                  const match = commit.match(/\[view\]\((.*?)\)/);
                  const url = match ? match[1] : null;
                  const authorMatch = commit.match(/\((.*?)\)/);
                  const author = authorMatch ? authorMatch[1] : null;
                  const message = commit.replace(/- /, '').replace(/\s*\(.*?\)\s*\[view\]\(.*?\)/, '').replace(/\s*\(.*?\)$/, '');
                  return (
                    <li key={i} className="flex items-center gap-3 bg-muted/40 rounded px-3 py-2">
                      <Avatar className="w-7 h-7">
                        <AvatarFallback><User className="w-4 h-4" /></AvatarFallback>
                      </Avatar>
                      <div className="flex-1 min-w-0">
                        <div className="font-medium text-sm break-words">{message}</div>
                        <div className="text-xs text-muted-foreground">
                          {author && <span>{author}</span>}
                        </div>
                      </div>
                      {url && (
                        <a href={url} target="_blank" rel="noopener noreferrer" className="text-xs font-medium text-blue-500 underline opacity-80 hover:opacity-100 ml-2 whitespace-nowrap">View</a>
                      )}
                    </li>
                  );
                })}
              </ul>
            ) : (
              <div className="text-muted-foreground">No commits today.</div>
            )}
          </section>
          <section>
            <h2 className="text-lg font-semibold mb-2">Comments</h2>
            {comments.length ? (
              <ul className="space-y-2">
                {comments.map((comment: string, i: number) => {
                  // Try to extract author
                  const match = comment.match(/\(by (.*)\)$/);
                  const author = match ? match[1] : null;
                  const content = comment.replace(/- /, '').replace(/\(by .+\)$/, '').trim();
                  return (
                    <li key={i} className="flex items-center gap-3 bg-muted/40 rounded px-3 py-2">
                      <Avatar className="w-7 h-7">
                        <AvatarFallback><User className="w-4 h-4" /></AvatarFallback>
                      </Avatar>
                      <div className="flex-1 min-w-0">
                        <div className="text-sm break-words">{content}</div>
                        <div className="text-xs text-muted-foreground">
                          {author && <span>{author}</span>}
                        </div>
                      </div>
                    </li>
                  );
                })}
              </ul>
            ) : (
              <div className="text-muted-foreground">No comments today.</div>
            )}
          </section>
        </CardContent>
      </Card>
    </div>
  );
} 