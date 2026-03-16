import { Loader2 } from "lucide-react";

interface ToolDescription {
  inProgress: string;
  completed: string;
}

function parseArgs(args: unknown): Record<string, any> {
  if (!args) return {};
  if (typeof args === "string") {
    try {
      return JSON.parse(args);
    } catch {
      return {};
    }
  }
  if (typeof args === "object") return args as Record<string, any>;
  return {};
}

export function getToolDescription(
  toolName: string,
  args: unknown
): ToolDescription {
  const parsed = parseArgs(args);
  const path = parsed.path || "file";

  if (toolName === "str_replace_editor") {
    switch (parsed.command) {
      case "create":
        return { inProgress: `Creating ${path}`, completed: `Created ${path}` };
      case "str_replace":
        return { inProgress: `Editing ${path}`, completed: `Edited ${path}` };
      case "insert":
        return { inProgress: `Editing ${path}`, completed: `Edited ${path}` };
      case "view":
        return { inProgress: `Viewing ${path}`, completed: `Viewed ${path}` };
      case "undo_edit":
        return {
          inProgress: `Undoing edit on ${path}`,
          completed: `Undid edit on ${path}`,
        };
      default:
        return {
          inProgress: `Working on ${path}`,
          completed: `Worked on ${path}`,
        };
    }
  }

  if (toolName === "file_manager") {
    switch (parsed.command) {
      case "rename": {
        const newPath = parsed.new_path || "new location";
        return {
          inProgress: `Renaming ${path} → ${newPath}`,
          completed: `Renamed ${path} → ${newPath}`,
        };
      }
      case "delete":
        return {
          inProgress: `Deleting ${path}`,
          completed: `Deleted ${path}`,
        };
      default:
        return {
          inProgress: `Managing ${path}`,
          completed: `Managed ${path}`,
        };
    }
  }

  return {
    inProgress: `Running ${toolName}`,
    completed: `Ran ${toolName}`,
  };
}

interface ToolCallStatusProps {
  toolInvocation: {
    toolCallId: string;
    toolName: string;
    args: unknown;
    state: string;
    result?: unknown;
  };
}

export function ToolCallStatus({ toolInvocation }: ToolCallStatusProps) {
  const { inProgress, completed } = getToolDescription(
    toolInvocation.toolName,
    toolInvocation.args
  );
  const isCompleted =
    toolInvocation.state === "result" && toolInvocation.result;
  const label = isCompleted ? completed : inProgress;

  return (
    <div className="inline-flex items-center gap-2 mt-2 px-3 py-1.5 bg-neutral-50 rounded-lg text-xs font-mono border border-neutral-200">
      {isCompleted ? (
        <div className="w-2 h-2 rounded-full bg-emerald-500"></div>
      ) : (
        <Loader2 className="w-3 h-3 animate-spin text-blue-600" />
      )}
      <span className="text-neutral-700">{label}</span>
    </div>
  );
}
