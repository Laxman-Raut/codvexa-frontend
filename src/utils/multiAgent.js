export const AGENT_META = {
  user: {
    id: "user",
    name: "Boss (You)",
    role: "Boss",
    subtitle: "Assigns tasks & reviews output",
    badgeClass: "border-amber-400/30 bg-amber-500/15 text-amber-200",
    dotClass: "bg-amber-400",
    textClass: "text-amber-300",
    accentHex: "#fbbf24",
  },
  supervisor: {
    id: "supervisor",
    name: "Supervisor",
    role: "Manager",
    subtitle: "Assigns tasks & delivers result",
    badgeClass: "border-violet-400/30 bg-violet-500/15 text-violet-300",
    cardActiveClass:
      "border-violet-400/60 bg-violet-500/[0.09] shadow-[0_0_24px_rgba(167,139,250,0.18)]",
    cardDoneClass: "border-violet-400/25 bg-violet-500/[0.04]",
    dotClass: "bg-violet-400",
    textClass: "text-violet-300",
    accentHex: "#a78bfa",
  },
  planner: {
    id: "planner",
    name: "Planner",
    role: "Planner",
    subtitle: "Breaks down plan & tasks",
    badgeClass: "border-sky-400/30 bg-sky-500/15 text-sky-300",
    cardActiveClass:
      "border-sky-400/60 bg-sky-500/[0.09] shadow-[0_0_24px_rgba(56,189,248,0.18)]",
    cardDoneClass: "border-sky-400/25 bg-sky-500/[0.04]",
    dotClass: "bg-sky-400",
    textClass: "text-sky-300",
    accentHex: "#38bdf8",
  },
  executor: {
    id: "executor",
    name: "Executor",
    role: "Coder",
    subtitle: "Writes code & updates files",
    badgeClass: "border-emerald-400/30 bg-emerald-500/15 text-emerald-300",
    cardActiveClass:
      "border-emerald-400/60 bg-emerald-500/[0.09] shadow-[0_0_24px_rgba(52,211,153,0.18)]",
    cardDoneClass: "border-emerald-400/25 bg-emerald-500/[0.04]",
    dotClass: "bg-emerald-400",
    textClass: "text-emerald-300",
    accentHex: "#34d399",
  },
};

export const DOMAIN_BADGE_CLASS = {
  frontend: "border-sky-400/30 bg-sky-500/10 text-sky-300",
  backend: "border-amber-400/30 bg-amber-500/10 text-amber-300",
  database: "border-violet-400/30 bg-violet-500/10 text-violet-300",
  general: "border-zinc-500/30 bg-zinc-500/10 text-zinc-300",
};

const READ_TOOLS = new Set(["get_tree", "get_file"]);

const TOOL_OPERATION_EVENTS = new Set([
  "file_created",
  "file_updated",
  "file_deleted",
  "folder_created",
  "dependencies_installed",
  "tool_error",
]);

export const createInitialWorkflow = (id, prompt = "") => ({
  id,
  prompt,
  startedAt: Date.now(),
  finishedAt: null,
  status: "running",
  activeAgent: null,
  latestHandoff: null,
  agents: {
    supervisor: {
      status: "idle",
      task: "Ready",
      message: "Waiting for workflow to start",
      updatedAt: null,
    },
    planner: {
      status: "idle",
      task: "Standby",
      message: "Waiting for task from Supervisor",
      updatedAt: null,
    },
    executor: {
      status: "idle",
      task: "Standby",
      message: "Waiting for assigned plan",
      updatedAt: null,
    },
  },
  handoffs: [],
  plan: null,
  pendingTool: null,
  toolEvents: [],
  readOpsCount: 0,
  error: null,
});

export const applyWorkflowEvent = (workflow, event) => {
  if (!workflow || !event?.type) return workflow;

  const now = event.timestamp || Date.now();

  if (event.type === "start") {
    return {
      ...workflow,
      status: "running",
    };
  }

  if (event.type === "agent_status") {
    const agentKey = event.agent;
    if (!agentKey || !workflow.agents[agentKey]) return workflow;

    const nextAgents = {
      ...workflow.agents,
      [agentKey]: {
        status: event.status || "working",
        task: event.task || workflow.agents[agentKey].task,
        message: event.message || workflow.agents[agentKey].message,
        updatedAt: now,
      },
    };

    let nextActive = workflow.activeAgent;
    if (event.status === "working") {
      nextActive = agentKey;
    } else if (nextActive === agentKey && event.status !== "working") {
      const stillWorking = Object.entries(nextAgents).find(
        ([, val]) => val.status === "working"
      );
      nextActive = stillWorking ? stillWorking[0] : null;
    }

    return {
      ...workflow,
      status: event.status === "error" ? "error" : workflow.status,
      activeAgent: nextActive,
      agents: nextAgents,
      error: event.status === "error" ? event.message || workflow.error : workflow.error,
    };
  }

  if (event.type === "agent_handoff") {
    const handoffId =
      event.id || `${event.from}-${event.to}-${workflow.handoffs.length}-${now}`;
    const alreadyExists = workflow.handoffs.some((h) => h.id === handoffId);
    const entry = {
      id: handoffId,
      from: event.from || "supervisor",
      to: event.to || "executor",
      action: event.action || "deliver",
      label: event.label || "Delivered task",
      summary: event.summary || "",
      payload: event.payload || null,
      status: event.status || "delivered",
      timestamp: now,
    };

    const nextHandoffs = alreadyExists
      ? workflow.handoffs.map((h) => (h.id === handoffId ? entry : h))
      : [...workflow.handoffs, entry];

    return {
      ...workflow,
      latestHandoff: entry,
      handoffs: nextHandoffs,
    };
  }

  if (event.type === "plan_created") {
    return {
      ...workflow,
      plan: {
        projectType: event.projectType || "Project Plan",
        techStack: Array.isArray(event.techStack) ? event.techStack : [],
        tasks: Array.isArray(event.tasks) ? event.tasks : [],
      },
    };
  }

  if (event.type === "tool_start") {
    const isRead = READ_TOOLS.has(event.tool);
    const agentKey = event.agent || "executor";
    const activity = {
      get_tree: "Inspecting Project",
      get_file: "Inspecting Project",
      create_folder: "Creating Files",
      create_file: "Writing Code",
      update_file: "Updating Project",
      delete_file: "Removing File",
      install_dependencies: "Installing Dependencies",
    }[event.tool] || `Running ${event.tool || "Tool"}`;
    const target = event.args?.name || event.args?.fileId;
    const nextAgents = workflow.agents[agentKey]
      ? {
          ...workflow.agents,
          [agentKey]: {
            ...workflow.agents[agentKey],
            status: "working",
            task: activity,
            message: target ? `${activity}: ${target}` : activity,
            updatedAt: now,
          },
        }
      : workflow.agents;

    return {
      ...workflow,
      activeAgent: workflow.agents[agentKey] ? agentKey : workflow.activeAgent,
      agents: nextAgents,
      readOpsCount: isRead ? workflow.readOpsCount + 1 : workflow.readOpsCount,
      pendingTool: {
        tool: event.tool,
        args: event.args || {},
        isRead,
        startedAt: now,
      },
    };
  }

  if (TOOL_OPERATION_EVENTS.has(event.type)) {
    const toolItem = {
      id: `${event.type}-${workflow.toolEvents.length}-${now}`,
      eventType: event.type,
      data: event,
      timestamp: now,
    };

    return {
      ...workflow,
      pendingTool: null,
      toolEvents: [...workflow.toolEvents, toolItem],
    };
  }

  if (event.type === "tool_result") {
    return {
      ...workflow,
      pendingTool: null,
    };
  }

  if (event.type === "done") {
    const completedAgents = { ...workflow.agents };
    for (const key of Object.keys(completedAgents)) {
      if (
        completedAgents[key].status === "working" ||
        completedAgents[key].status === "waiting"
      ) {
        completedAgents[key] = {
          ...completedAgents[key],
          status: "completed",
          updatedAt: now,
        };
      }
    }

    return {
      ...workflow,
      status: "completed",
      activeAgent: null,
      pendingTool: null,
      finishedAt: now,
      agents: completedAgents,
    };
  }

  return workflow;
};

export const finalizeWorkflowFailure = (workflow, errorMessage, stopped = false) => {
  if (!workflow) return workflow;
  const now = Date.now();
  const nextAgents = { ...workflow.agents };

  for (const key of Object.keys(nextAgents)) {
    if (nextAgents[key].status === "working" || nextAgents[key].status === "waiting") {
      nextAgents[key] = {
        ...nextAgents[key],
        status: stopped ? "idle" : "error",
        message: stopped ? "Stopped by user" : errorMessage || "Execution failed",
        updatedAt: now,
      };
    }
  }

  return {
    ...workflow,
    status: stopped ? "stopped" : "error",
    activeAgent: null,
    pendingTool: null,
    finishedAt: now,
    error: stopped ? null : errorMessage || "Something went wrong.",
    agents: nextAgents,
  };
};

export const formatDuration = (startMs, endMs) => {
  const diff = Math.max(0, (endMs || Date.now()) - (startMs || Date.now()));
  const seconds = diff / 1000;
  if (seconds < 60) {
    return `${seconds.toFixed(1)}s`;
  }
  const mins = Math.floor(seconds / 60);
  const remSecs = Math.round(seconds % 60);
  return `${mins}m ${String(remSecs).padStart(2, "0")}s`;
};
