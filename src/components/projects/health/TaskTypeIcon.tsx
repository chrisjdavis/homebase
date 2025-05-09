import { Bug, Sparkles, Wrench, ListTodo, BookOpen } from "lucide-react";
import { FC } from "react";

export type TaskType = "BUG" | "FEATURE" | "IMPROVEMENT" | "TASK" | "STORY";

interface TaskTypeIconProps {
  type: TaskType;
  showTooltip?: boolean;
}

const typeIconMap: Record<TaskType, { icon: FC<{ className?: string }>; label: string }> = {
  BUG: { icon: Bug, label: "Bug" },
  FEATURE: { icon: Sparkles, label: "Feature" },
  IMPROVEMENT: { icon: Wrench, label: "Improvement" },
  TASK: { icon: ListTodo, label: "Task" },
  STORY: { icon: BookOpen, label: "Story" },
};

/**
 * Renders an icon for the given task type, with an optional tooltip on hover.
 */
export const TaskTypeIcon = ({ type, showTooltip = true }: TaskTypeIconProps) => {
  const { icon: Icon, label } = typeIconMap[type] || typeIconMap.TASK;
  return (
    <span className="group relative inline-flex items-center">
      <span className="bg-white rounded-sm p-1 shadow border border-gray-200">
        <Icon className="h-4 w-4 text-black" />
      </span>
      {showTooltip && (
        <span className="absolute left-1/2 -translate-x-1/2 mt-2 z-10 hidden group-hover:block bg-black text-white text-xs rounded px-2 py-1 whitespace-nowrap shadow-lg">
          {label}
        </span>
      )}
    </span>
  );
}; 