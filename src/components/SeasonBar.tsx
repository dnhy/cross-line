'use client';

import { motion } from 'motion/react';
import { timelineEvents, seasonColors, seasonLabels } from '@/data/timelineData';

export default function SeasonBar() {
  // Calculate season segments based on event distribution
  const totalEvents = timelineEvents.length;
  const seasonOrder = ['spring', 'summer', 'autumn', 'winter'];

  // Find the range of events for each season
  const seasonRanges: { season: string; start: number; end: number }[] = [];
  let currentSeason = '';
  let rangeStart = 0;

  timelineEvents.forEach((event, index) => {
    if (event.season !== currentSeason) {
      if (currentSeason !== '') {
        seasonRanges.push({
          season: currentSeason,
          start: rangeStart,
          end: index,
        });
      }
      currentSeason = event.season;
      rangeStart = index;
    }
  });
  // Push the last season range
  if (currentSeason !== '') {
    seasonRanges.push({
      season: currentSeason,
      start: rangeStart,
      end: totalEvents,
    });
  }

  return (
    <div className="w-full mt-12">
      <div className="relative flex items-center h-8">
        {/* Season background bar */}
        <div className="absolute inset-0 flex rounded-full overflow-hidden">
          {seasonRanges.map((range, index) => {
            const widthPercent = ((range.end - range.start) / totalEvents) * 100;
            return (
              <motion.div
                key={`${range.season}-${index}`}
                className="h-full flex items-center justify-center"
                style={{
                  width: `${widthPercent}%`,
                  backgroundColor: `${seasonColors[range.season]}22`,
                  borderRight: index < seasonRanges.length - 1 ? '1px solid #78787833' : 'none',
                }}
                initial={{ width: 0, opacity: 0 }}
                animate={{ width: `${widthPercent}%`, opacity: 1 }}
                transition={{ delay: 0.3 + index * 0.1, duration: 0.5 }}
              >
                <motion.span
                  className="text-sm font-medium"
                  style={{
                    color: seasonColors[range.season],
                    fontSize: 13,
                  }}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ delay: 0.5 + index * 0.1 }}
                >
                  {seasonLabels[range.season]}
                </motion.span>
              </motion.div>
            );
          })}
        </div>
      </div>

      {/* Season labels below */}
      <div className="relative flex mt-2 px-2">
        {seasonRanges.map((range, index) => {
          const centerPercent = ((range.start + range.end) / 2 / totalEvents) * 100;
          return (
            <motion.div
              key={`label-${index}`}
              className="absolute"
              style={{ left: `${centerPercent}%`, transform: 'translateX(-50%)' }}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.6 + index * 0.1 }}
            >
              <span
                className="text-xs font-medium"
                style={{ color: seasonColors[range.season] }}
              >
                {range.season === 'spring' ? '春季' : range.season === 'summer' ? '夏季' : range.season === 'autumn' ? '秋季' : '冬季'}
              </span>
            </motion.div>
          );
        })}
      </div>
    </div>
  );
}
