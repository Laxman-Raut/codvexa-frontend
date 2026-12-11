import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { motion, AnimatePresence } from "motion/react";
import {
  Workflow,
  ClipboardList,
  Code2,
  User,
  ArrowRight,
  ArrowDown,
  ArrowUp,
  CheckCircle2,
  Loader2,
  AlertCircle,
  ChevronDown,
  ChevronRight,
  Maximize2,
  X,
  FilePlus2,
  FilePen,
  FileMinus,
  FolderPlus,
  Check,
  Clock,
  Layers,
  GitBranch,
  Activity,
} from "lucide-react";
import {
  AGENT_META,
  DOMAIN_BADGE_CLASS,
  formatDuration,
} from "../utils/multiAgent";

const AGENT_ICON = {
  user: User,
  supervisor: Workflow,
  planner: ClipboardList,
  executor: Code2,
};

const TOOL_EVENT_META = {
  tool_start: {
    icon: Loader2,
    color: "text-zinc-300",
    spin: true,
    label: (data) => {
      const labels = {
        create_file: "Creating file…",
        create_folder: "Creating folder…",
        update_file: "Updating file…",
        delete_file: "Deleting file…",
        get_file: "Reading file…",
        get_tree: "Scanning tree…",
        install_dependencies: "Installing packages…",
      };
      return labels[data.tool] || `Running ${data.tool}…`;
    },
    detail: (data) => data.args?.name || data.args?.fileId || null,
  },
  folder_created: {
    icon: FolderPlus,
    color: "text-sky-400",
    label: () => "Created folder",
    detail: (data) => data.folder?.name || null,
  },
  file_created: {
    icon: FilePlus2,
    color: "text-emerald-400",
    label: () => "Created file",
    detail: (data) => data.file?.name || null,
  },
  file_updated: {
    icon: FilePen,
    color: "text-amber-400",
    label: () => "Updated file",
    detail: (data) => data.file?.name || null,
  },
  file_deleted: {
    icon: FileMinus,
    color: "text-red-400",
    label: () => "Deleted file",
    detail: (data) => data.file?.name || null,
  },
  dependencies_installed: {
    icon: Check,
    color: "text-emerald-400",
    label: () => "Installed dependencies",
    detail: (data) => data.packageManager || "npm",
  },
  tool_error: {
    icon: AlertCircle,
    color: "text-red-400",
    label: (data) => `Tool failed: ${data.tool || "unknown"}`,
    detail: (data) => data.error || null,
  },
};

export function AgentPill({ agentId, showRole = false, size = "sm" }) {
  const meta = AGENT_META[agentId] || AGENT_META.supervisor;
  const Icon = AGENT_ICON[agentId] || Workflow;
  const pad = size === "xs" ? "px-1.5 py-0.5 text-[10px]" : "px-2 py-0.5 text-[11px]";

  return (
    <span
      className={`inline-flex items-center gap-1 rounded-md border font-medium ${pad} ${meta.badgeClass}`}
    >
      <Icon size={size === "xs" ? 10 : 11} />
      <span>{meta.name}</span>
      {showRole && (
        <span className="opacity-70 font-normal">({meta.role})</span>
      )}
    </span>
  );
}

export function StatusChip({ status }) {
  if (status === "working") {
    return (
      <span className="inline-flex items-center gap-1 rounded-full bg-white/10 px-1.5 py-0.5 text-[9px] font-semibold uppercase tracking-wider text-white">
        <Loader2 size={9} className="animate-spin" />
        Working
      </span>
    );
  }
  if (status === "waiting") {
    return (
      <span className="inline-flex items-center gap-1 rounded-full bg-amber-500/15 px-1.5 py-0.5 text-[9px] font-semibold uppercase tracking-wider text-amber-300">
        <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-amber-400" />
        Active
      </span>
    );
  }
  if (status === "completed") {
    return (
      <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/15 px-1.5 py-0.5 text-[9px] font-semibold uppercase tracking-wider text-emerald-300">
        <CheckCircle2 size={9} />
        Done
      </span>
    );
  }
  if (status === "error") {
    return (
      <span className="inline-flex items-center gap-1 rounded-full bg-red-500/15 px-1.5 py-0.5 text-[9px] font-semibold uppercase tracking-wider text-red-300">
        <AlertCircle size={9} />
        Error
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1 rounded-full bg-white/[0.04] px-1.5 py-0.5 text-[9px] font-medium uppercase tracking-wider text-zinc-500">
      Idle
    </span>
  );
}

function AgentNodeCard({
  agentId,
  state,
  extraBadge,
  compact = false,
}) {
  const meta = AGENT_META[agentId];
  const Icon = AGENT_ICON[agentId];
  const status = state?.status || "idle";

  const borderClass =
    status === "working"
      ? meta.cardActiveClass
      : status === "waiting"
        ? "border-amber-400/35 bg-amber-500/[0.04]"
        : status === "error"
          ? "border-red-500/40 bg-red-500/[0.07]"
          : status === "completed"
            ? meta.cardDoneClass
            : "border-white/[0.07] bg-white/[0.02]";

  return (
    <motion.div
      layout
      className={`relative rounded-xl border transition-all duration-300 ${
        compact ? "p-2.5" : "p-3.5"
      } ${borderClass}`}
    >
      {status === "working" && (
        <motion.span
          className={`pointer-events-none absolute -right-1 -top-1 h-2.5 w-2.5 rounded-full ${meta.dotClass}`}
          animate={{ scale: [1, 1.45, 1], opacity: [0.9, 0.35, 0.9] }}
          transition={{ duration: 1.3, repeat: Infinity, ease: "easeInOut" }}
        />
      )}

      <div className="flex items-start justify-between gap-1.5">
        <div className="flex min-w-0 items-center gap-1.5">
          <div
            className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-lg border ${meta.badgeClass}`}
          >
            <Icon size={13} />
          </div>
          <div className="min-w-0">
            <div className="flex items-center gap-1">
              <span className="truncate text-xs font-semibold text-zinc-100">
                {meta.name}
              </span>
            </div>
            <p className="truncate text-[10px] text-zinc-500">{meta.role}</p>
          </div>
        </div>

        <StatusChip status={status} />
      </div>

      <p
        title={state?.message || meta.subtitle}
        className="mt-2 line-clamp-2 min-h-[28px] text-[11px] leading-snug text-zinc-400"
      >
        {state?.message || meta.subtitle}
      </p>

      {extraBadge && <div className="mt-1.5">{extraBadge}</div>}
    </motion.div>
  );
}

function DeliveryBranchLabel({
  direction,
  active,
  completed,
  fromName,
  toName,
  actionLabel,
  accentClass,
}) {
  const ArrowIcon = direction === "up" ? ArrowUp : ArrowDown;

  return (
    <div
      className={`inline-flex max-w-full items-center gap-1 rounded-full border px-2 py-0.5 text-[10px] font-medium backdrop-blur-sm transition-all ${
        active
          ? `${accentClass} shadow-sm`
          : completed
            ? "border-white/15 bg-[#15151a]/95 text-zinc-200"
            : "border-white/[0.07] bg-[#111115]/90 text-zinc-500"
      }`}
    >
      <ArrowIcon
        size={10}
        className={`shrink-0 ${active ? "animate-bounce" : ""}`}
      />
      <span className="truncate whitespace-nowrap">
        {fromName} → {toName}
      </span>
      {actionLabel && (
        <span className="hidden shrink-0 opacity-75 sm:inline">
          · {actionLabel}
        </span>
      )}
    </div>
  );
}

function AgentTopologyDiagram({ workflow, spacious = false }) {
  const { agents, handoffs, latestHandoff, plan, toolEvents } = workflow;

  const hasPlannerAssign = handoffs.some(
    (h) => h.from === "supervisor" && h.to === "planner"
  );
  const hasPlannerDeliver = handoffs.some(
    (h) => h.from === "planner" && h.to === "supervisor"
  );
  const hasExecutorAssign = handoffs.some(
    (h) => h.from === "supervisor" && h.to === "executor"
  );
  const hasExecutorDeliver = handoffs.some(
    (h) => h.from === "executor" && h.to === "supervisor"
  );
  const hasUserDeliver = handoffs.some(
    (h) => h.from === "supervisor" && h.to === "user"
  );

  const plannerBranchLatest = [...handoffs]
    .reverse()
    .find(
      (h) =>
        (h.from === "supervisor" && h.to === "planner") ||
        (h.from === "planner" && h.to === "supervisor")
    );

  const executorBranchLatest = [...handoffs]
    .reverse()
    .find(
      (h) =>
        (h.from === "supervisor" && h.to === "executor") ||
        (h.from === "executor" && h.to === "supervisor")
    );

  const plannerActive =
    agents.planner?.status === "working" ||
    (latestHandoff?.from === "supervisor" && latestHandoff?.to === "planner") ||
    (latestHandoff?.from === "planner" && latestHandoff?.to === "supervisor");

  const executorActive =
    agents.executor?.status === "working" ||
    (latestHandoff?.from === "supervisor" && latestHandoff?.to === "executor") ||
    (latestHandoff?.from === "executor" && latestHandoff?.to === "supervisor");

  const plannerDirection =
    plannerBranchLatest?.from === "planner" ? "up" : "down";
  const executorDirection =
    executorBranchLatest?.from === "executor" ? "up" : "down";

  const activeAgentKey = workflow.activeAgent;
  const activeAgentMeta = activeAgentKey ? AGENT_META[activeAgentKey] : null;
  const activeAgentState = activeAgentKey ? agents[activeAgentKey] : null;

  return (
    <div className="space-y-2.5">
      {/* User -> Supervisor -> User bar */}
      <div className="flex flex-wrap items-center justify-between gap-1.5 rounded-lg border border-white/[0.06] bg-white/[0.02] px-2.5 py-1.5 text-[10px]">
        <div className="flex items-center gap-1.5 text-zinc-300">
          <User size={11} className="text-amber-300" />
          <span className="font-medium text-amber-200">Boss (You)</span>
          <ArrowRight size={10} className="text-violet-400" />
          <span className="font-medium text-violet-300">Supervisor</span>
          <span className="text-zinc-500">· Task assigned</span>
        </div>

        <div
          className={`flex items-center gap-1.5 ${
            hasUserDeliver ? "text-emerald-300" : "text-zinc-600"
          }`}
        >
          <span>Supervisor</span>
          <ArrowRight size={10} />
          <span>Boss</span>
          {hasUserDeliver ? (
            <CheckCircle2 size={11} className="text-emerald-400" />
          ) : (
            <Clock size={10} />
          )}
        </div>
      </div>

      {/* Top Supervisor node */}
      <div className="mx-auto max-w-md">
        <AgentNodeCard
          agentId="supervisor"
          state={agents.supervisor}
          compact={!spacious}
          extraBadge={
            <div className="flex flex-wrap items-center gap-1.5 text-[10px] text-zinc-400">
              <span className="rounded bg-white/[0.05] px-1.5 py-0.5 text-zinc-300">
                Task: {agents.supervisor?.task || "Coordinating"}
              </span>
            </div>
          }
        />
      </div>

      {/* Animated Bidirectional Delivery Pipes */}
      <div className={`relative ${spacious ? "h-20" : "h-16"} w-full`}>
        <svg
          viewBox="0 0 400 80"
          preserveAspectRatio="none"
          className="h-full w-full"
          aria-hidden="true"
        >
          {/* Supervisor <-> Planner path */}
          <path
            d="M 165 4 C 165 36, 95 40, 95 76"
            fill="none"
            stroke={
              plannerActive
                ? "#38bdf8"
                : hasPlannerDeliver || hasPlannerAssign
                  ? "rgba(56, 189, 248, 0.45)"
                  : "rgba(255, 255, 255, 0.12)"
            }
            strokeWidth={plannerActive ? "2.5" : "1.8"}
            strokeDasharray={plannerActive ? "6 5" : hasPlannerAssign ? "none" : "4 4"}
          >
            {plannerActive && (
              <animate
                attributeName="stroke-dashoffset"
                from={plannerDirection === "down" ? "22" : "0"}
                to={plannerDirection === "down" ? "0" : "22"}
                dur="0.8s"
                repeatCount="indefinite"
              />
            )}
          </path>

          {/* Supervisor <-> Executor path */}
          <path
            d="M 235 4 C 235 36, 305 40, 305 76"
            fill="none"
            stroke={
              executorActive
                ? "#34d399"
                : hasExecutorDeliver || hasExecutorAssign
                  ? "rgba(52, 211, 153, 0.45)"
                  : "rgba(255, 255, 255, 0.12)"
            }
            strokeWidth={executorActive ? "2.5" : "1.8"}
            strokeDasharray={executorActive ? "6 5" : hasExecutorAssign ? "none" : "4 4"}
          >
            {executorActive && (
              <animate
                attributeName="stroke-dashoffset"
                from={executorDirection === "down" ? "22" : "0"}
                to={executorDirection === "down" ? "0" : "22"}
                dur="0.8s"
                repeatCount="indefinite"
              />
            )}
          </path>

          {/* Animated packet dot on Planner branch */}
          {plannerActive && (
            <circle r="4" fill="#38bdf8">
              <animateMotion
                dur="1.15s"
                repeatCount="indefinite"
                path={
                  plannerDirection === "down"
                    ? "M 165 4 C 165 36, 95 40, 95 76"
                    : "M 95 76 C 95 40, 165 36, 165 4"
                }
              />
            </circle>
          )}

          {/* Animated packet dot on Executor branch */}
          {executorActive && (
            <circle r="4" fill="#34d399">
              <animateMotion
                dur="1.15s"
                repeatCount="indefinite"
                path={
                  executorDirection === "down"
                    ? "M 235 4 C 235 36, 305 40, 305 76"
                    : "M 305 76 C 305 40, 235 36, 235 4"
                }
              />
            </circle>
          )}
        </svg>

        {/* Branch labels overlaid on the connector paths */}
        <div className="pointer-events-none absolute inset-0 grid grid-cols-2 items-center px-1">
          <div className="flex justify-center">
            <DeliveryBranchLabel
              direction={plannerDirection}
              active={plannerActive}
              completed={hasPlannerDeliver}
              fromName={
                plannerDirection === "up" ? "Planner" : "Supervisor"
              }
              toName={plannerDirection === "up" ? "Supervisor" : "Planner"}
              actionLabel={
                plannerDirection === "up"
                  ? "Plan"
                  : hasPlannerAssign
                    ? "Plan task"
                    : null
              }
              accentClass="border-sky-400/50 bg-sky-500/20 text-sky-200"
            />
          </div>

          <div className="flex justify-center">
            <DeliveryBranchLabel
              direction={executorDirection}
              active={executorActive}
              completed={hasExecutorDeliver}
              fromName={
                executorDirection === "up" ? "Executor" : "Supervisor"
              }
              toName={
                executorDirection === "up" ? "Supervisor" : "Executor"
              }
              actionLabel={
                executorDirection === "up"
                  ? "Code"
                  : hasExecutorAssign
                    ? "Code task"
                    : null
              }
              accentClass="border-emerald-400/50 bg-emerald-500/20 text-emerald-200"
            />
          </div>
        </div>
      </div>

      {/* Bottom row: Planner & Executor */}
      <div className="grid grid-cols-2 gap-2.5">
        <AgentNodeCard
          agentId="planner"
          state={agents.planner}
          compact={!spacious}
          extraBadge={
            plan?.tasks?.length ? (
              <span className="inline-flex items-center gap-1 rounded border border-sky-400/25 bg-sky-500/10 px-1.5 py-0.5 text-[10px] font-medium text-sky-300">
                <Layers size={10} />
                {plan.tasks.length} task{plan.tasks.length === 1 ? "" : "s"}
              </span>
            ) : null
          }
        />

        <AgentNodeCard
          agentId="executor"
          state={agents.executor}
          compact={!spacious}
          extraBadge={
            toolEvents.length > 0 ? (
              <span className="inline-flex items-center gap-1 rounded border border-emerald-400/25 bg-emerald-500/10 px-1.5 py-0.5 text-[10px] font-medium text-emerald-300">
                <Code2 size={10} />
                {toolEvents.length} action{toolEvents.length === 1 ? "" : "s"}
              </span>
            ) : null
          }
        />
      </div>

      {/* Live "Who is working & delivering to whom" status banner */}
      <div className="rounded-lg border border-white/[0.07] bg-[#141418] px-2.5 py-2 text-[11px]">
        {workflow.status === "running" && activeAgentMeta ? (
          <div className="space-y-1">
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="text-[10px] font-semibold uppercase tracking-wider text-zinc-500">
                Working:
              </span>
              <AgentPill agentId={activeAgentKey} showRole size="xs" />
              <span className="truncate text-zinc-300">
                {activeAgentState?.message}
              </span>
            </div>
            {latestHandoff && (
              <div className="flex flex-wrap items-center gap-1.5 border-t border-white/[0.05] pt-1">
                <span className="text-[10px] font-semibold uppercase tracking-wider text-zinc-500">
                  Delivery:
                </span>
                <AgentPill agentId={latestHandoff.from} size="xs" />
                <ArrowRight size={10} className="text-zinc-500" />
                <AgentPill agentId={latestHandoff.to} size="xs" />
                <span className="truncate text-zinc-400">
                  {latestHandoff.label}
                </span>
              </div>
            )}
          </div>
        ) : workflow.status === "completed" ? (
          <div className="flex flex-wrap items-center gap-1 text-[10px] text-zinc-400">
            <span className="font-semibold text-emerald-300">Delivered:</span>
            <span className="text-amber-200">Boss</span>
            <ArrowRight size={10} className="text-zinc-600" />
            <span className="text-violet-300">Supervisor</span>
            <ArrowRight size={10} className="text-zinc-600" />
            <span className="text-sky-300">Planner</span>
            <ArrowRight size={10} className="text-zinc-600" />
            <span className="text-violet-300">Supervisor</span>
            <ArrowRight size={10} className="text-zinc-600" />
            <span className="text-emerald-300">Executor</span>
            <ArrowRight size={10} className="text-zinc-600" />
            <span className="text-violet-300">Supervisor</span>
            <ArrowRight size={10} className="text-zinc-600" />
            <span className="text-amber-200">Boss</span>
          </div>
        ) : workflow.status === "error" ? (
          <div className="flex items-center gap-1.5 text-red-300">
            <AlertCircle size={12} className="shrink-0" />
            <span className="truncate">
              {workflow.error || "An agent encountered an error."}
            </span>
          </div>
        ) : (
          <div className="text-zinc-500">Workflow stopped by user.</div>
        )}
      </div>
    </div>
  );
}

export function HandoffTimeline({ handoffs, startedAt }) {
  if (!handoffs.length) {
    return (
      <div className="py-4 text-center text-[11px] text-zinc-500">
        Waiting for agent assignments and deliveries...
      </div>
    );
  }

  return (
    <div className="space-y-1.5">
      {handoffs.map((item, index) => {
        const offset = formatDuration(startedAt, item.timestamp);
        const actionStyle =
          item.action === "assign"
            ? "border-violet-400/30 bg-violet-500/10 text-violet-300"
            : item.action === "deliver"
              ? "border-emerald-400/30 bg-emerald-500/10 text-emerald-300"
              : "border-zinc-500/30 bg-zinc-500/10 text-zinc-300";

        return (
          <motion.div
            key={item.id}
            initial={{ opacity: 0, y: 4 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.16 }}
            className="rounded-lg border border-white/[0.06] bg-white/[0.02] p-2"
          >
            <div className="flex flex-wrap items-center justify-between gap-1.5">
              <div className="flex flex-wrap items-center gap-1">
                <span className="font-mono text-[10px] text-zinc-600">
                  #{index + 1}
                </span>
                <AgentPill agentId={item.from} size="xs" />
                <ArrowRight size={10} className="text-zinc-500" />
                <AgentPill agentId={item.to} size="xs" />
              </div>

              <div className="flex items-center gap-1.5">
                <span
                  className={`rounded border px-1.5 py-0.5 text-[9px] font-semibold uppercase tracking-wide ${actionStyle}`}
                >
                  {item.action}
                </span>
                <span className="font-mono text-[10px] text-zinc-500">
                  +{offset}
                </span>
              </div>
            </div>

            <div className="mt-1 text-[11px] font-medium text-zinc-200">
              {item.label}
            </div>
            {item.summary && (
              <p className="mt-0.5 text-[10px] leading-relaxed text-zinc-400">
                {item.summary}
              </p>
            )}
          </motion.div>
        );
      })}
    </div>
  );
}

export function PlanViewer({ plan, plannerStatus = "idle" }) {
  if (!plan) {
    const emptyPlanMessage =
      plannerStatus === "working"
        ? "Planner Agent is designing the task breakdown..."
        : plannerStatus === "waiting"
          ? "Planner Agent is waiting for a task assignment."
          : plannerStatus === "completed"
            ? "Planning finished without a task breakdown."
            : plannerStatus === "error"
              ? "Planner Agent could not complete the plan."
              : "The plan will appear here when planning starts.";

    return (
      <div className="py-4 text-center text-[11px] text-zinc-500">
        {emptyPlanMessage}
      </div>
    );
  }

  return (
    <div className="space-y-2.5">
      <div className="rounded-lg border border-sky-400/20 bg-sky-500/[0.05] p-2.5">
        <div className="flex items-center justify-between gap-2">
          <span className="text-[11px] font-semibold text-sky-200">
            {plan.projectType || "Execution Plan"}
          </span>
          <span className="text-[10px] text-sky-300/80">
            {plan.tasks?.length || 0} tasks
          </span>
        </div>

        {Array.isArray(plan.techStack) && plan.techStack.length > 0 && (
          <div className="mt-1.5 flex flex-wrap gap-1">
            {plan.techStack.map((tech) => (
              <span
                key={tech}
                className="rounded border border-white/[0.08] bg-black/30 px-1.5 py-0.5 text-[10px] text-zinc-300"
              >
                {tech}
              </span>
            ))}
          </div>
        )}
      </div>

      <div className="space-y-1.5">
        {(plan.tasks || []).map((task, idx) => {
          const domainStyle =
            DOMAIN_BADGE_CLASS[task.agent] || DOMAIN_BADGE_CLASS.general;
          return (
            <div
              key={task.id ?? idx}
              className="rounded-lg border border-white/[0.06] bg-white/[0.02] p-2"
            >
              <div className="flex items-start justify-between gap-2">
                <div className="flex items-center gap-1.5">
                  <span className="flex h-4 w-4 shrink-0 items-center justify-center rounded bg-sky-500/15 font-mono text-[10px] font-semibold text-sky-300">
                    {task.id ?? idx + 1}
                  </span>
                  <span className="text-[11px] font-medium text-zinc-200">
                    {task.title}
                  </span>
                </div>
                <span
                  className={`shrink-0 rounded border px-1.5 py-0.5 text-[9px] uppercase tracking-wider ${domainStyle}`}
                >
                  {task.agent || "general"}
                </span>
              </div>

              {task.description && (
                <p className="mt-1 pl-5 text-[10px] leading-relaxed text-zinc-400">
                  {task.description}
                </p>
              )}

              {Array.isArray(task.dependsOn) && task.dependsOn.length > 0 && (
                <div className="mt-1.5 flex items-center gap-1 pl-5 text-[10px] text-zinc-500">
                  <GitBranch size={10} />
                  <span>Depends on: #{task.dependsOn.join(", #")}</span>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}

function ToolBadgeItem({ eventType, data }) {
  const meta = TOOL_EVENT_META[eventType];
  if (!meta) return null;

  const Icon = meta.icon;
  const label = typeof meta.label === "function" ? meta.label(data) : meta.label;
  const detail = typeof meta.detail === "function" ? meta.detail(data) : null;

  return (
    <div className="flex items-center justify-between gap-2 rounded-md border border-white/[0.07] bg-white/[0.03] px-2.5 py-1.5 text-[11px]">
      <div className="flex min-w-0 items-center gap-2">
        <Icon
          size={12}
          className={`shrink-0 ${meta.color} ${meta.spin ? "animate-spin" : ""}`}
        />
        <span className={`font-medium ${meta.color}`}>{label}</span>
        {detail && (
          <span className="truncate font-mono text-zinc-400">{detail}</span>
        )}
      </div>
      <span className="shrink-0 text-[9px] uppercase tracking-wider text-emerald-400/70">
        Coder
      </span>
    </div>
  );
}

export function CoderActionsViewer({ toolEvents, pendingTool, readOpsCount }) {
  return (
    <div className="space-y-1.5">
      {readOpsCount > 0 && (
        <div className="flex items-center justify-between rounded-md border border-white/[0.05] bg-white/[0.02] px-2.5 py-1 text-[10px] text-zinc-500">
          <span>Workspace inspection reads</span>
          <span className="font-mono text-zinc-400">{readOpsCount} read(s)</span>
        </div>
      )}

      {pendingTool && (
        <ToolBadgeItem eventType="tool_start" data={pendingTool} />
      )}

      {toolEvents.length > 0 ? (
        toolEvents.map((ev) => (
          <ToolBadgeItem
            key={ev.id}
            eventType={ev.eventType}
            data={ev.data}
          />
        ))
      ) : !pendingTool ? (
        <div className="py-4 text-center text-[11px] text-zinc-500">
          No workspace file changes recorded yet.
        </div>
      ) : null}
    </div>
  );
}

export function MultiAgentTeamPreview() {
  return (
    <div className="w-full rounded-xl border border-white/[0.08] bg-[#131317]/80 p-3 backdrop-blur-md">
      <div className="mb-2.5 flex items-center justify-between">
        <span className="flex items-center gap-1.5 text-[11px] font-semibold text-zinc-200">
          <Activity size={12} className="text-violet-400" />
          Multi-Agent Collaboration
        </span>
        <span className="rounded-full border border-emerald-400/25 bg-emerald-500/10 px-2 py-0.5 text-[9px] font-medium text-emerald-300">
          3 Agents Ready
        </span>
      </div>

      <div className="space-y-2">
        <div className="flex items-center justify-between gap-2 rounded-lg border border-violet-400/25 bg-violet-500/[0.06] px-2.5 py-2">
          <div className="flex items-center gap-2">
            <Workflow size={13} className="text-violet-300" />
            <div>
              <div className="text-[11px] font-semibold text-zinc-100">
                Supervisor <span className="font-normal text-violet-300">(Manager)</span>
              </div>
              <div className="text-[10px] text-zinc-400">
                Assigns tasks & verifies delivery
              </div>
            </div>
          </div>
          <span className="text-[10px] text-violet-300">Orchestrator</span>
        </div>

        <div className="flex items-center justify-around text-[10px] text-zinc-500">
          <span className="flex items-center gap-1 text-sky-300/80">
            <ArrowDown size={10} /> Assigns plan
          </span>
          <span className="flex items-center gap-1 text-emerald-300/80">
            <ArrowDown size={10} /> Assigns code
          </span>
        </div>

        <div className="grid grid-cols-2 gap-2">
          <div className="rounded-lg border border-sky-400/25 bg-sky-500/[0.06] p-2">
            <div className="flex items-center gap-1.5 text-[11px] font-semibold text-zinc-100">
              <ClipboardList size={12} className="text-sky-300" />
              <span>Planner</span>
            </div>
            <div className="mt-0.5 text-[10px] text-zinc-400">
              Plans tasks & stack
            </div>
          </div>

          <div className="rounded-lg border border-emerald-400/25 bg-emerald-500/[0.06] p-2">
            <div className="flex items-center gap-1.5 text-[11px] font-semibold text-zinc-100">
              <Code2 size={12} className="text-emerald-300" />
              <span>Executor</span>
            </div>
            <div className="mt-0.5 text-[10px] text-zinc-400">
              Coder · writes files
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export function MultiAgentInspectorModal({ workflow, onClose }) {
  const [now, setNow] = useState(() => Date.now());

  useEffect(() => {
    if (!workflow || workflow.status !== "running") return;
    const timer = setInterval(() => setNow(Date.now()), 200);
    return () => clearInterval(timer);
  }, [workflow]);

  useEffect(() => {
    if (!workflow) return;
    const onKeyDown = (e) => {
      if (e.key === "Escape") onClose?.();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [workflow, onClose]);

  const elapsed = workflow
    ? formatDuration(workflow.startedAt, workflow.finishedAt || now)
    : "0.0s";

  return createPortal(
    <AnimatePresence>
      {workflow && (
        <motion.div
          key="multi-agent-inspector-backdrop"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm"
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: 10 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 10 }}
            transition={{ duration: 0.18 }}
            onClick={(e) => e.stopPropagation()}
            className="flex max-h-[90vh] w-full max-w-4xl flex-col overflow-hidden rounded-2xl border border-white/[0.1] bg-[#101014] shadow-2xl"
          >
            {/* Modal Header */}
            <div className="flex items-center justify-between border-b border-white/[0.07] bg-[#141419] px-5 py-3.5">
              <div className="min-w-0">
                <div className="flex items-center gap-2">
                  <Workflow size={16} className="text-violet-400" />
                  <h2 className="text-sm font-semibold text-white">
                    Multi-Agent Execution Inspector
                  </h2>
                  <span className="rounded-full border border-white/10 bg-white/[0.04] px-2 py-0.5 font-mono text-[10px] text-zinc-300">
                    {elapsed}
                  </span>
                </div>
                {workflow.prompt && (
                  <p className="mt-0.5 truncate text-xs text-zinc-400">
                    Prompt: {workflow.prompt}
                  </p>
                )}
              </div>

              <button
                type="button"
                onClick={onClose}
                className="rounded-lg p-1.5 text-zinc-400 transition-colors hover:bg-white/10 hover:text-white"
              >
                <X size={16} />
              </button>
            </div>

            {/* Modal Body */}
            <div className="grid flex-1 gap-4 overflow-y-auto p-5 md:grid-cols-2">
              <div className="space-y-4">
                <div className="rounded-xl border border-white/[0.07] bg-[#0c0c10] p-4">
                  <h3 className="mb-3 text-xs font-semibold uppercase tracking-wider text-zinc-400">
                    Live Agent Flow & Delivery Graph
                  </h3>
                  <AgentTopologyDiagram workflow={workflow} spacious />
                </div>

                <div className="rounded-xl border border-white/[0.07] bg-[#0c0c10] p-4">
                  <h3 className="mb-3 text-xs font-semibold uppercase tracking-wider text-zinc-400">
                    Executor Workspace Actions ({workflow.toolEvents.length})
                  </h3>
                  <CoderActionsViewer
                    toolEvents={workflow.toolEvents}
                    pendingTool={workflow.pendingTool}
                    readOpsCount={workflow.readOpsCount}
                  />
                </div>
              </div>

              <div className="space-y-4">
                <div className="rounded-xl border border-white/[0.07] bg-[#0c0c10] p-4">
                  <h3 className="mb-3 text-xs font-semibold uppercase tracking-wider text-zinc-400">
                    Agent Deliveries & Task Handoffs ({workflow.handoffs.length})
                  </h3>
                  <HandoffTimeline
                    handoffs={workflow.handoffs}
                    startedAt={workflow.startedAt}
                  />
                </div>

                <div className="rounded-xl border border-white/[0.07] bg-[#0c0c10] p-4">
                  <h3 className="mb-3 text-xs font-semibold uppercase tracking-wider text-zinc-400">
                    Planner Task Breakdown
                  </h3>
                  <PlanViewer
                    plan={workflow.plan}
                    plannerStatus={workflow.agents?.planner?.status}
                  />
                </div>
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>,
    document.body
  );
}

function MultiAgentFlow({ workflow, onOpenInspector }) {
  const [expanded, setExpanded] = useState(true);
  const [activeTab, setActiveTab] = useState("graph");
  const [now, setNow] = useState(() => Date.now());

  useEffect(() => {
    if (!workflow || workflow.status !== "running") return;
    const timer = setInterval(() => setNow(Date.now()), 200);
    return () => clearInterval(timer);
  }, [workflow]);

  if (!workflow) return null;

  const isRunning = workflow.status === "running";
  const elapsed = formatDuration(
    workflow.startedAt,
    workflow.finishedAt || now
  );
  const activeAgentMeta = workflow.activeAgent
    ? AGENT_META[workflow.activeAgent]
    : null;

  const tabs = [
    { id: "graph", label: "Flow" },
    { id: "handoffs", label: `Deliveries (${workflow.handoffs.length})` },
    { id: "plan", label: `Plan (${workflow.plan?.tasks?.length || 0})` },
    {
      id: "coder",
      label: `Coder (${workflow.toolEvents.length + (workflow.pendingTool ? 1 : 0)})`,
    },
  ];

  return (
    <motion.div
      initial={{ opacity: 0, y: 6 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.2 }}
      className="overflow-hidden rounded-xl border border-white/[0.09] bg-[#121216]/95 shadow-lg shadow-black/30 backdrop-blur-md"
    >
      {/* Card Header */}
      <div className="flex items-center justify-between gap-2 border-b border-white/[0.06] bg-white/[0.02] px-2.5 py-2">
        <button
          type="button"
          onClick={() => setExpanded((v) => !v)}
          className="flex min-w-0 flex-1 items-center gap-1.5 text-left"
        >
          {expanded ? (
            <ChevronDown size={13} className="shrink-0 text-zinc-500" />
          ) : (
            <ChevronRight size={13} className="shrink-0 text-zinc-500" />
          )}

          {isRunning ? (
            <Loader2 size={13} className="shrink-0 animate-spin text-sky-400" />
          ) : workflow.status === "completed" ? (
            <CheckCircle2 size={13} className="shrink-0 text-emerald-400" />
          ) : workflow.status === "error" ? (
            <AlertCircle size={13} className="shrink-0 text-red-400" />
          ) : (
            <Workflow size={13} className="shrink-0 text-zinc-400" />
          )}

          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-1.5">
              <span className="truncate text-[11px] font-semibold text-zinc-200">
                {isRunning
                  ? activeAgentMeta
                    ? `${activeAgentMeta.name} (${activeAgentMeta.role}) working`
                    : "Workflow in progress"
                  : workflow.status === "completed"
                    ? "Multi-Agent Pipeline Complete"
                    : workflow.status === "error"
                      ? "Pipeline Interrupted"
                      : "Pipeline Stopped"}
              </span>
            </div>
            {!expanded && workflow.latestHandoff && (
              <div className="truncate text-[10px] text-zinc-500">
                {AGENT_META[workflow.latestHandoff.from]?.name} →{" "}
                {AGENT_META[workflow.latestHandoff.to]?.name}:{" "}
                {workflow.latestHandoff.label}
              </div>
            )}
          </div>
        </button>

        <div className="flex shrink-0 items-center gap-1.5">
          <span className="rounded bg-white/[0.04] px-1.5 py-0.5 font-mono text-[10px] text-zinc-400">
            {elapsed}
          </span>
          {onOpenInspector && (
            <button
              type="button"
              onClick={() => onOpenInspector(workflow)}
              title="Open full multi-agent inspector"
              className="rounded p-1 text-zinc-500 transition-colors hover:bg-white/10 hover:text-white"
            >
              <Maximize2 size={12} />
            </button>
          )}
        </div>
      </div>

      {/* Card Body */}
      <AnimatePresence initial={false}>
        {expanded && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.18 }}
            className="overflow-hidden"
          >
            {/* Sub-navigation Tabs */}
            <div className="flex items-center gap-1 border-b border-white/[0.05] bg-black/20 px-2 py-1.5">
              {tabs.map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveTab(tab.id)}
                  className={`rounded-md px-2 py-1 text-[10px] font-medium transition-colors ${
                    activeTab === tab.id
                      ? "bg-white/10 text-white"
                      : "text-zinc-500 hover:bg-white/[0.04] hover:text-zinc-300"
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            <div className="p-2.5">
              {activeTab === "graph" && (
                <AgentTopologyDiagram workflow={workflow} />
              )}
              {activeTab === "handoffs" && (
                <HandoffTimeline
                  handoffs={workflow.handoffs}
                  startedAt={workflow.startedAt}
                />
              )}
              {activeTab === "plan" && (
                <PlanViewer
                  plan={workflow.plan}
                  plannerStatus={workflow.agents?.planner?.status}
                />
              )}
              {activeTab === "coder" && (
                <CoderActionsViewer
                  toolEvents={workflow.toolEvents}
                  pendingTool={workflow.pendingTool}
                  readOpsCount={workflow.readOpsCount}
                />
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}

export default MultiAgentFlow;
