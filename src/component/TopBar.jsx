import { useState } from "react";
import { useSelector } from "react-redux";
import { Bot, Code2, Eye, Folder } from "lucide-react";
import { motion } from "motion/react";

function TopBar({
  showPreview,
  setShowPreview,
  showpreview: propShowPreview,
  setshowpreview: propSetShowPreview,
  showAiChat,
  setShowAiChat,
}) {
  const { currentproject } = useSelector((state) => state.project);
  const [localPreview, setLocalPreview] = useState(false);

  const isPreview =
    showPreview !== undefined
      ? showPreview
      : propShowPreview !== undefined
      ? propShowPreview
      : localPreview;

  const togglePreview = () => {
    if (setShowPreview) {
      setShowPreview(!isPreview);
    } else if (propSetShowPreview) {
      propSetShowPreview(!isPreview);
    } else {
      setLocalPreview((prev) => !prev);
    }
  };

  return (
    <div className="relative flex h-12 items-center justify-between border-b border-white/[0.06] bg-[#111113]/90 px-4 backdrop-blur-xl">
      <div className="flex items-center gap-4">
        <div className="text-[15px] font-semibold tracking-tight text-white">
          codvexa
        </div>

        <div className="h-4 w-px bg-white/[0.08]" />

        <div className="flex items-center gap-2.5">
          <div className="flex h-6 w-6 items-center justify-center rounded-md bg-white/[0.05]">
            <Folder size={14} className="text-zinc-400" />
          </div>

          <span className="text-sm font-medium text-zinc-300">
            {currentproject?.name || "project"}
          </span>
        </div>
      </div>

      <div className="flex items-center gap-2">
        {typeof setShowAiChat === "function" && (
          <motion.button
            type="button"
            whileHover={{ scale: 1.03 }}
            whileTap={{ scale: 0.97 }}
            transition={{ duration: 0.15 }}
            onClick={() => setShowAiChat((v) => !v)}
            title="Toggle Team Control Center"
            className={`flex cursor-pointer items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-xs font-medium transition-colors ${
              showAiChat
                ? "border-violet-400/40 bg-violet-500/15 text-violet-200"
                : "border-white/10 bg-white/[0.03] text-zinc-400 hover:bg-white/[0.07] hover:text-white"
            }`}
          >
            <Bot size={14} className={showAiChat ? "text-violet-300" : ""} />
            <span className="hidden sm:inline">Team Office</span>
            <span
              className={`h-1.5 w-1.5 rounded-full ${
                showAiChat ? "bg-emerald-400" : "bg-zinc-600"
              }`}
            />
          </motion.button>
        )}

        <motion.button
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          transition={{ duration: 0.15 }}
          onClick={togglePreview}
          title={isPreview ? "Switch to Editor" : "Open Live Preview"}
          className={`relative flex items-center justify-center rounded-lg p-2 transition-colors ${
            isPreview
              ? "bg-white/10 text-white border border-white/15"
              : "text-zinc-400 hover:bg-white/[0.05] hover:text-white"
          }`}
        >
          <motion.div
            className="absolute inset-0 rounded-lg bg-white/[0.06]"
            transition={{
              type: "spring",
              duration: 0.35,
              bounce: 0.15,
            }}
          />

          {isPreview ? (
            <Eye size={16} className="relative text-white" />
          ) : (
            <Code2 size={16} className="relative" />
          )}
        </motion.button>
      </div>
    </div>
  );
}

export default TopBar;