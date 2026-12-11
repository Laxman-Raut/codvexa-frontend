import { motion } from "motion/react";
import {
  Crown,
  Workflow,
  ClipboardList,
  Code2,
  ArrowRight,
  CheckCircle2,
  Loader2,
  AlertCircle,
  Settings,
} from "lucide-react";
import { AGENT_META } from "../utils/multiAgent";

const CONDUITS = {
  "user->supervisor": {
    path: "M 188 175 L 262 206",
    motionPath: "M 188 175 L 262 206",
    color: "#fbbf24",
    reverse: false,
  },
  "supervisor->user": {
    path: "M 188 175 L 262 206",
    motionPath: "M 262 206 L 188 175",
    color: "#34d399",
    reverse: true,
  },
  "supervisor->planner": {
    path: "M 310 205 L 424 159",
    motionPath: "M 310 205 L 424 159",
    color: "#38bdf8",
    reverse: false,
  },
  "planner->supervisor": {
    path: "M 310 205 L 424 159",
    motionPath: "M 424 159 L 310 205",
    color: "#a78bfa",
    reverse: true,
  },
  "supervisor->executor": {
    path: "M 310 223 L 395 248",
    motionPath: "M 310 223 L 395 248",
    color: "#34d399",
    reverse: false,
  },
  "executor->supervisor": {
    path: "M 310 223 L 395 248",
    motionPath: "M 395 248 L 310 223",
    color: "#a78bfa",
    reverse: true,
  },
};

function IsometricStation({
  cx,
  cy,
  accent,
  isWorking,
  isDone,
  isError,
  isSelected,
  hasDualMonitor = false,
  hasGear = false,
  isBoss = false,
  onClick,
  ariaLabel,
}) {
  const glowOpacity = isWorking ? 0.55 : isSelected ? 0.38 : isDone ? 0.25 : 0.12;
  const screenColor = isError
    ? "#f87171"
    : isWorking || isDone
      ? accent
      : "#475569";

  return (
    <g
      onClick={onClick}
      className="cursor-pointer"
      role="button"
      tabIndex={0}
      aria-label={ariaLabel}
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          onClick?.();
        }
      }}
    >
      {/* Floor underglow */}
      <ellipse
        cx={cx}
        cy={cy + 8}
        rx={isWorking ? 48 : 42}
        ry={isWorking ? 24 : 21}
        fill={isError ? "#ef4444" : accent}
        opacity={glowOpacity}
      >
        {isWorking && (
          <animate
            attributeName="opacity"
            values="0.28;0.65;0.28"
            dur="1.6s"
            repeatCount="indefinite"
          />
        )}
      </ellipse>

      {/* Selection ring */}
      {isSelected && (
        <ellipse
          cx={cx}
          cy={cy + 8}
          rx={47}
          ry={23}
          fill="none"
          stroke={accent}
          strokeWidth="1.4"
          strokeDasharray="4 3"
          opacity="0.85"
        />
      )}

      {/* Isometric chair behind/side */}
      <g transform={`translate(${cx - 12}, ${cy - 4})`}>
        <ellipse cx="0" cy="11" rx="7" ry="4" fill="#18181f" stroke="#2f3242" strokeWidth="1" />
        <path
          d="M -5 9 L -5 -2 Q 0 -6 5 -2 L 5 9 Z"
          fill="#222533"
          stroke="#3b4057"
          strokeWidth="1"
        />
      </g>

      {/* Seated Person (Boss / Employee) */}
      <g transform={`translate(${cx - 10}, ${cy - 8})`}>
        <animateTransform
          attributeName="transform"
          type="translate"
          values={
            isWorking
              ? `${cx - 10} ${cy - 8}; ${cx - 10} ${cy - 10.5}; ${cx - 10} ${cy - 8}`
              : `${cx - 10} ${cy - 8}; ${cx - 10} ${cy - 8.8}; ${cx - 10} ${cy - 8}`
          }
          dur={isWorking ? "0.65s" : "3.2s"}
          repeatCount="indefinite"
        />
        {/* Shoulders / Torso */}
        <path
          d="M -7 12 C -7 4, 7 4, 7 12 Z"
          fill={isBoss ? "#f59e0b" : accent}
          opacity="0.9"
        />
        {/* Shirt collar detail */}
        <path d="M -2.5 6 L 0 9 L 2.5 6" fill="#0f1118" opacity="0.55" />
        {/* Head */}
        <circle cx="0" cy="0" r="5.2" fill="#f3d2b3" />
        {/* Hair / Cap */}
        <path
          d="M -5.2 -0.5 C -5.2 -5.5, 5.2 -5.5, 5.2 -0.5 C 3.5 -2.5, -3.5 -2.5, -5.2 -0.5 Z"
          fill={isBoss ? "#27272a" : "#1e293b"}
        />
        {isBoss && (
          <path
            d="M -3.5 -4.8 L -2 -7.2 L 0 -5.4 L 2 -7.2 L 3.5 -4.8"
            fill="none"
            stroke="#fbbf24"
            strokeWidth="1.2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        )}
      </g>

      {/* Isometric Desk */}
      <g transform={`translate(${cx + 2}, ${cy})`}>
        {/* Desk legs */}
        <line x1="-22" y1="6" x2="-22" y2="18" stroke="#2c3142" strokeWidth="2.2" />
        <line x1="22" y1="6" x2="22" y2="18" stroke="#2c3142" strokeWidth="2.2" />
        <line x1="0" y1="16" x2="0" y2="27" stroke="#242838" strokeWidth="2.2" />

        {/* Desk top face */}
        <polygon
          points="0,-11 26,2 0,15 -26,2"
          fill="#222636"
          stroke={isWorking ? accent : "#3f465e"}
          strokeWidth="1.2"
        />
        {/* Desk front-left thickness */}
        <polygon points="-26,2 0,15 0,19 -26,6" fill="#171a26" />
        {/* Desk front-right thickness */}
        <polygon points="0,15 26,2 26,6 0,19" fill="#1b1f2d" />

        {/* Keyboard / console pad */}
        <polygon
          points="-2,2 8,7 2,10 -8,5"
          fill="#11131c"
          stroke={accent}
          strokeWidth="0.6"
          opacity="0.85"
        />

        {/* Primary Monitor */}
        <g transform="translate(8, -5)">
          <line x1="0" y1="5" x2="0" y2="9" stroke="#64748b" strokeWidth="1.8" />
          <polygon
            points="-9,-10 9,-1 9,9 -9,0"
            fill="#0d111a"
            stroke={screenColor}
            strokeWidth="1.2"
          />
          <polygon
            points="-7.5,-7.5 7.5,0 7.5,6.8 -7.5,-0.7"
            fill={screenColor}
            opacity={isWorking ? 0.35 : 0.16}
          />
          {/* Animated screen code/plan bars */}
          <line
            x1="-5.5"
            y1="-4"
            x2="4.5"
            y2="1"
            stroke={screenColor}
            strokeWidth="1.1"
            opacity={isWorking ? 0.95 : 0.5}
          />
          <line
            x1="-5.5"
            y1="-1.5"
            x2="2.5"
            y2="2.5"
            stroke="#e2e8f0"
            strokeWidth="1"
            opacity={isWorking ? 0.8 : 0.35}
          />
        </g>

        {/* Secondary Monitor (for Executor / Planner) */}
        {hasDualMonitor && (
          <g transform="translate(-8, -11)">
            <line x1="0" y1="5" x2="0" y2="8" stroke="#64748b" strokeWidth="1.5" />
            <polygon
              points="-7,-8 7,-1 7,7 -7,0"
              fill="#0d111a"
              stroke={screenColor}
              strokeWidth="1"
            />
            <polygon
              points="-5.5,-5.8 5.5,-0.3 5.5,5.2 -5.5,-0.3"
              fill={screenColor}
              opacity={isWorking ? 0.32 : 0.14}
            />
          </g>
        )}

        {/* Active Gear Badge on Executor Desk */}
        {hasGear && isWorking && (
          <g transform="translate(-18, -14)">
            <circle cx="0" cy="0" r="7" fill="#091512" stroke="#34d399" strokeWidth="1" />
            <foreignObject x="-5" y="-5" width="10" height="10">
              <div className="flex h-full w-full items-center justify-center text-emerald-400">
                <Settings size={9} className="animate-spin" />
              </div>
            </foreignObject>
          </g>
        )}
      </g>
    </g>
  );
}

function FloatingDeskBadge({
  style,
  icon: Icon,
  title,
  statusText,
  statusTone,
  isSelected,
  onClick,
}) {
  const toneClasses = {
    working: "border-white/30 bg-[#141722]/95 text-white shadow-lg",
    waiting: "border-violet-400/40 bg-[#171326]/95 text-violet-200",
    done: "border-emerald-400/40 bg-[#0f1d19]/95 text-emerald-200",
    error: "border-red-400/50 bg-[#241215]/95 text-red-200",
    bossActive: "border-amber-400/50 bg-[#221b10]/95 text-amber-200",
    idle: "border-white/10 bg-[#11131b]/90 text-zinc-400",
  };

  return (
    <button
      type="button"
      onClick={onClick}
      style={style}
      className={`absolute z-10 -translate-x-1/2 -translate-y-1/2 rounded-lg border px-2 py-1 text-left backdrop-blur-md transition-all hover:scale-[1.03] ${
        toneClasses[statusTone] || toneClasses.idle
      } ${isSelected ? "ring-1 ring-white/50" : ""}`}
    >
      <div className="flex items-center gap-1 whitespace-nowrap text-[9px] font-bold tracking-wider uppercase">
        <Icon size={10} className="shrink-0" />
        <span>{title}</span>
      </div>
      <div className="mt-0.5 flex items-center gap-1 whitespace-nowrap text-[9px] font-medium opacity-90">
        {statusTone === "working" && (
          <Loader2 size={8} className="shrink-0 animate-spin" />
        )}
        {statusTone === "done" && (
          <CheckCircle2 size={8} className="shrink-0 text-emerald-400" />
        )}
        {statusTone === "error" && (
          <AlertCircle size={8} className="shrink-0 text-red-400" />
        )}
        <span className="max-w-[116px] truncate">{statusText}</span>
      </div>
    </button>
  );
}

function IsometricOffice({
  workflow,
  selectedStation,
  onSelectStation,
  overrideHandoff = null,
}) {
  const agents = workflow?.agents || {};
  const handoffs = workflow?.handoffs || [];
  const activeHandoff = overrideHandoff || workflow?.latestHandoff || null;
  const workflowStatus = workflow?.status || "idle";

  const rawSup = agents.supervisor || { status: "idle", task: "Ready" };
  const rawPlan = agents.planner || { status: "idle", task: "Ready" };
  const rawExec = agents.executor || { status: "idle", task: "Ready" };

  const supState =
    overrideHandoff?.to === "supervisor"
      ? { ...rawSup, status: "working", task: overrideHandoff.label || "Reviewing" }
      : overrideHandoff
        ? { ...rawSup, status: overrideHandoff.from === "supervisor" ? "waiting" : rawSup.status }
        : rawSup;

  const planState =
    overrideHandoff?.to === "planner"
      ? { ...rawPlan, status: "working", task: "Drafting Plan" }
      : rawPlan;

  const execState =
    overrideHandoff?.to === "executor"
      ? { ...rawExec, status: "working", task: "Coding Tasks" }
      : rawExec;

  const activeConduitKey = activeHandoff
    ? `${activeHandoff.from}->${activeHandoff.to}`
    : null;
  const activeConduit = activeConduitKey ? CONDUITS[activeConduitKey] : null;
  const isAnimatingFlow = Boolean(overrideHandoff);
  const supervisorIsWorking =
    supState.status === "working" ||
    Boolean(overrideHandoff && overrideHandoff.from === "supervisor");

  const getTone = (agentStatus) => {
    if (agentStatus === "working") return "working";
    if (agentStatus === "waiting") return "waiting";
    if (agentStatus === "completed") return "done";
    if (agentStatus === "error") return "error";
    return "idle";
  };

  const bossTone =
    activeHandoff?.from === "user" && isAnimatingFlow
      ? "bossActive"
      : workflowStatus === "completed"
        ? "done"
        : workflowStatus === "running"
          ? "waiting"
          : "idle";

  const bossStatusText =
    activeHandoff?.from === "user" && isAnimatingFlow
      ? "Assigning Task"
      : workflowStatus === "completed"
        ? "Delivery Received"
        : workflowStatus === "running"
          ? "Watching Team"
          : "Assign a Task";

  const supStatusText =
    supState.status === "working"
      ? supState.task || "Coordinating"
      : supState.status === "waiting"
        ? supState.task || "Supervising"
        : supState.status === "completed"
          ? supState.task || "Delivered"
          : supState.status === "error"
            ? "Interrupted"
            : "Manager Ready";

  const planStatusText =
    planState.status === "working"
      ? "Drafting Plan"
      : planState.status === "completed"
        ? `${workflow?.plan?.tasks?.length || 0} Tasks Ready`
        : planState.status === "error"
          ? "Plan Failed"
          : "Planner Ready";

  const execStatusText =
    execState.status === "working"
      ? execState.task || "Coding..."
      : execState.status === "completed"
        ? `${workflow?.toolEvents?.length || 0} File Actions`
        : execState.status === "error"
          ? "Code Failed"
          : "Coder Ready";

  const hasBossLink = handoffs.some(
    (h) => h.from === "user" || h.to === "user"
  );
  const hasPlannerLink = handoffs.some(
    (h) => h.from === "planner" || h.to === "planner"
  );
  const hasExecutorLink = handoffs.some(
    (h) => h.from === "executor" || h.to === "executor"
  );

  return (
    <div className="relative overflow-hidden rounded-xl border border-white/[0.08] bg-[#0a0c12]">
      {/* Subtle studio ambient backdrop */}
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_center,rgba(56,189,248,0.09),rgba(139,92,246,0.05)_45%,transparent_75%)]" />

      {/* Isometric Canvas + Positioned Status Pills */}
      <div className="relative mx-auto aspect-[16/9] w-full max-w-[680px]">
        <svg
          viewBox="0 0 640 356"
          className="h-full w-full select-none"
          aria-label="Interactive Isometric Software Company Office"
        >
          <defs>
            <clipPath id="cvx-office-floor-clip">
              <polygon points="320,58 600,198 320,338 40,198" />
            </clipPath>
            <linearGradient id="cvx-floor-grad" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#141826" />
              <stop offset="55%" stopColor="#10131e" />
              <stop offset="100%" stopColor="#0c0e17" />
            </linearGradient>
            <linearGradient id="cvx-wall-left" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#161b2a" />
              <stop offset="100%" stopColor="#0f131f" />
            </linearGradient>
            <linearGradient id="cvx-wall-right" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#121624" />
              <stop offset="100%" stopColor="#0d101b" />
            </linearGradient>
          </defs>

          {/* Back Left Wall */}
          <polygon
            points="40,198 320,58 320,10 40,150"
            fill="url(#cvx-wall-left)"
            stroke="#242b3f"
            strokeWidth="1"
          />
          {/* Back Right Wall */}
          <polygon
            points="320,58 600,198 600,150 320,10"
            fill="url(#cvx-wall-right)"
            stroke="#242b3f"
            strokeWidth="1"
          />

          {/* Wall Architecture / Whiteboard Props */}
          {/* Boss cabin wall display */}
          <polygon
            points="105,134 155,109 155,133 105,158"
            fill="#0d1322"
            stroke="#f59e0b"
            strokeWidth="0.9"
            opacity="0.7"
          />
          {/* Planner wall whiteboard */}
          <polygon
            points="428,96 492,128 492,154 428,122"
            fill="#172033"
            stroke={planState.status === "working" ? "#38bdf8" : "#3b4863"}
            strokeWidth="1.1"
          />
          <line x1="436" y1="108" x2="466" y2="123" stroke="#38bdf8" strokeWidth="1.2" opacity="0.75" />
          <line x1="436" y1="115" x2="482" y2="138" stroke="#94a3b8" strokeWidth="1" opacity="0.55" />

          {/* Floor Slab 3D Edges */}
          <polygon points="40,198 320,338 320,350 40,210" fill="#0d1018" stroke="#1e2436" strokeWidth="0.8" />
          <polygon points="320,338 600,198 600,210 320,350" fill="#090b12" stroke="#1e2436" strokeWidth="0.8" />

          {/* Main Floor Surface */}
          <polygon
            points="320,58 600,198 320,338 40,198"
            fill="url(#cvx-floor-grad)"
            stroke="#2a324a"
            strokeWidth="1.2"
          />

          {/* Isometric Floor Grid */}
          <g clipPath="url(#cvx-office-floor-clip)" opacity="0.22" stroke="#64748b" strokeWidth="0.6">
            {[-200, -150, -100, -50, 0, 50, 100, 150, 200].map((offset) => (
              <g key={offset}>
                <line
                  x1={320 + offset}
                  y1={58 + Math.abs(offset) * 0.5}
                  x2={40 + offset + 280}
                  y2={338 - Math.abs(offset) * 0.5}
                />
                <line
                  x1={40 + offset}
                  y1={198 - offset * 0.5}
                  x2={600 + offset}
                  y2={198 + offset * 0.5}
                />
              </g>
            ))}
          </g>

          {/* Boss Cabin Glass Partition */}
          <polygon
            points="126,238 228,187 228,155 126,206"
            fill="#fbbf24"
            opacity="0.06"
            stroke="#fbbf24"
            strokeWidth="0.9"
            strokeOpacity="0.35"
          />

          {/* Decorative Studio Plants */}
          {[
            [68, 198],
            [320, 77],
            [566, 198],
          ].map(([px, py], i) => (
            <g key={i} transform={`translate(${px}, ${py})`}>
              <ellipse cx="0" cy="4" rx="6" ry="3.2" fill="#292e3d" />
              <circle cx="-3" cy="-2" r="4" fill="#15803d" opacity="0.85" />
              <circle cx="3" cy="-2" r="3.8" fill="#16a34a" opacity="0.85" />
              <circle cx="0" cy="-5" r="4.2" fill="#22c55e" opacity="0.85" />
            </g>
          ))}

          {/* Floor Conduit Tracks */}
          {/* Boss <-> Supervisor */}
          <path
            d={CONDUITS["user->supervisor"].path}
            fill="none"
            stroke="#1d2233"
            strokeWidth="5"
            strokeLinecap="round"
          />
          <path
            d={CONDUITS["user->supervisor"].path}
            fill="none"
            stroke={hasBossLink ? "#fbbf24" : "#334155"}
            strokeWidth="2"
            strokeLinecap="round"
            opacity={hasBossLink ? 0.8 : 0.45}
          />

          {/* Supervisor <-> Planner */}
          <path
            d={CONDUITS["supervisor->planner"].path}
            fill="none"
            stroke="#1d2233"
            strokeWidth="5"
            strokeLinecap="round"
          />
          <path
            d={CONDUITS["supervisor->planner"].path}
            fill="none"
            stroke={hasPlannerLink ? "#38bdf8" : "#334155"}
            strokeWidth="2"
            strokeLinecap="round"
            opacity={hasPlannerLink ? 0.8 : 0.45}
          />

          {/* Supervisor <-> Executor */}
          <path
            d={CONDUITS["supervisor->executor"].path}
            fill="none"
            stroke="#1d2233"
            strokeWidth="5"
            strokeLinecap="round"
          />
          <path
            d={CONDUITS["supervisor->executor"].path}
            fill="none"
            stroke={hasExecutorLink ? "#34d399" : "#334155"}
            strokeWidth="2"
            strokeLinecap="round"
            opacity={hasExecutorLink ? 0.8 : 0.45}
          />

          {/* Subtle Planner -> Executor blueprint sync */}
          <path
            d="M 442 174 L 422 232"
            fill="none"
            stroke={workflow?.plan ? "#38bdf8" : "#334155"}
            strokeWidth="1.4"
            strokeDasharray="4 4"
            opacity={workflow?.plan ? 0.65 : 0.25}
          />

          {/* Active Animated Delivery Packet */}
          {activeConduit && overrideHandoff && (
            <g>
              <path
                d={activeConduit.path}
                fill="none"
                stroke={activeConduit.color}
                strokeWidth="3"
                strokeDasharray="6 6"
                strokeLinecap="round"
              >
                <animate
                  attributeName="stroke-dashoffset"
                  from={activeConduit.reverse ? "0" : "24"}
                  to={activeConduit.reverse ? "24" : "0"}
                  dur="0.7s"
                  repeatCount="indefinite"
                />
              </path>

              <circle r="6" fill={activeConduit.color} opacity="0.35">
                <animateMotion
                  dur="1.05s"
                  repeatCount="indefinite"
                  path={activeConduit.motionPath}
                />
              </circle>
              <circle r="3.4" fill="#ffffff">
                <animateMotion
                  dur="1.05s"
                  repeatCount="indefinite"
                  path={activeConduit.motionPath}
                />
              </circle>
            </g>
          )}

          {/* 4 Workstations */}
          <IsometricStation
            cx={165}
            cy={165}
            accent="#fbbf24"
            isBoss
            isWorking={activeHandoff?.from === "user" && isAnimatingFlow}
            isDone={workflowStatus === "completed"}
            isError={false}
            isSelected={selectedStation === "user"}
            onClick={() => onSelectStation?.("user")}
            ariaLabel="Boss (You) Workstation"
          />

          <IsometricStation
            cx={445}
            cy={150}
            accent="#38bdf8"
            hasDualMonitor
            isWorking={planState.status === "working"}
            isDone={planState.status === "completed"}
            isError={planState.status === "error"}
            isSelected={selectedStation === "planner"}
            onClick={() => onSelectStation?.("planner")}
            ariaLabel="Planner Agent Workstation"
          />

          <IsometricStation
            cx={285}
            cy={215}
            accent="#a78bfa"
            isWorking={supervisorIsWorking}
            isDone={supState.status === "completed"}
            isError={supState.status === "error"}
            isSelected={selectedStation === "supervisor"}
            onClick={() => onSelectStation?.("supervisor")}
            ariaLabel="Supervisor Manager Workstation"
          />

          <IsometricStation
            cx={415}
            cy={255}
            accent="#34d399"
            hasDualMonitor
            hasGear
            isWorking={execState.status === "working"}
            isDone={execState.status === "completed"}
            isError={execState.status === "error"}
            isSelected={selectedStation === "executor"}
            onClick={() => onSelectStation?.("executor")}
            ariaLabel="Executor Coder Workstation"
          />
        </svg>

        {/* Crisp HTML Floating Desk Status Labels */}
        <FloatingDeskBadge
          style={{ left: "23%", top: "17%" }}
          icon={Crown}
          title="Boss (You)"
          statusText={bossStatusText}
          statusTone={bossTone}
          isSelected={selectedStation === "user"}
          onClick={() => onSelectStation?.("user")}
        />

        <FloatingDeskBadge
          style={{ left: "73%", top: "16%" }}
          icon={ClipboardList}
          title="Planner"
          statusText={planStatusText}
          statusTone={getTone(planState.status)}
          isSelected={selectedStation === "planner"}
          onClick={() => onSelectStation?.("planner")}
        />

        <FloatingDeskBadge
          style={{ left: "39%", top: "77%" }}
          icon={Workflow}
          title="Supervisor · Manager"
          statusText={supStatusText}
          statusTone={getTone(supState.status)}
          isSelected={selectedStation === "supervisor"}
          onClick={() => onSelectStation?.("supervisor")}
        />

        <FloatingDeskBadge
          style={{ left: "75%", top: "82%" }}
          icon={Code2}
          title="Executor · Coder"
          statusText={execStatusText}
          statusTone={getTone(execState.status)}
          isSelected={selectedStation === "executor"}
          onClick={() => onSelectStation?.("executor")}
        />
      </div>

      {/* Live Delivery Strip at bottom of Office */}
      <div className="relative z-10 flex flex-wrap items-center justify-between gap-2 border-t border-white/[0.06] bg-[#0e1017]/90 px-3 py-1.5 text-[10px]">
        {activeHandoff ? (
          <motion.div
            key={activeHandoff.id}
            initial={{ opacity: 0, x: -6 }}
            animate={{ opacity: 1, x: 0 }}
            className="flex min-w-0 items-center gap-1.5"
          >
            <span className="font-semibold uppercase tracking-wider text-zinc-500">
              {overrideHandoff ? "Replay:" : "Delivery:"}
            </span>
            <span
              className={`font-semibold ${
                AGENT_META[activeHandoff.from]?.textClass || "text-zinc-200"
              }`}
            >
              {activeHandoff.from === "user"
                ? "Boss (You)"
                : AGENT_META[activeHandoff.from]?.name}
            </span>
            <ArrowRight size={10} className="shrink-0 text-zinc-400" />
            <span
              className={`font-semibold ${
                AGENT_META[activeHandoff.to]?.textClass || "text-zinc-200"
              }`}
            >
              {activeHandoff.to === "user"
                ? "Boss (You)"
                : AGENT_META[activeHandoff.to]?.name}
            </span>
            <span className="truncate text-zinc-400">
              · {activeHandoff.label}
            </span>
          </motion.div>
        ) : (
          <div className="flex items-center gap-1.5 text-zinc-500">
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-400/80" />
            <span>
              Office idle — Assign a task as Boss to watch employees work & deliver
            </span>
          </div>
        )}

        <span className="shrink-0 text-[9px] text-zinc-500">
          Click any desk to inspect
        </span>
      </div>
    </div>
  );
}

export default IsometricOffice;
