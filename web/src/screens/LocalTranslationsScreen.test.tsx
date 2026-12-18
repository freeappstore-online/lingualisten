// @vitest-environment happy-dom
import { act } from "react";
import { createRoot, type Root } from "react-dom/client";
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { LocalTranslationsScreen } from "./LocalTranslationsScreen";

const mock = vi.hoisted(() => ({
  available: false,
  list: vi.fn(),
  translate: vi.fn(),
  action: vi.fn(),
  split: vi.fn(),
  expose: vi.fn(),
  enabled: vi.fn(),
  close: vi.fn(),
  workerList: vi.fn(),
}));
vi.mock("@freeappstore/sdk/local-tasks", () => ({
  createLocalTasks: () => mock,
  splitSentences: mock.split,
  exposeLocalTaskQueue: mock.expose,
}));
let host: HTMLDivElement;
let root: Root;
const task = {
  id: "task-1",
  appId: "lingualisten",
  sentences: ["A fox ran.", "It hid."],
  result: ["狐狸跑了。"],
  sourceLanguage: "en",
  targetLanguage: "zh",
  status: "paused",
  createdAt: 0,
  updatedAt: 0,
};
beforeEach(() => {
  vi.stubGlobal("IS_REACT_ACT_ENVIRONMENT", true);
  mock.available = false;
  mock.enabled.mockReset();
  mock.close.mockReset();
  mock.workerList.mockReset().mockResolvedValue([]);
  mock.expose.mockReset().mockReturnValue({
    available: true,
    list: mock.workerList,
    translate: mock.translate,
    action: mock.action,
    setEnabled: mock.enabled,
    close: mock.close,
  });
  mock.list.mockReset().mockResolvedValue([]);
  mock.translate.mockReset().mockResolvedValue(task);
  mock.action.mockReset().mockResolvedValue(task);
  mock.split.mockReset().mockReturnValue(task.sentences);
  host = document.createElement("div");
  document.body.append(host);
  root = createRoot(host);
});
afterEach(async () => {
  await act(async () => root.unmount());
  host.remove();
  vi.unstubAllGlobals();
});
async function render() {
  await act(async () => root.render(<LocalTranslationsScreen />));
}
async function click(label: string) {
  const button = [...host.querySelectorAll("button")].find(
    (node) => node.textContent === label,
  );
  expect(button).toBeDefined();
  await act(async () => button!.click());
}
it("opens a local queue with the bridge disabled until explicit connection", async () => {
  await render();
  expect(host.textContent).toContain("Connect a local CLI worker");
  expect(mock.expose).toHaveBeenCalledWith(
    expect.objectContaining({ appId: "lingualisten", enabled: false }),
  );
  expect(mock.enabled).not.toHaveBeenCalled();
  expect(mock.list).not.toHaveBeenCalled();
  await click("Connect CLI worker");
  expect(mock.enabled).toHaveBeenCalledWith(true);
  await act(async () => mock.expose.mock.calls[0][0].onStatus("connected"));
  expect(host.textContent).toContain("CLI worker connection: connected");
  await click("Disconnect CLI worker");
  expect(mock.enabled).toHaveBeenLastCalledWith(false);
});
it("prefers the native desktop queue without exposing a second worker bridge", async () => {
  mock.available = true;
  await render();
  expect(mock.expose).not.toHaveBeenCalled();
  expect(host.textContent).not.toContain("Connect a local CLI worker");
});
it("explains a refused bridge and closes the worker when leaving", async () => {
  await render();
  await click("Connect CLI worker");
  await act(async () => mock.expose.mock.calls[0][0].onStatus("rejected"));
  expect(host.textContent).toContain("The desktop bridge refused this app");
  await act(async () => root.render(null));
  expect(mock.close).toHaveBeenCalledOnce();
});
it("queues source sentences with explicit language choices and shows the returned task", async () => {
  mock.available = true;
  await render();
  const textarea = host.querySelector("textarea")!;
  await act(async () => {
    Object.getOwnPropertyDescriptor(
      HTMLTextAreaElement.prototype,
      "value",
    )!.set!.call(textarea, "A fox ran. It hid.");
    textarea.dispatchEvent(new Event("input", { bubbles: true }));
  });
  mock.list.mockResolvedValue([task]);
  await act(async () =>
    host
      .querySelector("form")!
      .dispatchEvent(new Event("submit", { bubbles: true, cancelable: true })),
  );
  expect(mock.split).toHaveBeenCalledWith("A fox ran. It hid.", "en");
  expect(mock.translate).toHaveBeenCalledWith({
    sentences: task.sentences,
    sourceLanguage: "en",
    targetLanguage: "zh",
  });
  expect(host.textContent).toContain("Sentence pairs");
  expect(host.textContent).toContain("狐狸跑了。");
  expect(host.textContent).toContain("Waiting for translation…");
});
it("resumes a persisted partial task without submitting its source again", async () => {
  mock.available = true;
  mock.list.mockResolvedValue([task]);
  await render();
  expect(host.textContent).toContain("paused · 1 / 2 sentences");
  await click("Resume");
  expect(mock.action).toHaveBeenCalledWith("task-1", "resume");
  expect(mock.translate).not.toHaveBeenCalled();
});
it("surfaces a model/permission failure and leaves the story editable", async () => {
  mock.available = true;
  mock.translate.mockRejectedValue(
    new Error("Allow LinguaListen in desktop Home."),
  );
  await render();
  await act(async () =>
    host
      .querySelector("form")!
      .dispatchEvent(new Event("submit", { bubbles: true, cancelable: true })),
  );
  expect(host.querySelector('[role="alert"]')?.textContent).toBe(
    "Allow LinguaListen in desktop Home.",
  );
  expect(host.querySelector("textarea")).not.toBeNull();
});

it("keeps a prior CLI queue accessible after a native desktop upgrade without auto-connecting", async () => {
  mock.available = true;
  mock.workerList.mockResolvedValue([task]);
  await render();
  const selector = host.querySelector("select")!;
  await act(async () => {
    selector.value = "cli";
    selector.dispatchEvent(new Event("change", { bubbles: true }));
  });
  expect(mock.expose).toHaveBeenCalledWith(
    expect.objectContaining({ enabled: false }),
  );
  expect(mock.enabled).not.toHaveBeenCalled();
  expect(host.textContent).toContain("paused · 1 / 2 sentences");
  await act(async () => {
    selector.value = "native";
    selector.dispatchEvent(new Event("change", { bubbles: true }));
  });
  expect(mock.close).toHaveBeenCalledOnce();
  expect(host.textContent).not.toContain("paused · 1 / 2 sentences");
  await act(async () => {
    selector.value = "cli";
    selector.dispatchEvent(new Event("change", { bubbles: true }));
  });
  expect(host.textContent).toContain("paused · 1 / 2 sentences");
  expect(mock.enabled).not.toHaveBeenCalled();
});
