import { cn } from "@/lib/utils";
import { scoreToColor } from "@/lib/score-utils";

interface ScoreBadgeProps {
  score: number;
  size?: "sm" | "md" | "lg";
  className?: string;
}

const sizeClasses = {
  sm: "h-10 w-10 text-sm",
  md: "h-14 w-14 text-xl",
  lg: "h-24 w-24 text-4xl",
} as const;

export function ScoreBadge({ score, size = "md", className }: ScoreBadgeProps) {
  const color = scoreToColor(score);

  return (
    <div
      className={cn(
        "relative flex items-center justify-center rounded-full border-2 font-mono font-extrabold",
        sizeClasses[size],
        className
      )}
      style={{ borderColor: color, color }}
      role="img"
      aria-label={`Roast score: ${score} out of 100`}
    >
      {score}
    </div>
  );
}
