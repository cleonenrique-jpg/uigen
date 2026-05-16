"use client";

import { Loader2 } from "lucide-react";

interface ToolInvocationPart {
  toolCallId?: string;
  toolName: string;
  args?: Record<string, unknown>;
  state: string;
  result?: unknown;
}

interface ToolInvocationProps {
  tool: ToolInvocationPart;
}

function basename(path: string): string {
  const trimmed = path.replace(/\/+$/, "");
  const idx = trimmed.lastIndexOf("/");
  return idx === -1 ? trimmed : trimmed.slice(idx + 1);
}

export function formatToolInvocation(tool: ToolInvocationPart): string {
  const args = (tool.args ?? {}) as {
    command?: string;
    path?: string;
    new_path?: string;
  };
  const file = args.path ? basename(args.path) : undefined;

  if (tool.toolName === "str_replace_editor") {
    switch (args.command) {
      case "create":
        return file ? `Creating ${file}` : "Creating file";
      case "str_replace":
      case "insert":
        return file ? `Editing ${file}` : "Editing file";
      case "view":
        return file ? `Reading ${file}` : "Reading file";
      case "undo_edit":
        return file ? `Reverting ${file}` : "Reverting file";
      default:
        return file ? `Updating ${file}` : "Updating file";
    }
  }

  if (tool.toolName === "file_manager") {
    const target = args.new_path ? basename(args.new_path) : undefined;
    switch (args.command) {
      case "rename":
        if (file && target) return `Renaming ${file} to ${target}`;
        return "Renaming file";
      case "delete":
        return file ? `Deleting ${file}` : "Deleting file";
      default:
        return "Managing files";
    }
  }

  return tool.toolName;
}

export function ToolInvocation({ tool }: ToolInvocationProps) {
  const label = formatToolInvocation(tool);
  const isComplete = tool.state === "result" && tool.result;

  return (
    <div className="inline-flex items-center gap-2 mt-2 px-3 py-1.5 bg-neutral-50 rounded-lg text-xs border border-neutral-200">
      {isComplete ? (
        <div className="w-2 h-2 rounded-full bg-emerald-500" />
      ) : (
        <Loader2 className="w-3 h-3 animate-spin text-blue-600" />
      )}
      <span className="text-neutral-700">{label}</span>
    </div>
  );
}
