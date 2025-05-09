import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Task } from "@/types";

interface OverdueTasksCardProps {
  overdueTasks: Task[];
}

/**
 * Displays the number of overdue tasks and lists up to 3 of them.
 * @param overdueTasks Array of overdue tasks
 */
export const OverdueTasksCard = ({ overdueTasks }: OverdueTasksCardProps) => {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Overdue Tasks</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="mb-2 text-base font-semibold">
          {overdueTasks.length} overdue task{overdueTasks.length !== 1 ? 's' : ''}
        </div>
        {overdueTasks.length > 0 && (
          <ul className="text-sm list-disc pl-4">
            {overdueTasks.slice(0, 3).map(task => (
              <li key={task.id}>
                {task.title} {task.assignee ? <span className="text-muted-foreground">({task.assignee.name})</span> : null}
              </li>
            ))}
            {overdueTasks.length > 3 && <li>and more...</li>}
          </ul>
        )}
        {overdueTasks.length === 0 && <div className="text-muted-foreground">No overdue tasks!</div>}
      </CardContent>
    </Card>
  );
}; 