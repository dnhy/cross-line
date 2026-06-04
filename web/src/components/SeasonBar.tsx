"use client";

import { motion } from "motion/react";
import { seasonColors, seasonLabels } from "@/data/timelineData";

const seasonOrder = [
  { key: "summer", label: "夏" },
  { key: "autumn", label: "秋" },
  { key: "winter", label: "冬" },
  { key: "spring", label: "春" },
];

export default function SeasonBar() {
  // 四季沿时间线均匀分布（12.5%, 37.5%, 62.5%, 87.5%）
  const positions = [12.5, 37.5, 62.5, 87.5];

  return (
    <div className="w-full">
      <div className="relative w-full h-6">
        {seasonOrder.map((s, index) => (
          <motion.div
            key={s.key}
            className="absolute flex flex-col items-center"
            style={{
              left: `${positions[index]}%`,
              transform: "translateX(-50%)",
            }}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.5 + index * 0.1 }}
          >
            {/* <div
              className="w-1.5 h-1.5 rounded-full mb-0.5"
              style={{ backgroundColor: seasonColors[s.key] }}
            /> */}
            <span
              className="text-[13px] font-medium leading-none"
            //   style={{ color: seasonColors[s.key] }}
            >
              {s.label}
            </span>
          </motion.div>
        ))}
      </div>
    </div>
  );
}
