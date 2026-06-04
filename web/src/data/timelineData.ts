export interface TimelineEvent {
  id: number;
  date: string;
  title: string;
  description?: string;
  image?: string;
}

export interface TimelineConfig {
  textSize: number;
}

export const defaultConfig: TimelineConfig = {
  textSize: 14,
};

// 当前日期为 2026-06-01，时间线范围：2026-06-01 ~ 2027-06-01
export const timelineEvents: TimelineEvent[] = [
  {
    id: 1,
    date: '2026-06-15',
    title: '初夏',
    description: '夏意渐浓，阳光正好。',
  },
  {
    id: 2,
    date: '2026-07-20',
    title: '盛夏',
    description: '炎炎夏日，蝉鸣声声。炎炎夏日，蝉鸣声声。炎炎夏日，蝉鸣声声。炎炎夏日，蝉鸣声声。炎炎夏日，蝉鸣声声。炎炎夏日，蝉鸣声声。炎炎夏日，蝉鸣声声。炎炎夏日，蝉鸣声声。炎炎夏日，蝉鸣声声。炎炎夏日，蝉鸣声声。',
  },
  {
    id: 3,
    date: '2026-08-10',
    title: '夏末',
    description: '暑气渐退，秋风将至。',
  },
  {
    id: 4,
    date: '2026-09-22',
    title: '秋分',
    description: '秋色平分，丹桂飘香。',
  },
  {
    id: 5,
    date: '2026-10-15',
    title: '深秋',
    description: '层林尽染，落叶缤纷。',
  },
  {
    id: 6,
    date: '2026-12-07',
    title: '大雪',
    description: '万物冬藏，雪落无声。',
  },
  {
    id: 7,
    date: '2027-02-10',
    title: '早春',
    description: '冰雪消融，春意萌动。',
  },
  {
    id: 8,
    date: '2027-04-05',
    title: '清明',
    description: '春暖花开，万物清明。',
  },
];

// 未来规划事件（2026-06 ~ 2027-06）
export const futureEvents: TimelineEvent[] = [
  {
    id: 101,
    date: '2026-07-01',
    title: '学习新框架',
    description: '掌握 Next.js 16 新特性和 React 19 新 API。',
  },
  {
    id: 102,
    date: '2026-08-15',
    title: '个人项目上线',
    description: '完成 CrossLine 时间线项目并部署上线。',
  },
  {
    id: 103,
    date: '2026-10-01',
    title: '技术分享',
    description: '准备一场关于前端动画技术栈的技术分享。',
  },
  {
    id: 104,
    date: '2026-12-25',
    title: '年终总结',
    description: '回顾一年的学习与成长，规划新年目标。',
  },
  {
    id: 105,
    date: '2027-03-01',
    title: '春招准备',
    description: '系统复习算法与系统设计，准备面试。',
  },
  {
    id: 106,
    date: '2027-05-01',
    title: '开源贡献',
    description: '向知名开源项目提交 PR，参与社区建设。',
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

/** 获取季节（基于月份）：春 3-5月，夏 6-8月，秋 9-11月，冬 12-2月 */
export function getSeasonFromDate(dateStr: string): string {
  const month = new Date(dateStr).getMonth();
  if (month >= 2 && month <= 4) return 'spring';
  if (month >= 5 && month <= 7) return 'summer';
  if (month >= 8 && month <= 10) return 'autumn';
  return 'winter';
}

/** 将日期转为该年内的百分比位置 (0~100)，基于给定的起止日期范围 */
export function getPositionInRange(dateStr: string, startDate: Date, endDate: Date): number {
  const date = new Date(dateStr);
  const total = endDate.getTime() - startDate.getTime();
  const elapsed = date.getTime() - startDate.getTime();
  return Math.max(0, Math.min(100, (elapsed / total) * 100));
}

/** 获取时间线起止日期（当前日期 ~ 一年后） */
export function getTimelineRange() {
  const now = new Date('2026-06-01');
  const end = new Date(now);
  end.setFullYear(end.getFullYear() + 1);
  return { start: now, end };
}
