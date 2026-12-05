import { useState } from "react";
import { Bot, Files, SquareTerminalIcon } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";

function ActivityIcon({ icon: Icon, label, active, onClick }) {
  const [hovered, setHovered] = useState(false);

  return (
    <div
      className="relative"
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
    >
      <motion.button
        type="button"
        whileHover={{ scale: 1.05 }}
        whileTap={{ scale: 0.95 }}
        transition={{ duration: 0.15 }}
        onClick={onClick}
        className={`relative flex h-10 w-10 cursor-pointer items-center justify-center rounded-xl transition-colors ${
          active
            ? "bg-white/10 text-white shadow-xs"
            : "text-zinc-400 hover:bg-white/[0.05] hover:text-white"
        }`}
      >
        <Icon size={20} className="relative z-10" />
      </motion.button>

      <AnimatePresence>
        {hovered && (
          <motion.div
            initial={{ opacity: 0, x: -5 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -5 }}
            transition={{ duration: 0.15 }}
            className="pointer-events-none absolute left-12 top-1/2 z-50 -translate-y-1/2 whitespace-nowrap rounded-md border border-white/[0.08] bg-[#1a1a1c] px-2.5 py-1.5 text-xs text-white shadow-xl"
          >
            {label}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

function ActivityBar({
  showExplorer,
  setShowExplorer,
  showAiChat,
  setShowAiChat,
  showTerminal,
  setShowTerminal,
}) {
  return (
    <div className="flex w-14 shrink-0 flex-col items-center gap-2 border-r border-white/[0.06] bg-[#111113] py-3">
      <ActivityIcon
        icon={Files}
        label="Explorer"
        active={showExplorer}
        onClick={() => setShowExplorer((v) => !v)}
      />

      <ActivityIcon
        icon={Bot}
        label="Team Control Center"
        active={showAiChat}
        onClick={() => setShowAiChat((v) => !v)}
      />

      <div className="mt-auto flex flex-col items-center gap-2">
        <div className="mb-1 h-px w-6 bg-white/[0.06]" />

        <ActivityIcon
          icon={SquareTerminalIcon}
          label="Terminal"
          active={showTerminal}
          onClick={() => setShowTerminal((v) => !v)}
        />
      </div>
    </div>
  );
}

export default ActivityBar;