'use client';

import { motion, AnimatePresence } from 'motion/react';
import { TimelineEvent, TimelineConfig } from '@/data/timelineData';
import { useState } from 'react';

interface TimelineItemProps {
  event: TimelineEvent;
  config: TimelineConfig;
  position: number; // 0-100 percentage position on the line
}

export default function TimelineItem({ event, config, position }: TimelineItemProps) {
  const [isHovered, setIsHovered] = useState(false);
  const dotSize = config.textSize * 1.2;

  return (
    <div
      className="absolute top-1/2 -translate-y-1/2"
      style={{ left: `${position}%` }}
    >
      {/* Dot */}
      <motion.div
        className="relative z-10 cursor-pointer rounded-full"
        style={{
          width: dotSize,
          height: dotSize,
          backgroundColor: '#787878',
          marginLeft: -dotSize / 2,
          marginTop: -dotSize / 2,
        }}
        onMouseEnter={() => setIsHovered(true)}
        onMouseLeave={() => setIsHovered(false)}
        initial={{ scale: 0 }}
        animate={{ scale: 1 }}
        whileHover={{ scale: 1.5, backgroundColor: '#a0a0a0' }}
        transition={{ type: 'spring', stiffness: 300, damping: 15 }}
      />

      {/* Hover Tooltip */}
      <AnimatePresence>
        {isHovered && (
          <motion.div
            className="absolute z-20"
            style={{
              bottom: '100%',
              left: '50%',
              transform: 'translateX(-50%)',
              marginBottom: 16,
            }}
            initial={{ opacity: 0, y: 10, scale: 0.9 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 10, scale: 0.9 }}
            transition={{ type: 'spring', stiffness: 400, damping: 25 }}
          >
            <div
              className="rounded-lg p-4 shadow-xl min-w-[200px]"
              style={{
                backgroundColor: '#ffffff',
                border: '1px solid #787878',
                color: '#333333',
              }}
            >
              {/* Image placeholder if available */}
              {event.image && (
                <div className="mb-2 rounded overflow-hidden bg-gray-100 flex items-center justify-center" style={{ width: 168, height: 100 }}>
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
                style={{ fontSize: config.textSize + 2, color: '#787878' }}
              >
                {event.title}
              </h3>

              {/* Description */}
              <p
                className="mb-1"
                style={{ fontSize: config.textSize - 2, color: '#666' }}
              >
                {event.description}
              </p>

              {/* Date */}
              <p
                className="text-xs"
                style={{ color: '#999' }}
              >
                {event.date}
              </p>
            </div>

            {/* Tooltip Arrow */}
            <div
              className="absolute left-1/2 w-3 h-3 rotate-45"
              style={{
                backgroundColor: '#ffffff',
                borderRight: '1px solid #787878',
                borderBottom: '1px solid #787878',
                bottom: -6,
                marginLeft: -6,
              }}
            />
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
