import { useEffect, useRef, useState } from "react";
import { useParams } from "react-router-dom";
import { motion, AnimatePresence, useReducedMotion } from "motion/react";
import {
  Send,
  Trash2,
  Copy,
  Check,
  Square,
  RotateCcw,
  Expand,
  Shrink,
  Maximize2,
  ChevronDown,
  ChevronRight,
  Play,
  Crown,
  Workflow,
  ClipboardList,
  Code2,
  ArrowRight,
  Building2,
  Loader2,
  CheckCircle2,
  AlertCircle,
} from "lucide-react";
import { chat } from "../features/aiApi";
import IsometricOffice from "./IsometricOffice";
import MultiAgentFlow, {
  AgentPill,
  CoderActionsViewer,
  HandoffTimeline,
  MultiAgentInspectorModal,
  MultiAgentTeamPreview,
  PlanViewer,
} from "./MultiAgentFlow";
import {
  AGENT_META,
  applyWorkflowEvent,
  createInitialWorkflow,
  finalizeWorkflowFailure,
  formatDuration,
} from "../utils/multiAgent";

// ------------------------------------------------------------------
// askAI — calls chat() and routes every SSE event to the UI
// ------------------------------------------------------------------
const askAI = async ({ messages, projectId, editorContext, signal, onEvent }) => {
  const userMessages = messages.filter(
    (m) => m.role === "user" && typeof m.text === "string"
  );
  const last = userMessages[userMessages.length - 1];

  // Build history from only real user/assistant turns (skip workflow/tool cards)
  const previousMessages = messages
    .filter(
      (m) =>
        (m.role === "user" || m.role === "assistant") &&
        typeof m.text === "string" &&
        !m.error
    )
    .slice(0, -1)
    .map((m) => ({ role: m.role, content: m.text }));
  const history = [];
  let historyChars = 0;

  for (let index = previousMessages.length - 1; index >= 0; index -= 1) {
    if (history.length >= 8 || historyChars >= 12000) break;

    const previous = previousMessages[index];
    const content = previous.content.slice(
      0,
      Math.min(6000, 12000 - historyChars)
    );
    if (!content.trim()) continue;

    history.unshift({ role: previous.role, content });
    historyChars += content.length;
  }

  const reply = await chat({
    projectId,
    message: last?.text || "",
    history,
    editorContext,
    signal,
    onEvent: (eventData) => {
      if (typeof onEvent === "function") {
        onEvent(eventData);
      }
    },
  });

  return reply || "Done.";
};

// ------------------------------------------------------------------
// Suggestion chips shown in the empty state
// ------------------------------------------------------------------
const SUGGESTIONS = [
  "Create a React login page",
  "Add an Express route for users",
  "Explain this project structure",
];

let idCounter = 0;
const newId = () => `${Date.now()}-${idCounter++}`;

// ------------------------------------------------------------------
// Codvexa logo mark
// ------------------------------------------------------------------
function LogoMark({ width = 120, gradId = "cvx-grad", animated = true }) {
  const draw = {
    hidden: { pathLength: 0, opacity: 0 },
    show: (i) => ({
      pathLength: 1,
      opacity: 1,
      transition: { duration: 1, delay: i * 0.15, ease: "easeInOut" },
    }),
  };
  const fade = {
    hidden: { opacity: 0 },
    show: (i) => ({
      opacity: 1,
      transition: { duration: 0.6, delay: 0.5 + i * 0.15 },
    }),
  };

  const motionProps = (variants, i) =>
    animated ? { variants, custom: i, initial: "hidden", animate: "show" } : {};

  return (
    <svg
      viewBox="0 0 600 400"
      width={width}
      height={(width * 400) / 600}
      fill="none"
      aria-hidden="true"
    >
      <defs>
        <linearGradient id={gradId} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#ffffff" />
          <stop offset="100%" stopColor="#7dd3fc" />
        </linearGradient>
      </defs>
      <motion.polyline
        points="140,68 32,198 140,330"
        stroke={`url(#${gradId})`}
        strokeWidth="30"
        strokeLinecap="round"
        strokeLinejoin="round"
        {...motionProps(draw, 0)}
      />
      <motion.polyline
        points="465,68 573,198 465,330"
        stroke={`url(#${gradId})`}
        strokeWidth="30"
        strokeLinecap="round"
        strokeLinejoin="round"
        {...motionProps(draw, 1)}
      />
      <motion.polygon
        points="418,8 475,8 187,390 131,390"
        fill={`url(#${gradId})`}
        {...motionProps(fade, 0)}
      />
      <motion.polygon
        points="131,8 188,8 286,140 258,178"
        fill={`url(#${gradId})`}
        {...motionProps(fade, 1)}
      />
      <motion.polygon
        points="346,220 468,390 418,390 320,260"
        fill={`url(#${gradId})`}
        {...motionProps(fade, 2)}
      />
    </svg>
  );
}

// ------------------------------------------------------------------
// Animated background
// ------------------------------------------------------------------
const PARTICLES = Array.from({ length: 14 }, (_, i) => ({
  id: i,
  left: `${(i * 37) % 100}%`,
  size: 2 + (i % 3),
  duration: 8 + (i % 5) * 2,
  delay: (i % 7) * 0.8,
  drift: (i % 2 ? 1 : -1) * (10 + (i % 4) * 6),
}));

function AnimatedBackground() {
  const reduce = useReducedMotion();
  return (
    <div className="pointer-events-none absolute inset-0 overflow-hidden">
      <div
        className="absolute inset-0 opacity-[0.35]"
        style={{
          backgroundImage:
            "linear-gradient(rgba(255,255,255,0.04) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.04) 1px, transparent 1px)",
          backgroundSize: "24px 24px",
          maskImage: "radial-gradient(ellipse at center, black 30%, transparent 75%)",
          WebkitMaskImage: "radial-gradient(ellipse at center, black 30%, transparent 75%)",
        }}
      />
      <motion.div
        className="absolute -left-10 top-10 h-44 w-44 rounded-full bg-sky-500/10 blur-3xl"
        animate={reduce ? undefined : { x: [0, 40, 0], y: [0, 30, 0] }}
        transition={{ duration: 14, repeat: Infinity, ease: "easeInOut" }}
      />
      <motion.div
        className="absolute -right-10 bottom-24 h-48 w-48 rounded-full bg-violet-500/10 blur-3xl"
        animate={reduce ? undefined : { x: [0, -40, 0], y: [0, -30, 0] }}
        transition={{ duration: 18, repeat: Infinity, ease: "easeInOut" }}
      />
      <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2">
        <motion.div
          animate={
            reduce
              ? { opacity: 0.06 }
              : {
                  y: [0, -10, 0],
                  opacity: [0.04, 0.09, 0.04],
                  filter: [
                    "drop-shadow(0 0 4px rgba(56,189,248,0.1))",
                    "drop-shadow(0 0 22px rgba(56,189,248,0.45))",
                    "drop-shadow(0 0 4px rgba(56,189,248,0.1))",
                  ],
                }
          }
          transition={{ duration: 6, repeat: Infinity, ease: "easeInOut" }}
        >
          <LogoMark width={300} gradId="cvx-grad-bg" animated={false} />
        </motion.div>
      </div>
      {!reduce &&
        PARTICLES.map((p) => (
          <motion.span
            key={p.id}
            className="absolute bottom-0 rounded-full bg-sky-300/40"
            style={{ left: p.left, width: p.size, height: p.size }}
            animate={{ y: [0, -520], x: [0, p.drift], opacity: [0, 0.7, 0] }}
            transition={{ duration: p.duration, delay: p.delay, repeat: Infinity, ease: "linear" }}
          />
        ))}
    </div>
  );
}

// ------------------------------------------------------------------
// Code block with copy button
// ------------------------------------------------------------------
function CodeBlock({ lang, code }) {
  const [copied, setCopied] = useState(false);
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    } catch (err) {
      console.error("Copy failed:", err);
    }
  };
  return (
    <div className="my-2 overflow-hidden rounded-md border border-white/[0.08] bg-black/40">
      <div className="flex items-center justify-between border-b border-white/[0.06] px-2.5 py-1">
        <span className="text-[10px] uppercase tracking-wide text-zinc-500">
          {lang || "code"}
        </span>
        <button
          type="button"
          onClick={copy}
          className="flex items-center gap-1 text-[10px] text-zinc-500 transition-colors hover:text-white"
        >
          {copied ? <Check size={11} /> : <Copy size={11} />}
          {copied ? "Copied" : "Copy"}
        </button>
      </div>
      <pre className="overflow-x-auto p-2.5 font-mono text-[11px] leading-5 text-zinc-300">
        <code>{code}</code>
      </pre>
    </div>
  );
}

// ------------------------------------------------------------------
// Renders assistant text, splitting on ``` fences
// ------------------------------------------------------------------
function MessageContent({ text }) {
  const parts = [];
  const regex = /```(\w*)\n?([\s\S]*?)```/g;
  let last = 0;
  let match;
  while ((match = regex.exec(text)) !== null) {
    if (match.index > last)
      parts.push({ type: "text", value: text.slice(last, match.index) });
    parts.push({ type: "code", lang: match[1], value: match[2].replace(/\n$/, "") });
    last = regex.lastIndex;
  }
  if (last < text.length) parts.push({ type: "text", value: text.slice(last) });

  return parts.map((p, i) =>
    p.type === "code" ? (
      <CodeBlock key={i} lang={p.lang} code={p.value} />
    ) : (
      <p key={i} className="whitespace-pre-wrap break-words">
        {p.value.trim()}
      </p>
    )
  );
}

const EMPLOYEE_ROSTER = [
  {
    id: "supervisor",
    name: "Supervisor",
    role: "Manager",
    icon: Workflow,
    avatarBg: "bg-violet-500/20 border-violet-400/40 text-violet-300",
    idleTask: "Assigns tasks & verifies",
  },
  {
    id: "planner",
    name: "Planner",
    role: "Architect",
    icon: ClipboardList,
    avatarBg: "bg-sky-500/20 border-sky-400/40 text-sky-300",
    idleTask: "Drafts plans & stack",
  },
  {
    id: "executor",
    name: "Executor",
    role: "Coder",
    icon: Code2,
    avatarBg: "bg-emerald-500/20 border-emerald-400/40 text-emerald-300",
    idleTask: "Writes code & files",
  },
];

function EmployeeStatusCard({
  employee,
  agentState,
  extraInfo,
  isSelected,
  onClick,
  compact = false,
}) {
  const Icon = employee.icon;
  const status = agentState?.status || "idle";

  const statusBadge =
    status === "working" ? (
      <span className="inline-flex items-center gap-1 rounded-full bg-white/10 px-1.5 py-0.5 text-[9px] font-semibold uppercase text-white">
        <Loader2 size={8} className="animate-spin" /> Working
      </span>
    ) : status === "waiting" ? (
      <span className="inline-flex items-center gap-1 rounded-full bg-amber-500/15 px-1.5 py-0.5 text-[9px] font-semibold uppercase text-amber-300">
        <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-amber-400" /> Active
      </span>
    ) : status === "completed" ? (
      <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/15 px-1.5 py-0.5 text-[9px] font-semibold uppercase text-emerald-300">
        <CheckCircle2 size={8} /> Done
      </span>
    ) : status === "error" ? (
      <span className="inline-flex items-center gap-1 rounded-full bg-red-500/15 px-1.5 py-0.5 text-[9px] font-semibold uppercase text-red-300">
        <AlertCircle size={8} /> Error
      </span>
    ) : (
      <span className="rounded-full bg-white/[0.04] px-1.5 py-0.5 text-[9px] uppercase text-zinc-500">
        Ready
      </span>
    );

  return (
    <button
      type="button"
      onClick={onClick}
      className={`w-full rounded-lg border p-2 text-left transition-all ${
        status === "working"
          ? "border-white/25 bg-white/[0.07]"
          : isSelected
            ? "border-white/25 bg-white/[0.05]"
            : "border-white/[0.07] bg-white/[0.02] hover:border-white/15 hover:bg-white/[0.04]"
      }`}
    >
      <div className="flex items-center justify-between gap-1.5">
        <div className="flex min-w-0 items-center gap-1.5">
          <div
            className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full border ${employee.avatarBg}`}
          >
            <Icon size={12} />
          </div>
          <div className="min-w-0">
            <div className="truncate text-[11px] font-semibold text-zinc-100">
              {employee.name}
            </div>
            <div className="truncate text-[9px] text-zinc-500">
              {employee.role}
            </div>
          </div>
        </div>
        {!compact && statusBadge}
      </div>

      {!compact && (
        <div className="mt-1.5 flex items-center justify-between gap-1 text-[10px]">
          <span className="truncate text-zinc-400">
            {agentState?.task || employee.idleTask}
          </span>
          {extraInfo && (
            <span className="shrink-0 font-mono text-[9px] text-zinc-500">
              {extraInfo}
            </span>
          )}
        </div>
      )}
    </button>
  );
}

// ------------------------------------------------------------------
// Main component — Team Control Center
// ------------------------------------------------------------------
function AiChat({ projectId, activeFile, editorContextRef, onToolEvent }) {
  const { id: paramId } = useParams();
  const activeProjectId =
    typeof projectId === "string" && projectId.trim() && projectId !== "true"
      ? projectId
      : paramId;

  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [compactMode, setCompactMode] = useState(false);
  const [officeExpanded, setOfficeExpanded] = useState(true);
  const [officeView, setOfficeView] = useState("office");
  const [traceTab, setTraceTab] = useState("trace");
  const [selectedStation, setSelectedStation] = useState(null);
  const [inspectorWorkflowId, setInspectorWorkflowId] = useState(null);
  const [isReplaying, setIsReplaying] = useState(false);
  const [replayIndex, setReplayIndex] = useState(0);

  const scrollRef = useRef(null);
  const textareaRef = useRef(null);
  const abortRef = useRef(null);

  // Auto-scroll trace area
  useEffect(() => {
    if (traceTab !== "trace") return;
    scrollRef.current?.scrollTo({
      top: scrollRef.current.scrollHeight,
      behavior: "smooth",
    });
  }, [messages, isLoading, traceTab]);

  // Auto-grow textarea
  useEffect(() => {
    const el = textareaRef.current;
    if (!el) return;
    el.style.height = "auto";
    el.style.height = Math.min(el.scrollHeight, 110) + "px";
  }, [input]);

  // Abort on unmount
  useEffect(
    () => () => {
      abortRef.current?.abort();
      abortRef.current = null;
    },
    []
  );

  const latestWorkflowMsg = [...messages]
    .reverse()
    .find((m) => m.role === "workflow");
  const latestWorkflow = latestWorkflowMsg?.workflow || null;

  // Replay handoffs animation timer
  useEffect(() => {
    const total = latestWorkflow?.handoffs?.length || 0;
    if (!isReplaying || total === 0) return;

    const timer = setInterval(() => {
      setReplayIndex((prev) => {
        if (prev + 1 >= total) {
          setIsReplaying(false);
          return prev;
        }
        return prev + 1;
      });
    }, 950);

    return () => clearInterval(timer);
  }, [isReplaying, latestWorkflow?.handoffs?.length]);

  const getEditorContext = () => {
    if (!activeFile) return null;

    const activeFileId = (activeFile._id || activeFile.id)?.toString();
    const currentContext = editorContextRef?.current;
    const currentContextKey = (
      currentContext?.fileId ||
      currentContext?.id ||
      currentContext?.name
    )?.toString();
    const activeFileKey = (activeFileId || activeFile.name)?.toString();

    if (currentContext && currentContextKey && currentContextKey === activeFileKey) {
      return {
        ...currentContext,
        content:
          typeof currentContext.content === "string"
            ? currentContext.content.slice(0, 20000)
            : "",
        selectedCode:
          typeof currentContext.selectedCode === "string"
            ? currentContext.selectedCode.slice(0, 8000)
            : "",
      };
    }

    return {
      fileId: activeFileId || "",
      name: activeFile.name || "",
      path: [activeFile.parentName, activeFile.name].filter(Boolean).join("/"),
      language: activeFile.language || "",
      content:
        typeof activeFile.content === "string"
          ? activeFile.content.slice(0, 20000)
          : "",
      selectedCode: "",
      unsavedChanges: false,
    };
  };

  const requestReply = async (history, workflowId) => {
    const controller = new AbortController();
    abortRef.current = controller;
    setIsLoading(true);
    setIsReplaying(false);
    setTraceTab("trace");

    try {
      const reply = await askAI({
        messages: history,
        projectId: activeProjectId,
        editorContext: getEditorContext(),
        signal: controller.signal,
        onEvent: (eventData) => {
          if (abortRef.current !== controller || controller.signal.aborted) return;

          setMessages((prev) =>
            prev.map((m) =>
              m.role === "workflow" && m.id === workflowId
                ? { ...m, workflow: applyWorkflowEvent(m.workflow, eventData) }
                : m
            )
          );

          // Notify the parent (ProjectPage) so it can refresh the explorer tree
          if (typeof onToolEvent === "function") {
            onToolEvent(eventData);
          }
        },
      });

      if (abortRef.current !== controller) return;
      setMessages((prev) => [
        ...prev,
        { id: newId(), role: "assistant", text: reply },
      ]);
    } catch (err) {
      if (abortRef.current !== controller) return;

      if (err?.name === "AbortError" || controller.signal.aborted) {
        setMessages((prev) =>
          prev.map((m) =>
            m.role === "workflow" && m.id === workflowId
              ? { ...m, workflow: finalizeWorkflowFailure(m.workflow, "", true) }
              : m
          )
        );
        return;
      }

      console.error("AI request failed:", err);
      const errMsg = err?.message || "Something went wrong. Please try again.";
      setMessages((prev) => [
        ...prev.map((m) =>
          m.role === "workflow" && m.id === workflowId
            ? {
                ...m,
                workflow: finalizeWorkflowFailure(m.workflow, errMsg, false),
              }
            : m
        ),
        {
          id: newId(),
          role: "assistant",
          error: true,
          text: errMsg,
        },
      ]);
    } finally {
      if (abortRef.current === controller) {
        setIsLoading(false);
        abortRef.current = null;
      }
    }
  };

  const handleSend = (override) => {
    const text = (override ?? input).trim();
    if (!text || isLoading) return;
    const userMsg = { id: newId(), role: "user", text };
    const workflowId = `wf-${newId()}`;
    const workflowMsg = {
      id: workflowId,
      role: "workflow",
      workflow: createInitialWorkflow(workflowId, text),
    };
    setMessages([...messages, userMsg, workflowMsg]);
    setInput("");
    setSelectedStation(null);
    requestReply([...messages, userMsg], workflowId);
  };

  const handleStop = () => {
    abortRef.current?.abort();
  };

  const handleRetry = () => {
    if (isLoading) return;
    const cleaned = messages.filter(
      (m) =>
        !m.error &&
        !(m.role === "workflow" && m.workflow?.status !== "completed")
    );
    const lastUser = [...cleaned].reverse().find((m) => m.role === "user");
    const workflowId = `wf-${newId()}`;
    const workflowMsg = {
      id: workflowId,
      role: "workflow",
      workflow: createInitialWorkflow(workflowId, lastUser?.text || ""),
    };
    setMessages([...cleaned, workflowMsg]);
    requestReply(cleaned, workflowId);
  };

  const handleClear = () => {
    const controller = abortRef.current;
    abortRef.current = null;
    controller?.abort();
    setMessages([]);
    setInspectorWorkflowId(null);
    setSelectedStation(null);
    setIsReplaying(false);
    setIsLoading(false);
  };

  const handleSelectStation = (stationId) => {
    setSelectedStation((prev) => (prev === stationId ? null : stationId));
    if (stationId === "planner" && latestWorkflow?.plan) {
      setTraceTab("plan");
    } else if (stationId === "executor" && latestWorkflow?.toolEvents?.length) {
      setTraceTab("files");
    } else if (stationId === "supervisor" && latestWorkflow?.handoffs?.length) {
      setTraceTab("deliveries");
    } else {
      setTraceTab("trace");
    }
  };

  const handleStartReplay = () => {
    if (!latestWorkflow?.handoffs?.length || isLoading) return;
    setOfficeExpanded(true);
    setOfficeView("office");
    setReplayIndex(0);
    setIsReplaying(true);
  };

  const replayHandoff =
    isReplaying && latestWorkflow?.handoffs?.[replayIndex]
      ? latestWorkflow.handoffs[replayIndex]
      : null;

  const activeAgentMeta =
    isLoading && latestWorkflow?.activeAgent
      ? AGENT_META[latestWorkflow.activeAgent]
      : null;
  const inspectorWorkflow =
    messages.find((m) => m.role === "workflow" && m.id === inspectorWorkflowId)
      ?.workflow || null;

  const canSend = input.trim().length > 0 && !isLoading;

  const traceTabs = [
    { id: "trace", label: "Live Trace" },
    {
      id: "deliveries",
      label: `Deliveries (${latestWorkflow?.handoffs?.length || 0})`,
    },
    { id: "plan", label: `Plan (${latestWorkflow?.plan?.tasks?.length || 0})` },
    { id: "files", label: `Files (${latestWorkflow?.toolEvents?.length || 0})` },
  ];

  return (
    <div
      className={`relative flex h-full w-full shrink-0 flex-col overflow-hidden border-l border-white/[0.06] bg-[#0d0e13] transition-[width] duration-200 ${
        compactMode ? "md:w-[390px]" : "md:w-[540px] xl:w-[630px]"
      }`}
    >
      <AnimatedBackground />

      {/* ── Top Control Center Header ── */}
      <div className="relative z-10 flex h-10 shrink-0 items-center justify-between gap-2 border-b border-white/[0.07] bg-[#111218]/90 px-3 backdrop-blur-md">
        <div className="flex min-w-0 items-center gap-2">
          <Building2 size={15} className="shrink-0 text-amber-300" />
          <span className="truncate text-xs font-semibold tracking-wide text-zinc-100">
            Team Control Center
          </span>

          {activeAgentMeta ? (
            <span
              className={`inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[10px] font-medium ${activeAgentMeta.badgeClass}`}
            >
              <span
                className={`h-1.5 w-1.5 animate-pulse rounded-full ${activeAgentMeta.dotClass}`}
              />
              {activeAgentMeta.name}
            </span>
          ) : (
            <span className="hidden rounded-full border border-amber-400/25 bg-amber-500/10 px-2 py-0.5 text-[10px] text-amber-200 sm:inline-flex">
              Boss Mode
            </span>
          )}
        </div>

        <div className="flex shrink-0 items-center gap-1">
          {latestWorkflow?.handoffs?.length > 0 && !isLoading && (
            <button
              type="button"
              title="Replay office deliveries"
              onClick={handleStartReplay}
              className={`flex items-center gap-1 rounded-md px-1.5 py-1 text-[10px] font-medium transition-colors ${
                isReplaying
                  ? "bg-sky-500/20 text-sky-300"
                  : "text-zinc-400 hover:bg-white/10 hover:text-white"
              }`}
            >
              <Play size={11} />
              <span className="hidden sm:inline">
                {isReplaying ? "Replaying" : "Replay"}
              </span>
            </button>
          )}

          {latestWorkflow && (
            <button
              type="button"
              title="Open Full Inspector Modal"
              onClick={() => setInspectorWorkflowId(latestWorkflow.id)}
              className="rounded-md p-1 text-zinc-400 transition-colors hover:bg-white/10 hover:text-white"
            >
              <Maximize2 size={13} />
            </button>
          )}

          <button
            type="button"
            title={compactMode ? "Studio view (wider)" : "Compact view"}
            onClick={() => setCompactMode((v) => !v)}
            className="hidden rounded-md p-1 text-zinc-400 transition-colors hover:bg-white/10 hover:text-white md:inline-flex"
          >
            {compactMode ? <Expand size={13} /> : <Shrink size={13} />}
          </button>

          {messages.length > 0 && (
            <button
              type="button"
              title="Clear workspace history"
              onClick={handleClear}
              className="rounded-md p-1 text-zinc-500 transition-colors hover:bg-white/10 hover:text-white"
            >
              <Trash2 size={13} />
            </button>
          )}
        </div>
      </div>

      {/* ── Upper Stage: OFFICE WORKFLOW ── */}
      <div className="relative z-10 shrink-0 border-b border-white/[0.07] bg-[#0e1017]/80">
        <div className="flex items-center justify-between px-3 py-1.5">
          <button
            type="button"
            onClick={() => setOfficeExpanded((v) => !v)}
            className="flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-wider text-zinc-300 hover:text-white"
          >
            {officeExpanded ? (
              <ChevronDown size={12} className="text-zinc-500" />
            ) : (
              <ChevronRight size={12} className="text-zinc-500" />
            )}
            <span>Office Workflow</span>
          </button>

          <div className="flex items-center gap-1 rounded-md border border-white/[0.08] bg-black/30 p-0.5 text-[10px]">
            <button
              type="button"
              onClick={() => {
                setOfficeExpanded(true);
                setOfficeView("office");
              }}
              className={`rounded px-2 py-0.5 font-medium transition-colors ${
                officeView === "office"
                  ? "bg-white/15 text-white"
                  : "text-zinc-500 hover:text-zinc-300"
              }`}
            >
              2.5D Office
            </button>
            <button
              type="button"
              onClick={() => {
                setOfficeExpanded(true);
                setOfficeView("flow");
              }}
              className={`rounded px-2 py-0.5 font-medium transition-colors ${
                officeView === "flow"
                  ? "bg-white/15 text-white"
                  : "text-zinc-500 hover:text-zinc-300"
              }`}
            >
              Flow Graph
            </button>
          </div>
        </div>

        <AnimatePresence initial={false}>
          {officeExpanded && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: "auto", opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              transition={{ duration: 0.18 }}
              className="overflow-hidden px-3 pb-2.5"
            >
              {officeView === "office" ? (
                <IsometricOffice
                  workflow={latestWorkflow}
                  selectedStation={selectedStation}
                  onSelectStation={handleSelectStation}
                  overrideHandoff={replayHandoff}
                />
              ) : latestWorkflow ? (
                <div className="max-h-[260px] overflow-y-auto">
                  <MultiAgentFlow
                    workflow={latestWorkflow}
                    onOpenInspector={(wf) => setInspectorWorkflowId(wf.id)}
                  />
                </div>
              ) : (
                <MultiAgentTeamPreview />
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* ── Lower Split Area: Real-Time Workflow Trace + AGENT STATUS ── */}
      <div
        className={`relative z-10 flex min-h-0 flex-1 overflow-hidden ${
          compactMode ? "flex-col" : "flex-col md:flex-row"
        }`}
      >
        {/* Left: Real-Time Workflow Trace */}
        <div className="flex min-h-0 min-w-0 flex-1 flex-col border-b border-white/[0.06] md:border-b-0 md:border-r md:border-white/[0.06]">
          <div className="flex shrink-0 items-center justify-between gap-2 border-b border-white/[0.06] bg-[#111218]/65 px-2.5 py-1.5">
            <span className="truncate text-[10px] font-semibold uppercase tracking-wider text-zinc-400">
              Real-Time Workflow Trace
            </span>

            <div className="flex items-center gap-0.5">
              {traceTabs.map((t) => (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => setTraceTab(t.id)}
                  className={`rounded px-1.5 py-0.5 text-[10px] font-medium transition-colors ${
                    traceTab === t.id
                      ? "bg-white/12 text-white"
                      : "text-zinc-500 hover:bg-white/[0.04] hover:text-zinc-300"
                  }`}
                >
                  {t.label}
                </button>
              ))}
            </div>
          </div>

          <div
            ref={scrollRef}
            className="min-h-0 flex-1 overflow-y-auto p-2.5 text-zinc-300"
          >
            {traceTab === "deliveries" ? (
              latestWorkflow ? (
                <HandoffTimeline
                  handoffs={latestWorkflow.handoffs}
                  startedAt={latestWorkflow.startedAt}
                />
              ) : (
                <p className="py-6 text-center text-[11px] text-zinc-500">
                  No agent deliveries recorded yet.
                </p>
              )
            ) : traceTab === "plan" ? (
              latestWorkflow ? (
                <PlanViewer plan={latestWorkflow.plan} />
              ) : (
                <p className="py-6 text-center text-[11px] text-zinc-500">
                  Planner has not drafted a plan yet.
                </p>
              )
            ) : traceTab === "files" ? (
              latestWorkflow ? (
                <CoderActionsViewer
                  toolEvents={latestWorkflow.toolEvents}
                  pendingTool={latestWorkflow.pendingTool}
                  readOpsCount={latestWorkflow.readOpsCount}
                />
              ) : (
                <p className="py-6 text-center text-[11px] text-zinc-500">
                  Executor has not modified workspace files yet.
                </p>
              )
            ) : messages.length === 0 ? (
              <div className="flex min-h-full flex-col justify-center gap-3 py-2">
                <div className="rounded-lg border border-amber-400/20 bg-amber-500/[0.05] p-2.5">
                  <div className="flex items-center gap-1.5 text-xs font-semibold text-amber-200">
                    <Crown size={13} className="text-amber-300" />
                    <span>You are the Boss</span>
                  </div>
                  <p className="mt-1 text-[11px] leading-relaxed text-zinc-400">
                    Give your team a task below. Supervisor delegates planning to
                    Planner, assigns coding to Executor, and delivers the result
                    back to you.
                  </p>
                </div>

                <div className="space-y-1.5">
                  <div className="text-[10px] font-semibold uppercase tracking-wider text-zinc-500">
                    Quick Boss Assignments
                  </div>
                  {SUGGESTIONS.map((s) => (
                    <button
                      key={s}
                      type="button"
                      onClick={() => handleSend(s)}
                      className="flex w-full items-center justify-between rounded-lg border border-white/[0.08] bg-white/[0.02] px-2.5 py-2 text-left text-[11px] text-zinc-300 transition-colors hover:border-amber-400/40 hover:bg-white/[0.05] hover:text-white"
                    >
                      <span className="truncate">{s}</span>
                      <ArrowRight size={11} className="shrink-0 text-zinc-500" />
                    </button>
                  ))}
                </div>
              </div>
            ) : (
              <div className="space-y-2.5">
                <AnimatePresence initial={false}>
                  {messages.map((msg) => {
                    if (msg.role === "workflow") {
                      const wf = msg.workflow;
                      return (
                        <motion.div
                          key={msg.id}
                          initial={{ opacity: 0, y: 4 }}
                          animate={{ opacity: 1, y: 0 }}
                          className="space-y-1.5 rounded-lg border border-white/[0.07] bg-[#12141c]/90 p-2"
                        >
                          <div className="flex items-center justify-between gap-2 text-[10px]">
                            <span className="font-semibold text-zinc-300">
                              {wf.status === "running"
                                ? "Team Executing Task…"
                                : wf.status === "completed"
                                  ? "Workflow Completed"
                                  : wf.status === "error"
                                    ? "Workflow Error"
                                    : "Workflow Stopped"}
                            </span>
                            <div className="flex items-center gap-1.5">
                              <span className="font-mono text-zinc-500">
                                {wf.finishedAt
                                  ? formatDuration(wf.startedAt, wf.finishedAt)
                                  : "Live"}
                              </span>
                              <button
                                type="button"
                                onClick={() => setInspectorWorkflowId(wf.id)}
                                className="rounded bg-white/[0.06] px-1.5 py-0.5 text-[9px] text-zinc-300 hover:bg-white/15"
                              >
                                Inspect
                              </button>
                            </div>
                          </div>

                          {/* Compact Handoff Stream */}
                          <div className="space-y-1 font-mono text-[10px]">
                            {wf.handoffs.map((h) => (
                              <div
                                key={h.id}
                                className="flex flex-wrap items-center gap-1 text-zinc-400"
                              >
                                <AgentPill agentId={h.from} size="xs" />
                                <ArrowRight size={9} className="text-zinc-600" />
                                <AgentPill agentId={h.to} size="xs" />
                                <span className="text-zinc-300">{h.label}</span>
                              </div>
                            ))}
                          </div>

                          {/* Live Executor File Actions */}
                          {(wf.pendingTool || wf.toolEvents.length > 0) && (
                            <div className="border-t border-white/[0.06] pt-1.5">
                              <CoderActionsViewer
                                toolEvents={wf.toolEvents}
                                pendingTool={wf.pendingTool}
                                readOpsCount={wf.readOpsCount}
                              />
                            </div>
                          )}
                        </motion.div>
                      );
                    }

                    return (
                      <motion.div
                        key={msg.id}
                        initial={{ opacity: 0, y: 6 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.15 }}
                        className={`flex flex-col ${
                          msg.role === "user" ? "items-end" : "items-start"
                        }`}
                      >
                        {msg.role === "user" && (
                          <span className="mb-0.5 flex items-center gap-1 text-[9px] font-semibold uppercase tracking-wider text-amber-300/90">
                            <Crown size={9} /> Boss (You)
                          </span>
                        )}

                        <div
                          className={`max-w-[94%] rounded-lg px-2.5 py-2 text-xs leading-relaxed backdrop-blur-sm ${
                            msg.role === "user"
                              ? "border border-amber-400/25 bg-amber-500/10 text-amber-50"
                              : msg.error
                                ? "border border-red-500/30 bg-red-500/10 text-red-300"
                                : "border border-white/[0.07] bg-white/[0.04] text-zinc-200"
                          }`}
                        >
                          <MessageContent text={msg.text} />
                        </div>

                        {msg.error && (
                          <button
                            type="button"
                            onClick={handleRetry}
                            className="mt-1 flex items-center gap-1 text-[11px] text-zinc-500 transition-colors hover:text-white"
                          >
                            <RotateCcw size={11} /> Retry
                          </button>
                        )}
                      </motion.div>
                    );
                  })}
                </AnimatePresence>
              </div>
            )}
          </div>
        </div>

        {/* Right: AGENT STATUS Roster */}
        <div
          className={`shrink-0 overflow-y-auto bg-[#0f1016]/85 p-2.5 ${
            compactMode
              ? "max-h-[135px] border-b border-white/[0.06]"
              : "md:w-[198px]"
          }`}
        >
          <div className="mb-2 flex items-center justify-between">
            <span className="text-[10px] font-semibold uppercase tracking-wider text-zinc-400">
              Agent Status
            </span>
            <span className="text-[9px] text-zinc-500">3 Employees</span>
          </div>

          <div
            className={
              compactMode
                ? "grid grid-cols-3 gap-1.5"
                : "space-y-1.5"
            }
          >
            {!compactMode && (
              <button
                type="button"
                onClick={() => handleSelectStation("user")}
                className={`flex w-full items-center justify-between rounded-lg border px-2 py-1.5 text-left transition-colors ${
                  selectedStation === "user"
                    ? "border-amber-400/50 bg-amber-500/10"
                    : "border-amber-400/20 bg-amber-500/[0.04] hover:border-amber-400/35"
                }`}
              >
                <div className="flex items-center gap-1.5">
                  <div className="flex h-5 w-5 items-center justify-center rounded-full border border-amber-400/40 bg-amber-500/15 text-amber-300">
                    <Crown size={10} />
                  </div>
                  <div>
                    <div className="text-[10px] font-semibold text-amber-100">
                      Boss (You)
                    </div>
                    <div className="text-[9px] text-amber-300/70">
                      {isLoading
                        ? "Task assigned"
                        : latestWorkflow?.status === "completed"
                          ? "Delivered"
                          : "Ready"}
                    </div>
                  </div>
                </div>
              </button>
            )}

            {EMPLOYEE_ROSTER.map((emp) => {
              const agentState = latestWorkflow?.agents?.[emp.id];
              const extraInfo =
                emp.id === "planner" && latestWorkflow?.plan?.tasks?.length
                  ? `${latestWorkflow.plan.tasks.length} tasks`
                  : emp.id === "executor" && latestWorkflow?.toolEvents?.length
                    ? `${latestWorkflow.toolEvents.length} files`
                    : null;

              return (
                <EmployeeStatusCard
                  key={emp.id}
                  employee={emp}
                  agentState={agentState}
                  extraInfo={extraInfo}
                  isSelected={selectedStation === emp.id}
                  onClick={() => handleSelectStation(emp.id)}
                  compact={compactMode}
                />
              );
            })}
          </div>
        </div>
      </div>

      {/* ── Boss Task Assignment Input ── */}
      <div className="relative z-10 border-t border-white/[0.07] bg-[#111218]/90 p-2.5 backdrop-blur-md">
        <div className="flex items-end gap-2 rounded-lg border border-white/[0.09] bg-white/[0.03] p-2 transition-colors focus-within:border-amber-400/45">
          <textarea
            ref={textareaRef}
            rows={1}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter" && !e.shiftKey) {
                e.preventDefault();
                handleSend();
              }
            }}
            placeholder="Assign a task as Boss (e.g. Build a React login page)..."
            className="max-h-[110px] flex-1 resize-none bg-transparent text-[13px] text-zinc-200 outline-none placeholder:text-zinc-500"
          />

          {isLoading ? (
            <motion.button
              type="button"
              title="Stop team"
              whileTap={{ scale: 0.95 }}
              onClick={handleStop}
              className="rounded p-1 text-red-400 transition-colors hover:text-red-300"
            >
              <Square size={15} fill="currentColor" />
            </motion.button>
          ) : (
            <motion.button
              type="button"
              title="Assign task as Boss"
              disabled={!canSend}
              whileHover={canSend ? { scale: 1.05 } : undefined}
              whileTap={canSend ? { scale: 0.95 } : undefined}
              onClick={() => handleSend()}
              className={`rounded p-1 transition-colors ${
                canSend
                  ? "text-amber-300 hover:text-amber-200"
                  : "cursor-not-allowed text-zinc-700"
              }`}
            >
              <Send size={15} />
            </motion.button>
          )}
        </div>
        <p className="mt-1 text-center text-[10px] text-zinc-600">
          Enter to assign task · Shift+Enter for new line
        </p>
      </div>

      <MultiAgentInspectorModal
        workflow={inspectorWorkflow}
        onClose={() => setInspectorWorkflowId(null)}
      />
    </div>
  );
}

export default AiChat;
