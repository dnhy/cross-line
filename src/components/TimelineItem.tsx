"use client";

import { motion, AnimatePresence } from "motion/react";
import { TimelineEvent, TimelineConfig } from "@/data/timelineData";
import { useState } from "react";

interface TimelineItemProps {
  event: TimelineEvent;
  config: TimelineConfig;
  position: number; // 0-100 percentage position on the line
  index: number;
}

export default function TimelineItem({
  event,
  config,
  position,
  index,
}: TimelineItemProps) {
  const [isHovered, setIsHovered] = useState(false);
  const dotSize = Math.min(12, event.description.length * 0.8); // Dot size scales with text size, max 16px

  return (
    <motion.div
      className="absolute top-1/2 -translate-y-1/2"
      style={{ left: `${position}%` }}
      initial={{ opacity: 0, y: 30 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.3 + index * 0.1, duration: 0.5 }}
    >
      {/* Dot */}
      <motion.div
        className="relative cursor-pointer rounded-full"
        style={{
          width: dotSize,
          height: dotSize,
          backgroundColor: "#787878",
          marginLeft: -dotSize / 2,
        }}
        onMouseEnter={() => setIsHovered(true)}
        onMouseLeave={() => setIsHovered(false)}
        initial={{ scale: 0 }}
        animate={{ scale: 1 }}
        whileHover={{ scale: 1.5, backgroundColor: "#a0a0a0" }}
        transition={{ type: "spring", stiffness: 300, damping: 15 }}
      />

      {/* Hover Tooltip */}
      <AnimatePresence>
        {isHovered && (
          <motion.div
            className="absolute z-20"
            style={{
              bottom: "100%",
              left: "-100px",
              transform: "translateX(-50%)",
              marginBottom: 16,
            }}
            initial={{ opacity: 0, y: 10, scale: 0.9 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 10, scale: 0.9 }}
            transition={{ type: "spring", stiffness: 400, damping: 25 }}
          >
            <div
              className="rounded-lg p-4 shadow-xl min-w-[200px]"
              style={{
                backgroundColor: "#2c2c2e",
                border: "1px solid #787878",
                color: "#e0e0e0",
              }}
            >
              {/* Image placeholder if available */}
              {event.image && (
                <div
                  className="mb-2 rounded overflow-hidden flex items-center justify-center"
                  style={{
                    width: 168,
                    height: 100,
                    backgroundColor: "#3c3c3e",
                  }}
                >
                  <img
                    src={event.image}
                    alt={event.title}
                    className="w-full h-full object-cover"
                  />
                </div>
              )}

              {/* Title */}
              <h3
                className="font-semibold mb-1"
                style={{ fontSize: config.textSize + 2, color: "#787878" }}
              >
                {event.title}
              </h3>

              {/* Description */}
              <p
                className="mb-1"
                style={{ fontSize: config.textSize - 2, color: "#aaa" }}
              >
                {event.description}
              </p>

              {/* Date */}
              <p className="text-xs" style={{ color: "#666" }}>
                {event.date}
              </p>
            </div>

            {/* Tooltip Arrow */}
            <div
              className="absolute left-1/2 w-3 h-3 rotate-45"
              style={{
                backgroundColor: "#2c2c2e",
                borderRight: "1px solid #787878",
                borderBottom: "1px solid #787878",
                bottom: -6,
                marginLeft: -6,
              }}
            />
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}
