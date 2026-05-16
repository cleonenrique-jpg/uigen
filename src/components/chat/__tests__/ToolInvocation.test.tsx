import { test, expect, afterEach } from "vitest";
import { render, screen, cleanup } from "@testing-library/react";
import { ToolInvocation, formatToolInvocation } from "../ToolInvocation";

afterEach(() => {
  cleanup();
});

test("formatToolInvocation labels str_replace_editor create as 'Creating <file>'", () => {
  expect(
    formatToolInvocation({
      toolName: "str_replace_editor",
      args: { command: "create", path: "/App.jsx" },
      state: "call",
    })
  ).toBe("Creating App.jsx");
});

test("formatToolInvocation labels str_replace_editor str_replace as 'Editing <file>'", () => {
  expect(
    formatToolInvocation({
      toolName: "str_replace_editor",
      args: { command: "str_replace", path: "/components/Card.jsx" },
      state: "call",
    })
  ).toBe("Editing Card.jsx");
});

test("formatToolInvocation labels str_replace_editor insert as 'Editing <file>'", () => {
  expect(
    formatToolInvocation({
      toolName: "str_replace_editor",
      args: { command: "insert", path: "/utils/helpers.js" },
      state: "call",
    })
  ).toBe("Editing helpers.js");
});

test("formatToolInvocation labels str_replace_editor view as 'Reading <file>'", () => {
  expect(
    formatToolInvocation({
      toolName: "str_replace_editor",
      args: { command: "view", path: "/index.tsx" },
      state: "call",
    })
  ).toBe("Reading index.tsx");
});

test("formatToolInvocation labels str_replace_editor undo_edit as 'Reverting <file>'", () => {
  expect(
    formatToolInvocation({
      toolName: "str_replace_editor",
      args: { command: "undo_edit", path: "/App.jsx" },
      state: "call",
    })
  ).toBe("Reverting App.jsx");
});

test("formatToolInvocation falls back to 'Updating <file>' for unknown str_replace_editor command", () => {
  expect(
    formatToolInvocation({
      toolName: "str_replace_editor",
      args: { command: "weird", path: "/App.jsx" },
      state: "call",
    })
  ).toBe("Updating App.jsx");
});

test("formatToolInvocation handles missing path on str_replace_editor", () => {
  expect(
    formatToolInvocation({
      toolName: "str_replace_editor",
      args: { command: "create" },
      state: "call",
    })
  ).toBe("Creating file");
});

test("formatToolInvocation labels file_manager rename with both names", () => {
  expect(
    formatToolInvocation({
      toolName: "file_manager",
      args: {
        command: "rename",
        path: "/old.jsx",
        new_path: "/components/New.jsx",
      },
      state: "call",
    })
  ).toBe("Renaming old.jsx to New.jsx");
});

test("formatToolInvocation labels file_manager delete as 'Deleting <file>'", () => {
  expect(
    formatToolInvocation({
      toolName: "file_manager",
      args: { command: "delete", path: "/Trash.jsx" },
      state: "call",
    })
  ).toBe("Deleting Trash.jsx");
});

test("formatToolInvocation falls back to tool name for unknown tools", () => {
  expect(
    formatToolInvocation({
      toolName: "mystery_tool",
      args: {},
      state: "call",
    })
  ).toBe("mystery_tool");
});

test("formatToolInvocation handles missing args object", () => {
  expect(
    formatToolInvocation({
      toolName: "str_replace_editor",
      state: "call",
    })
  ).toBe("Updating file");
});

test("formatToolInvocation strips trailing slashes from paths", () => {
  expect(
    formatToolInvocation({
      toolName: "str_replace_editor",
      args: { command: "view", path: "/components/forms/" },
      state: "call",
    })
  ).toBe("Reading forms");
});

test("ToolInvocation does not render the raw tool name 'str_replace_editor'", () => {
  render(
    <ToolInvocation
      tool={{
        toolName: "str_replace_editor",
        args: { command: "create", path: "/App.jsx" },
        state: "call",
      }}
    />
  );

  expect(screen.queryByText("str_replace_editor")).toBeNull();
  expect(screen.getByText("Creating App.jsx")).toBeDefined();
});

test("ToolInvocation shows a spinner while pending", () => {
  const { container } = render(
    <ToolInvocation
      tool={{
        toolName: "str_replace_editor",
        args: { command: "str_replace", path: "/App.jsx" },
        state: "call",
      }}
    />
  );

  expect(container.querySelector(".animate-spin")).toBeDefined();
  expect(container.querySelector(".bg-emerald-500")).toBeNull();
});

test("ToolInvocation shows a success dot once a result is present", () => {
  const { container } = render(
    <ToolInvocation
      tool={{
        toolName: "str_replace_editor",
        args: { command: "create", path: "/App.jsx" },
        state: "result",
        result: "ok",
      }}
    />
  );

  expect(container.querySelector(".bg-emerald-500")).toBeDefined();
  expect(container.querySelector(".animate-spin")).toBeNull();
});

test("ToolInvocation renders file_manager rename label", () => {
  render(
    <ToolInvocation
      tool={{
        toolName: "file_manager",
        args: {
          command: "rename",
          path: "/A.jsx",
          new_path: "/B.jsx",
        },
        state: "result",
        result: { success: true },
      }}
    />
  );

  expect(screen.getByText("Renaming A.jsx to B.jsx")).toBeDefined();
});
