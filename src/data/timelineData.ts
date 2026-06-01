export interface TimelineEvent {
  id: number;
  date: string;
  title: string;
  description: string;
  image?: string;
  season: 'spring' | 'summer' | 'autumn' | 'winter';
}

export interface TimelineConfig {
  textSize: number; // base text size in px, determines dot size
}

export const defaultConfig: TimelineConfig = {
  textSize: 14,
};

export const timelineEvents: TimelineEvent[] = [
  {
    id: 1,
    date: '2024-01-15',
    title: '新春伊始',
    description: '新一年的开始，万物复苏的序曲。',
    season: 'winter',
  },
  {
    id: 2,
    date: '2024-03-20',
    title: '春分时节',
    description: '昼夜平分，春暖花开，正是踏青好时节。',
    season: 'spring',
  },
  {
    id: 3,
    date: '2024-05-05',
    title: '立夏',
    description: '夏季伊始，气温渐升，绿树成荫。',
    season: 'spring',
  },
  {
    id: 4,
    date: '2024-06-21',
    title: '夏至',
    description: '白昼最长，阳光炽热，盛夏来临。',
    season: 'summer',
  },
  {
    id: 5,
    date: '2024-08-07',
    title: '立秋',
    description: '暑去凉来，秋高气爽，丰收在望。',
    season: 'summer',
  },
  {
    id: 6,
    date: '2024-09-22',
    title: '秋分',
    description: '秋色平分，丹桂飘香，层林尽染。',
    season: 'autumn',
  },
  {
    id: 7,
    date: '2024-11-07',
    title: '立冬',
    description: '冬季伊始，寒风渐起，万物收藏。',
    season: 'autumn',
  },
  {
    id: 8,
    date: '2024-12-21',
    title: '冬至',
    description: '白昼最短，团圆时刻，静待春归。',
    season: 'winter',
  },
];

export const seasonColors: Record<string, string> = {
  spring: '#4CAF50',
  summer: '#FF9800',
  autumn: '#F44336',
  winter: '#2196F3',
};

export const seasonLabels: Record<string, string> = {
  spring: '春',
  summer: '夏',
  autumn: '秋',
  winter: '冬',
};

export function getMonthFromDate(date: string): number {
  return new Date(date).getMonth();
}

export function getSeasonFromDate(date: string): string {
  const month = getMonthFromDate(date);
  if (month >= 2 && month <= 4) return 'spring';
  if (month >= 5 && month <= 7) return 'summer';
  if (month >= 8 && month <= 10) return 'autumn';
  return 'winter';
}
