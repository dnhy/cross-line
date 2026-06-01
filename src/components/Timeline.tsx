"use client";

import { motion } from "motion/react";
import TimelineTrack from "./TimelineTrack";
import { timelineEvents, futureEvents, defaultConfig, getTimelineRange } from "@/data/timelineData";

export default function Timeline() {
  const config = defaultConfig;
  const { start, end } = getTimelineRange();

  return (
    <div
      className="w-full h-screen flex flex-col overflow-y-auto md:overflow-hidden px-4 md:px-6"
      style={{ backgroundColor: "#1c1c1e" }}
    >
      {/* Title */}
      <motion.div
        className="text-center pt-8 pb-1 flex-shrink-0"
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.8 }}
      >
        <h1
          className="text-2xl font-light tracking-widest"
          style={{ color: "#787878" }}
        >
          时间线
        </h1>
        <p className="text-xs mt-1" style={{ color: "#666" }}>
          2026.06 → 2027.06 · 四季更迭
        </p>
      </motion.div>

      {/* Divider */}
      <motion.div
        className="w-12 h-px mx-auto mb-2 flex-shrink-0"
        style={{ backgroundColor: "#78787844" }}
        initial={{ scaleX: 0 }}
        animate={{ scaleX: 1 }}
        transition={{ delay: 0.5 }}
      />

      {/* Two Timeline Tracks */}
      <div className="flex-1 flex flex-col gap-1 md:gap-1 min-h-0 pb-2">
        <TimelineTrack
          title="✦ 来时路"
          events={timelineEvents}
          config={config}
          start={start}
          end={end}
          showToday
          showSeason
        />

        {/* Separator */}
        <motion.div
          className="w-full h-px flex-shrink-0"
          style={{ backgroundColor: "#78787822" }}
          initial={{ scaleX: 0 }}
          animate={{ scaleX: 1 }}
          transition={{ delay: 0.8 }}
        />

        <TimelineTrack
          title="✦ 规划中"
          events={futureEvents}
          config={config}
          start={start}
          end={end}
          color="#787878"
          showTodayLeft
          showSeason
        />
      </div>

      {/* Footer */}
      <motion.footer
        className="text-center py-3 text-xs flex-shrink-0"
        style={{ color: "#78787844" }}
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 1.5 }}
      >
        CrossLine · 时光时间线
      </motion.footer>
    </div>
  );
}
