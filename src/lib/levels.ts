/**
 * 听歌等级系统
 * 基于累计听歌时长(秒)计算等级
 */

interface Level {
  name: string;
  emoji: string;
  color: string;     // tailwind text color
  bgColor: string;   // tailwind bg color
  minSeconds: number;
}

export const LEVELS: Level[] = [
  { name: "音乐新芽", emoji: "🌱", color: "text-green-500", bgColor: "bg-green-50 dark:bg-green-950", minSeconds: 0 },
  { name: "音乐学徒", emoji: "🎵", color: "text-blue-500", bgColor: "bg-blue-50 dark:bg-blue-950", minSeconds: 3600 },        // 1小时
  { name: "音乐达人", emoji: "🎸", color: "text-purple-500", bgColor: "bg-purple-50 dark:bg-purple-950", minSeconds: 36000 },   // 10小时
  { name: "音乐狂热", emoji: "🔥", color: "text-orange-500", bgColor: "bg-orange-50 dark:bg-orange-950", minSeconds: 180000 },  // 50小时
  { name: "音乐大师", emoji: "👑", color: "text-amber-500", bgColor: "bg-amber-50 dark:bg-amber-950", minSeconds: 720000 },     // 200小时
  { name: "音乐传奇", emoji: "🌟", color: "text-rose-500", bgColor: "bg-rose-50 dark:bg-rose-950", minSeconds: 3600000 },      // 1000小时
];

export function getUserLevel(totalSeconds: number): Level {
  let level = LEVELS[0];
  for (const l of LEVELS) {
    if (totalSeconds >= l.minSeconds) {
      level = l;
    }
  }
  return level;
}

export function getNextLevel(totalSeconds: number): Level | null {
  for (const l of LEVELS) {
    if (totalSeconds < l.minSeconds) {
      return l;
    }
  }
  return null; // 已是最高级
}

export function formatListenTime(seconds: number): string {
  if (seconds < 60) return `${seconds}秒`;
  if (seconds < 3600) return `${Math.floor(seconds / 60)}分钟`;
  return `${Math.floor(seconds / 3600)}小时${Math.floor((seconds % 3600) / 60)}分`;
}
