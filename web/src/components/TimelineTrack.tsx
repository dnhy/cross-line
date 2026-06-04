"use client";

import { useState, useRef, useEffect } from "react";
import { motion } from "motion/react";
import {
  computePosition,
  autoUpdate,
  offset,
  flip,
  shift,
} from "@floating-ui/dom";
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

// ─── Mobile event dot with Floating UI tooltip + carousel ───
function MobileEventDot({
  events,
  position,
  isActive,
  onToggle,
}: {
  events: TimelineEvent[];
  position: number;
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
  const [carouselIndex, setCarouselIndex] = useState(0);
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const lastManualRef = useRef(0);

  // Auto-rotate carousel when active (respect 10s cooldown after manual click)
  useEffect(() => {
    if (!isActive || events.length <= 1) return;

    const tick = () => {
      if (Date.now() - lastManualRef.current >= 10000) {
        setCarouselIndex((prev) => (prev + 1) % events.length);
      }
    };
    intervalRef.current = setInterval(tick, 2500);
    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
        intervalRef.current = null;
      }
    };
  }, [isActive, events.length]);

  const handleDotClick = () => {
    if (!isActive) {
      setCarouselIndex(0);
    }
    onToggle();
  };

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
  }, []); // always compute position, even when inactive

  const dotSize = 10;

  return (
    <div
      className="absolute top-1/2 -translate-y-1/2"
      style={{ left: `${position}%` }}
    >
      {/* Dot */}
      <div
        ref={referenceRef}
        className="rounded-full cursor-pointer z-10 relative flex items-center justify-center"
        style={{
          width: dotSize,
          height: dotSize,
          backgroundColor: isActive ? "#a0a0a0" : "#787878",
          marginLeft: -dotSize / 2,
          transform: isActive ? "scale(1.5)" : "scale(1)",
          transition: "transform 0.2s, background-color 0.2s",
        }}
        onClick={handleDotClick}
      />

      {/* Tooltip */}
      <div
        ref={floatingRef}
        style={{
          ...posStyle,
          opacity: isActive ? 1 : 0,
          pointerEvents: "none",
          transition: "opacity 0.12s ease",
        }}
        className="z-30"
      >
        <div
          className="rounded-lg border border-[#78787815] shadow-lg overflow-hidden"
          style={{
            backgroundColor: "#2C2C2E",
            border: "1px solid #787878",
            color: "#E0E0E0",
          }}
        >
          {/* Sliding track */}
          <motion.div
            animate={{ x: -carouselIndex * 100 + "%" }}
            transition={{ duration: 0.25, ease: "easeInOut" }}
            className="flex"
          >
            {events.map((ev) => (
              <div
                key={ev.id}
                className="flex-shrink-0 w-full px-3 py-2"
                style={{ minWidth: "100%" }}
              >
                <div
                  className="whitespace-nowrap text-xs font-medium leading-tight"
                  style={{ color: "#d4d4d8" }}
                >
                  {ev.title}
                </div>
                {ev.description && (
                  <div
                    className="whitespace-nowrap text-[10px] leading-tight mt-0.5"
                    style={{ color: "#a1a1aa" }}
                  >
                    {ev.description.length > 24
                      ? ev.description.slice(0, 24) + "…"
                      : ev.description}
                  </div>
                )}
              </div>
            ))}
          </motion.div>
          {/* Carousel dots — clickable for manual switch */}
          {events.length > 1 && (
            <div className="flex items-center justify-center gap-[3px] pb-2">
              {events.map((_, i) => (
                <span
                  key={i}
                  className="rounded-full transition-all duration-300 cursor-pointer"
                  style={{
                    width: i === carouselIndex ? 7 : 4,
                    height: 4,
                    backgroundColor:
                      i === carouselIndex ? "#d4d4d8" : "#52525b",
                  }}
                  onClick={() => {
                    lastManualRef.current = Date.now();
                    setCarouselIndex(i);
                  }}
                />
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function DesktopEventNode({
  events,
  position,
  index,
  config,
}: {
  events: TimelineEvent[];
  position: number;
  index: number;
  config: TimelineConfig;
}) {
  const [isHovered, setIsHovered] = useState(false);
  const referenceRef = useRef<HTMLDivElement>(null);
  const floatingRef = useRef<HTMLDivElement>(null);
  const [posStyle, setPosStyle] = useState<React.CSSProperties>({
    position: "absolute",
    left: -999,
    top: -999,
  });
  const [carouselIndex, setCarouselIndex] = useState(0);
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const lastManualRef = useRef(0);
  const hoverTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const handleMouseEnter = () => {
    if (hoverTimerRef.current) clearTimeout(hoverTimerRef.current);
    setCarouselIndex(0);
    setIsHovered(true);
  };

  const handleMouseLeave = () => {
    hoverTimerRef.current = setTimeout(() => {
      if (events.length === 1) setIsHovered(false);
    }, 120);
  };

  // Auto-rotate carousel when hovered (respect 10s cooldown after manual click)
  useEffect(() => {
    if (!isHovered || events.length <= 1) return;

    const tick = () => {
      if (Date.now() - lastManualRef.current >= 10000) {
        setCarouselIndex((prev) => (prev + 1) % events.length);
      }
    };
    intervalRef.current = setInterval(tick, 2500);
    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
        intervalRef.current = null;
      }
    };
  }, [isHovered, events.length]);

  // Click outside to close the tooltip (only for multi-event nodes)
  useEffect(() => {
    if (!isHovered || events.length <= 1) return;

    const handleClickOutside = (e: MouseEvent) => {
      const target = e.target as Node;
      if (
        referenceRef.current &&
        !referenceRef.current.contains(target) &&
        floatingRef.current &&
        !floatingRef.current.contains(target)
      ) {
        setIsHovered(false);
      }
    };
    const timer = setTimeout(() => {
      document.addEventListener("click", handleClickOutside);
    }, 0);
    return () => {
      clearTimeout(timer);
      document.removeEventListener("click", handleClickOutside);
    };
  }, [isHovered, events.length]);

  useEffect(() => {
    const refEl = referenceRef.current;
    const floatEl = floatingRef.current;
    if (!refEl || !floatEl) return;

    const cleanup = autoUpdate(refEl, floatEl, () => {
      computePosition(refEl, floatEl, {
        placement: "top",
        middleware: [offset(16), flip(), shift({ padding: 12 })],
      }).then(({ x, y }) => {
        setPosStyle({ position: "absolute", left: x, top: y });
      });
    });

    return cleanup;
  }, [isHovered]);

  const dotSize = Math.max(
    8,
    Math.min(12, (events[0]?.description?.length ?? 6) * 0.8),
  );

  return (
    <motion.div
      className="absolute top-1/2 -translate-y-1/2"
      style={{ left: `${position}%` }}
      initial={{ opacity: 0, y: 30 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.3 + index * 0.1, duration: 0.5 }}
    >
      {/* Dot */}
      <div
        ref={referenceRef}
        className="relative cursor-pointer rounded-full flex items-center justify-center"
        style={{
          width: dotSize,
          height: dotSize,
          backgroundColor: isHovered ? "#a0a0a0" : "#787878",
          marginLeft: -dotSize / 2,
          transform: isHovered ? "scale(1.5)" : "scale(1)",
          transition: "transform 0.2s, background-color 0.2s",
        }}
        onMouseEnter={handleMouseEnter}
        onMouseLeave={handleMouseLeave}
      />

      {/* Tooltip */}
      <div
        ref={floatingRef}
        style={{
          ...posStyle,
          opacity: isHovered ? 1 : 0,
          pointerEvents: isHovered ? "auto" : "none",
          transition: "opacity 0.12s ease",
        }}
        className="z-20"
        onMouseEnter={handleMouseEnter}
        onMouseLeave={handleMouseLeave}
      >
        <div
          className="rounded-lg shadow-xl min-w-[200px] overflow-hidden"
          style={{
            backgroundColor: "#2c2c2e",
            border: "1px solid #787878",
            color: "#e0e0e0",
          }}
        >
            {/* Sliding track */}
            <motion.div
              animate={{ x: -carouselIndex * 100 + "%" }}
              transition={{ duration: 0.25, ease: "easeInOut" }}
              className="flex"
            >
              {events.map((ev) => (
                <div
                  key={ev.id}
                  className="flex-shrink-0 p-4"
                  style={{ minWidth: "100%" }}
                >
                  {ev.image && (
                    <div
                      className="mb-2 rounded overflow-hidden flex items-center justify-center"
                      style={{
                        width: 168,
                        height: 100,
                        backgroundColor: "#3c3c3e",
                      }}
                    >
                      <img
                        src={ev.image}
                        alt={ev.title}
                        className="w-full h-full object-cover"
                      />
                    </div>
                  )}
                  <h3
                    className="font-semibold mb-1"
                    style={{ fontSize: config.textSize + 2, color: "#787878" }}
                  >
                    {ev.title}
                  </h3>
                  <p
                    className="mb-1"
                    style={{ fontSize: config.textSize - 2, color: "#aaa" }}
                  >
                    {ev.description}
                  </p>
                  <p className="text-xs" style={{ color: "#666" }}>
                    {ev.date}
                  </p>
                </div>
              ))}
            </motion.div>
            {/* Carousel dots — clickable for manual switch */}
            {events.length > 1 && (
              <div className="flex items-center justify-center gap-[3px] pb-3">
                {events.map((_, i) => (
                  <span
                    key={i}
                    className="rounded-full transition-all duration-300 cursor-pointer"
                    style={{
                      width: i === carouselIndex ? 7 : 4,
                      height: 4,
                      backgroundColor:
                        i === carouselIndex ? "#d4d4d8" : "#52525b",
                    }}
                    onClick={() => {
                      lastManualRef.current = Date.now();
                      setCarouselIndex(i);
                    }}
                  />
                ))}
              </div>
            )}
          </div>
      </div>
    </motion.div>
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
  const [activeMobileEventId, setActiveMobileEventId] = useState<number | null>(
    null,
  );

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
          {Array.from(
            events
              .reduce((map, ev) => {
                const existing = map.get(ev.date);
                if (existing) {
                  existing.push(ev);
                } else {
                  map.set(ev.date, [ev]);
                }
                return map;
              }, new Map<string, TimelineEvent[]>())
              .entries(),
          ).map(([date, dateEvents], index) => {
            const position = getPositionInRange(date, start, end);
            return (
              <DesktopEventNode
                key={date}
                events={dateEvents}
                position={position}
                index={index}
                config={config}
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
                  {Array.from(
                    group.events
                      .reduce((map, ev) => {
                        const existing = map.get(ev.date);
                        if (existing) {
                          existing.push(ev);
                        } else {
                          map.set(ev.date, [ev]);
                        }
                        return map;
                      }, new Map<string, TimelineEvent[]>())
                      .entries(),
                  ).map(([date, dateEvents]) => {
                    const pos = getPositionInRange(date, start, end);
                    const isActive =
                      activeMobileEventId !== null &&
                      dateEvents.some((e) => e.id === activeMobileEventId);
                    return (
                      <MobileEventDot
                        key={date}
                        events={dateEvents}
                        position={pos}
                        isActive={isActive}
                        onToggle={() =>
                          setActiveMobileEventId(
                            isActive ? null : dateEvents[0].id,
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
