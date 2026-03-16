import { test, expect, afterEach, describe } from "vitest";
import { render, screen, cleanup } from "@testing-library/react";
import { getToolDescription, ToolCallStatus } from "../ToolCallStatus";

afterEach(() => {
  cleanup();
});

describe("getToolDescription", () => {
  test("str_replace_editor create returns creating/created with path", () => {
    const result = getToolDescription("str_replace_editor", {
      command: "create",
      path: "/App.jsx",
    });
    expect(result.inProgress).toBe("Creating /App.jsx");
    expect(result.completed).toBe("Created /App.jsx");
  });

  test("str_replace_editor str_replace returns editing/edited with path", () => {
    const result = getToolDescription("str_replace_editor", {
      command: "str_replace",
      path: "/components/Card.jsx",
    });
    expect(result.inProgress).toBe("Editing /components/Card.jsx");
    expect(result.completed).toBe("Edited /components/Card.jsx");
  });

  test("str_replace_editor insert returns editing/edited with path", () => {
    const result = getToolDescription("str_replace_editor", {
      command: "insert",
      path: "/utils/helpers.ts",
    });
    expect(result.inProgress).toBe("Editing /utils/helpers.ts");
    expect(result.completed).toBe("Edited /utils/helpers.ts");
  });

  test("str_replace_editor view returns viewing/viewed with path", () => {
    const result = getToolDescription("str_replace_editor", {
      command: "view",
      path: "/App.jsx",
    });
    expect(result.inProgress).toBe("Viewing /App.jsx");
    expect(result.completed).toBe("Viewed /App.jsx");
  });

  test("str_replace_editor undo_edit returns correct messages", () => {
    const result = getToolDescription("str_replace_editor", {
      command: "undo_edit",
      path: "/App.jsx",
    });
    expect(result.inProgress).toBe("Undoing edit on /App.jsx");
    expect(result.completed).toBe("Undid edit on /App.jsx");
  });

  test("file_manager rename includes both paths", () => {
    const result = getToolDescription("file_manager", {
      command: "rename",
      path: "/old.jsx",
      new_path: "/new.jsx",
    });
    expect(result.inProgress).toBe("Renaming /old.jsx → /new.jsx");
    expect(result.completed).toBe("Renamed /old.jsx → /new.jsx");
  });

  test("file_manager rename with missing new_path uses fallback", () => {
    const result = getToolDescription("file_manager", {
      command: "rename",
      path: "/old.jsx",
    });
    expect(result.completed).toBe("Renamed /old.jsx → new location");
  });

  test("file_manager delete returns deleting/deleted with path", () => {
    const result = getToolDescription("file_manager", {
      command: "delete",
      path: "/temp.jsx",
    });
    expect(result.inProgress).toBe("Deleting /temp.jsx");
    expect(result.completed).toBe("Deleted /temp.jsx");
  });

  test("unknown tool returns fallback with tool name", () => {
    const result = getToolDescription("some_unknown_tool", {});
    expect(result.inProgress).toBe("Running some_unknown_tool");
    expect(result.completed).toBe("Ran some_unknown_tool");
  });

  test("missing path uses 'file' fallback", () => {
    const result = getToolDescription("str_replace_editor", {
      command: "create",
    });
    expect(result.inProgress).toBe("Creating file");
    expect(result.completed).toBe("Created file");
  });

  test("args as JSON string are parsed correctly", () => {
    const result = getToolDescription(
      "str_replace_editor",
      JSON.stringify({ command: "create", path: "/App.jsx" })
    );
    expect(result.completed).toBe("Created /App.jsx");
  });

  test("null args are handled gracefully", () => {
    const result = getToolDescription("str_replace_editor", null);
    expect(result.inProgress).toBe("Working on file");
    expect(result.completed).toBe("Worked on file");
  });

  test("undefined args are handled gracefully", () => {
    const result = getToolDescription("str_replace_editor", undefined);
    expect(result.inProgress).toBe("Working on file");
    expect(result.completed).toBe("Worked on file");
  });
});

describe("ToolCallStatus component", () => {
  test("completed create shows green dot and 'Created' label", () => {
    const { container } = render(
      <ToolCallStatus
        toolInvocation={{
          toolCallId: "1",
          toolName: "str_replace_editor",
          args: { command: "create", path: "/App.jsx" },
          state: "result",
          result: "File created: /App.jsx",
        }}
      />
    );

    expect(screen.getByText("Created /App.jsx")).toBeDefined();
    expect(container.querySelector(".bg-emerald-500")).not.toBeNull();
  });

  test("in-progress create shows spinner and 'Creating' label", () => {
    const { container } = render(
      <ToolCallStatus
        toolInvocation={{
          toolCallId: "1",
          toolName: "str_replace_editor",
          args: { command: "create", path: "/App.jsx" },
          state: "call",
        }}
      />
    );

    expect(screen.getByText("Creating /App.jsx")).toBeDefined();
    expect(container.querySelector(".animate-spin")).not.toBeNull();
  });

  test("completed rename shows green dot and renamed label", () => {
    const { container } = render(
      <ToolCallStatus
        toolInvocation={{
          toolCallId: "2",
          toolName: "file_manager",
          args: { command: "rename", path: "/old.jsx", new_path: "/new.jsx" },
          state: "result",
          result: "Success",
        }}
      />
    );

    expect(screen.getByText("Renamed /old.jsx → /new.jsx")).toBeDefined();
    expect(container.querySelector(".bg-emerald-500")).not.toBeNull();
  });

  test("partial-call state shows spinner", () => {
    const { container } = render(
      <ToolCallStatus
        toolInvocation={{
          toolCallId: "3",
          toolName: "str_replace_editor",
          args: { command: "str_replace", path: "/App.jsx" },
          state: "partial-call",
        }}
      />
    );

    expect(screen.getByText("Editing /App.jsx")).toBeDefined();
    expect(container.querySelector(".animate-spin")).not.toBeNull();
  });
});
