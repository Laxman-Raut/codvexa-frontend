import { api } from "../utils/axios.js";

/**
 * chat({ projectId, message, history, editorContext, signal, onEvent })
 *
 * Streams SSE from /api/ai/chat and fires onEvent for every
 * multi-agent orchestration event and real-time tool action.
 */

const STREAM_EVENTS = new Set([
  "start",
  "agent_status",
  "agent_handoff",
  "plan_created",
  "tool_start",
  "file_created",
  "file_updated",
  "file_deleted",
  "folder_created",
  "dependencies_installed",
  "tool_error",
  "tool_result",
  "done",
]);

export const chat = async ({
  projectId,
  message,
  history = [],
  editorContext = null,
  signal,
  onEvent,
}) => {
  const response = await fetch(
    `${api.defaults.baseURL || ""}/api/ai/chat`,
    {
      method: "POST",
      credentials: "include",
      headers: {
        "Content-Type": "application/json",
        Accept: "text/event-stream",
        "x-user-id": localStorage.getItem("userId") || "",
      },
      body: JSON.stringify({ projectId, message, history, editorContext }),
      signal,
    }
  );

  if (!response.ok) {
    const err = await response.json().catch(() => null);
    throw new Error(err?.message || `Request failed (${response.status})`);
  }

  if (!response.body) {
    throw new Error("Streaming is not supported by this response.");
  }

  const reader = response.body.getReader();
  const decoder = new TextDecoder();

  let buffer = "";
  let finalMessage = "";
  let receivedDone = false;

  const processBlock = (block) => {
    if (!block.trim()) return false;

    let event = "message";
    let dataLine = "";

    for (const line of block.split(/\r?\n/)) {
      if (line.startsWith("event:")) {
        event = line.slice(6).trim();
      } else if (line.startsWith("data:")) {
        dataLine += (dataLine ? "\n" : "") + line.slice(5).trim();
      }
    }

    if (!dataLine || dataLine === "[DONE]") return false;

    let data;
    try {
      data = JSON.parse(dataLine);
    } catch {
      throw new Error("Invalid response received from server.");
    }

    if (event === "error") {
      throw new Error(data.message || "Something went wrong");
    }

    // Forward multi-agent & tool events to the UI callback
    if (STREAM_EVENTS.has(event) && typeof onEvent === "function") {
      onEvent({ type: event, ...data });
    }

    if (event === "message") {
      finalMessage += data.content || "";
    }

    if (event === "done") {
      receivedDone = true;
      finalMessage = data.message || finalMessage;
      return true; // signal stream end
    }

    return false;
  };

  try {
    while (true) {
      const { done, value } = await reader.read();

      if (done) {
        buffer += decoder.decode();
        break;
      }

      buffer += decoder.decode(value, { stream: true });

      const blocks = buffer.split(/\r?\n\r?\n/);
      buffer = blocks.pop() || "";

      for (const block of blocks) {
        if (processBlock(block)) {
          await reader.cancel();
          return finalMessage;
        }
      }
    }

    if (buffer.trim()) {
      processBlock(buffer);
    }

    if (!receivedDone) {
      throw new Error("The workflow connection closed before completion.");
    }

    return finalMessage;
  } catch (error) {
    await reader.cancel().catch(() => {});
    throw error;
  } finally {
    reader.releaseLock();
  }
};
