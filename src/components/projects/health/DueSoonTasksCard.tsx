import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Task } from "@/types";

interface DueSoonTasksCardProps {
  dueSoonTasks: Task[];
}

/**
 * Displays tasks due in the next 48 hours.
 * @param dueSoonTasks Array of tasks due soon
 */
export const DueSoonTasksCard = ({ dueSoonTasks }: DueSoonTasksCardProps) => {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Tasks Due in 48 Hours</CardTitle>
      </CardHeader>
      <CardContent>
        {dueSoonTasks.length > 0 ? (
          <ul className="text-sm list-disc pl-4">
            {dueSoonTasks.map(task => (
              <li key={task.id}>
                {task.title} {task.assignee ? <span className="text-muted-foreground">({task.assignee.name})</span> : null} <span className="text-muted-foreground">({task.dueDate ? new Date(task.dueDate).toLocaleString() : "No due date"})</span>
              </li>
            ))}
          </ul>
        ) : (
          <div className="text-muted-foreground">No tasks due in the next 48 hours!</div>
        )}
      </CardContent>
    </Card>
  );
}; 