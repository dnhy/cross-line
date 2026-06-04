"use client";

import { motion } from "motion/react";
import TimelineItem from "./TimelineItem";
import SeasonBar from "./SeasonBar";
import {
  TimelineEvent,
  TimelineConfig,
  getPositionInRange,
  getSeasonFromDate,
  seasonLabels,
} from "@/data/timelineData";

const seasonOrder = ["summer", "autumn", "winter", "spring"];

interface TimelineTrackProps {
  title: string;
  events: TimelineEvent[];
  config: TimelineConfig;
  start: Date;
  end: Date;
  color?: string;
  showToday?: boolean;
  showTodayLeft?: boolean;
  showSeason?: boolean;
}

export default function TimelineTrack({
  title,
  events,
  config,
  start,
  end,
  color = "#787878",
  showToday = false,
  showTodayLeft = false,
  showSeason = true,
}: TimelineTrackProps) {
  // Group events by season for mobile layout
  const seasonGroups = seasonOrder.map((season) => ({
    key: season,
    label: seasonLabels[season],
    events: events.filter((e) => getSeasonFromDate(e.date) === season),
  }));

  return (
    <div
      className="relative w-full flex-1 min-h-0 flex flex-col"
      style={{ padding: "10px" }}
    >
      {/* Track Label */}
      <motion.div
        className="text-center py-2 flex-shrink-0"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.6, delay: 0.1 }}
      >
        <span className="text-xs tracking-widest" style={{ color: "#888" }}>
          {title}
        </span>
      </motion.div>

      {/* ===== DESKTOP LAYOUT ===== */}
      <div className="relative flex-1 min-h-0 hidden md:block">
        {/* Horizontal Line */}
        <motion.div
          className="absolute top-1/2 left-[3%] right-[3%] h-px rounded-full"
          style={{ backgroundColor: color }}
          initial={{ scaleX: 0 }}
          animate={{ scaleX: 1 }}
          transition={{ duration: 1, delay: 0.3 }}
        />
        {/* Today marker - far right */}
        {showToday && (
          <motion.div
            className="absolute top-1/2 flex items-center gap-1"
            style={{ right: "3%", transform: "translateY(-50%)" }}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 1.2 }}
          >
            <span
              className="text-[12px] font-medium"
              style={{ color: "#f0a0b0" }}
            >
              今
            </span>
            <div className="w-px h-5" style={{ backgroundColor: "#f0a0b0" }} />
          </motion.div>
        )}

        {/* Today marker - far left */}
        {showTodayLeft && (
          <motion.div
            className="absolute top-1/2 flex items-center gap-1"
            style={{ left: "3%", transform: "translateY(-50%)" }}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 1.2 }}
          >
            <div className="w-px h-5" style={{ backgroundColor: "#f0a0b0" }} />
            <span
              className="text-[12px] font-medium"
              style={{ color: "#f0a0b0" }}
            >
              今
            </span>
          </motion.div>
        )}

        {/* Timeline Items */}
        <div className="relative w-full h-full">
          {events.map((event, index) => {
            const position = getPositionInRange(event.date, start, end);
            return (
              <TimelineItem
                key={event.id}
                event={event}
                config={config}
                position={position}
                index={index}
              />
            );
          })}
        </div>

        {/* Season Bar */}
        {showSeason && (
          <div
            className="absolute w-full px-[3%] top-[calc(50%+16px)]"
            style={{ marginTop: 8 }}
          >
            <SeasonBar />
          </div>
        )}
      </div>

      {/* ===== MOBILE LAYOUT ===== */}
      <div className="relative flex-1 min-h-0 block md:hidden overflow-y-auto">
        <div className="flex flex-col gap-3 px-4 py-3">
          {seasonGroups.map((group) => {
            if (group.events.length === 0) return null;
            return (
              <div key={group.key} className="relative">
                {/* Season header: label left, count right */}
                <div className="flex items-center justify-between mb-1 px-1">
                  <span
                    className="text-[13px] font-medium leading-none"
                    style={{ color: "#888" }}
                  >
                    {group.label}
                  </span>
                  <span
                    className="text-[11px] leading-none"
                    style={{ color: "#666" }}
                  >
                    {group.events.length} 篇
                  </span>
                </div>

                {/* Mini timeline row */}
                <div className="relative h-7">
                  <div
                    className="absolute top-1/2 left-0 right-0 h-px rounded-full"
                    style={{ backgroundColor: "#78787844" }}
                  />
                  {group.events.map((event, idx) => {
                    const pos = getPositionInRange(event.date, start, end);
                    const dotSize = Math.min(
                      10,
                      event.description.length * 0.6,
                    );
                    return (
                      <div
                        key={event.id}
                        className="absolute top-1/2 -translate-y-1/2"
                        style={{ left: `${pos}%` }}
                      >
                        <div
                          className="rounded-full cursor-pointer"
                          style={{
                            width: dotSize,
                            height: dotSize,
                            backgroundColor: "#787878",
                            marginLeft: -dotSize / 2,
                          }}
                        />
                        {/* Tiny label below dot */}
                        <div
                          className="absolute whitespace-nowrap text-[9px] leading-none mt-0.5"
                          style={{
                            left: "50%",
                            top: "15px",
                            transform: "translateX(-50%)",
                            color: "#666",
                          }}
                        >
                          {event.title}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
