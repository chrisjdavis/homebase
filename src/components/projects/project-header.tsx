import { Share, Settings2, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { ProjectWithOwner } from "@/types";

interface ProjectHeaderProps {
  project?: ProjectWithOwner;
  title?: string;
  description?: string;
}

export function ProjectHeader({ project, title, description }: ProjectHeaderProps) {
  const headerTitle = title || project?.name || "";
  const headerDescription = description || project?.description || "";

  return (
    <div className="flex items-center justify-between border-b pb-4">
      <div className="flex flex-col gap-1">
        <div className="flex items-center gap-4">
          <h1 className="text-2xl font-semibold flex items-center gap-2">
            {headerTitle}
            {project?.status === "public" && (
              <span className="text-muted-foreground">
                <Share className="h-4 w-4" />
              </span>
            )}
          </h1>
        </div>
        {headerDescription && (
          <p className="text-sm text-muted-foreground max-w-2xl">
            {headerDescription}
          </p>
        )}
      </div>

      {project && (
        <div className="flex items-center gap-4">
          {/* Project Owner */}
          <div className="flex items-center gap-2">
            <Avatar className="h-8 w-8">
              <AvatarImage src={project.owner.image || undefined} alt={project.owner.name || ""} />
              <AvatarFallback>
                {project.owner.name?.split(" ").map((n: string) => n[0]).join("")}
              </AvatarFallback>
            </Avatar>
            <span className="text-sm text-muted-foreground">Owner</span>
          </div>

          {/* Action Buttons */}
          <div className="flex items-center gap-2">
            <Button variant="outline" size="sm">
              <Share className="h-4 w-4 mr-2" />
              Share
            </Button>
            <Button variant="outline" size="sm">
              <Settings2 className="h-4 w-4 mr-2" />
              Customize
            </Button>
            <Button variant="outline" size="sm">
              <Sparkles className="h-4 w-4 mr-2" />
              Ask AI
            </Button>
          </div>
        </div>
      )}
    </div>
  );
} 