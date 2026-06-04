"use client";

import { useState, useRef, useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import {
  computePosition,
  autoUpdate,
  offset,
  flip,
  shift,
} from "@floating-ui/dom";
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

// ─── Mobile event dot with Floating UI tooltip ───────────────
function MobileEventDot({
  event,
  position,
  dotSize,
  isActive,
  onToggle,
}: {
  event: TimelineEvent;
  position: number;
  dotSize: number;
  isActive: boolean;
  onToggle: () => void;
}) {
  const referenceRef = useRef<HTMLDivElement>(null);
  const floatingRef = useRef<HTMLDivElement>(null);
  const [posStyle, setPosStyle] = useState<React.CSSProperties>({
    position: "absolute",
    left: -999,
    top: -999,
  });

  useEffect(() => {
    const refEl = referenceRef.current;
    const floatEl = floatingRef.current;
    if (!refEl || !floatEl) return;

    const cleanup = autoUpdate(refEl, floatEl, () => {
      computePosition(refEl, floatEl, {
        placement: "top",
        middleware: [offset(8), flip(), shift({ padding: 8 })],
      }).then(({ x, y }) => {
        setPosStyle({ position: "absolute", left: x, top: y });
      });
    });

    return cleanup;
  }, [isActive]);

  return (
    <div
      className="absolute top-1/2 -translate-y-1/2"
      style={{ left: `${position}%` }}
    >
      {/* Dot */}
      <div
        ref={referenceRef}
        className="rounded-full cursor-pointer z-10 relative"
        style={{
          width: dotSize,
          height: dotSize,
          backgroundColor: isActive ? "#a0a0a0" : "#787878",
          marginLeft: -dotSize / 2,
          transform: isActive ? "scale(1.5)" : "scale(1)",
          transition: "transform 0.2s, background-color 0.2s",
        }}
        onClick={onToggle}
      />

      {/* Tooltip */}
      <div
        ref={floatingRef}
        style={{
          ...posStyle,
          visibility: isActive ? "visible" : "hidden",
          pointerEvents: "none",
        }}
        className="z-30 whitespace-nowrap"
      >
        <AnimatePresence>
          {isActive && (
            <motion.div
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 6 }}
              transition={{ duration: 0.12 }}
              className="backdrop-blur-xl bg-[#1c1c1e]/60 rounded-lg px-3 py-1.5 border border-[#78787815] shadow-lg"
            >
            <span
              className="text-xs font-medium leading-tight"
              style={{ color: "#d4d4d8" }}
            >
              {event.title}
            </span>
              {event.description && (
                <>
                <span
                  className="text-[10px] mx-1"
                  style={{ color: "#52525b" }}
                >
                  ·
                </span>
                <span
                  className="text-[10px] leading-tight"
                  style={{ color: "#a1a1aa" }}
                >
                    {event.description.length > 20
                      ? event.description.slice(0, 20) + "…"
                      : event.description}
                </span>
                </>
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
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
  // Track which mobile event dot is tapped to show popup
  const [activeMobileEventId, setActiveMobileEventId] = useState<number | null>(null);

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
                <div className="relative h-12">
                  <div
                    className="absolute top-1/2 left-0 right-0 h-px rounded-full"
                    style={{ backgroundColor: "#78787844" }}
                  />
                  {group.events.map((event) => {
                    const pos = getPositionInRange(event.date, start, end);
                    const dotSize = Math.min(
                      10,
                      event.description.length * 0.6,
                    );
                    const isActive = activeMobileEventId === event.id;
                    return (
                      <MobileEventDot
                        key={event.id}
                        event={event}
                        position={pos}
                        dotSize={dotSize}
                        isActive={isActive}
                        onToggle={() =>
                          setActiveMobileEventId(
                            isActive ? null : event.id,
                          )
                        }
                      />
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
