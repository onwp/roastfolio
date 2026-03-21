import type { Severity } from "./constants";

export function scoreToSeverity(score: number): Severity {
  if (score <= 30) return "absolute-inferno";
  if (score <= 50) return "heavy-roast";
  if (score <= 70) return "medium-roast";
  if (score <= 85) return "mild-burn";
  return "barely-singed";
}

export function scoreToColor(score: number): string {
  if (score <= 30) return "#ef4444";
  if (score <= 50) return "#f97316";
  if (score <= 70) return "#eab308";
  if (score <= 85) return "#22c55e";
  return "#06b6d4";
}

export function scoreToTextColor(score: number): string {
  if (score <= 30) return "text-red-500";
  if (score <= 50) return "text-orange-500";
  if (score <= 70) return "text-yellow-500";
  if (score <= 85) return "text-green-500";
  return "text-cyan-500";
}

export function scoreToBgColor(score: number): string {
  if (score <= 30) return "bg-red-500/10 border-red-500/30";
  if (score <= 50) return "bg-orange-500/10 border-orange-500/30";
  if (score <= 70) return "bg-yellow-500/10 border-yellow-500/30";
  if (score <= 85) return "bg-green-500/10 border-green-500/30";
  return "bg-cyan-500/10 border-cyan-500/30";
}
