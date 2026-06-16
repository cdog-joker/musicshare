"use client";

import { getUserLevel, getNextLevel, formatListenTime } from "@/lib/levels";

interface LevelBadgeProps {
  totalListenTime: number;
  showProgress?: boolean;
  /** 用户资料页用大尺寸 */
  size?: "sm" | "lg";
}

export default function LevelBadge({ totalListenTime, showProgress = false, size = "sm" }: LevelBadgeProps) {
  const level = getUserLevel(totalListenTime);
  const nextLevel = getNextLevel(totalListenTime);

  const isSm = size === "sm";

  return (
    <div className={`inline-flex items-center gap-1.5 ${level.bgColor} rounded-full ${isSm ? "px-2 py-0.5" : "px-3 py-1"}`}>
      <span className={isSm ? "text-sm" : "text-lg"}>{level.emoji}</span>
      <span className={`font-medium ${level.color} ${isSm ? "text-xs" : "text-sm"}`}>
        {level.name}
      </span>
      {showProgress && nextLevel && (
        <span className={`${isSm ? "text-[10px]" : "text-xs"} text-zinc-400`}>
          ({formatListenTime(totalListenTime)} / {formatListenTime(nextLevel.minSeconds)} → {nextLevel.emoji}{nextLevel.name})
        </span>
      )}
    </div>
  );
}
