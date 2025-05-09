import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

interface StatusBadgeCardProps {
  overdueTasks: number;
}

/**
 * Displays the overall project status as a badge.
 * @param overdueTasks Number of overdue tasks
 */
export const StatusBadgeCard = ({ overdueTasks }: StatusBadgeCardProps) => {
  // Placeholder logic for status
  let status = "On Track";
  let variant: "success" | "destructive" = "success";
  let description = "Project is progressing as planned.";
  if (overdueTasks > 0) {
    status = "At Risk";
    variant = "destructive";
    description = "There are overdue tasks that need attention.";
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Project Status</CardTitle>
      </CardHeader>
      <CardContent>
        <Badge variant={variant} className="mb-2 text-base">{status}</Badge>
        <div className="text-sm text-muted-foreground">{description}</div>
      </CardContent>
    </Card>
  );
}; 