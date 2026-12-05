import React from "react";
import { motion } from "motion/react";
import { Folder, Star } from "lucide-react";

function Sidebar({ activesession, setActivesession }) {
  return (
    <div className="flex h-full w-64 shrink-0 flex-col border-r border-zinc-200/80 bg-white/70 px-3.5 py-6 font-sans backdrop-blur-xl transition-colors duration-300 dark:border-white/[0.08] dark:bg-[#09090b]/60">

      <div className="flex flex-col gap-1.5">

        <div className="flex flex-col gap-1.5">
          <motion.div
            whileHover={{ x: 3 }}
            whileTap={{ scale: 0.98 }}
            onClick={() => setActivesession("projects")}
            className={`flex cursor-pointer items-center gap-2.5 rounded-xl px-3.5 py-2.5 text-sm font-medium transition-all duration-200 ${
              activesession === "projects"
                ? "bg-zinc-900 text-white shadow-xs dark:bg-white/[0.08] dark:text-white"
                : "text-zinc-600 hover:bg-zinc-100/80 hover:text-zinc-900 dark:text-zinc-400 dark:hover:bg-white/[0.05] dark:hover:text-white"
            }`}
          >
            <Folder
              size={17}
              strokeWidth={2}
              className="relative"
            />
            <span className="capitalize">projects</span>
          </motion.div>

          <motion.div
            whileHover={{ x: 3 }}
            whileTap={{ scale: 0.98 }}
            onClick={() => setActivesession("starred")}
            className={`flex cursor-pointer items-center gap-2.5 rounded-xl px-3.5 py-2.5 text-sm font-medium transition-all duration-200 ${
              activesession === "starred"
                ? "bg-zinc-900 text-white shadow-xs dark:bg-white/[0.08] dark:text-white"
                : "text-zinc-600 hover:bg-zinc-100/80 hover:text-zinc-900 dark:text-zinc-400 dark:hover:bg-white/[0.05] dark:hover:text-white"
            }`}
          >
            <Star
              size={17}
              strokeWidth={2}
              className="relative"
            />
            <span className="capitalize">starred</span>
          </motion.div>
        </div>

        <div className="my-4 h-px bg-zinc-200/80 dark:bg-white/[0.08]"></div>

        

      </div>

    </div>
  );
}

export default Sidebar;