export const TRUST_BADGES = [
  { icon: "shield-checkmark-outline" as const, text: "Encrypted" },
  { icon: "flash-outline" as const,            text: "MoMo Ready" },
  { icon: "lock-closed-outline" as const,      text: "Secure" },
] as const;

export function formatTimer(secs: number) {
  const m = Math.floor(secs / 60).toString().padStart(2, "0");
  const s = (secs % 60).toString().padStart(2, "0");
  return `${m}:${s}`;
}