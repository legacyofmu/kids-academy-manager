import { SUBJECT_STYLES } from "@/data/sampleData";
import type { SubjectType } from "@/types/academy";

export function SubjectBadge({
  subject,
  size = "md",
}: {
  subject: SubjectType;
  size?: "sm" | "md";
}) {
  const style = SUBJECT_STYLES[subject];
  const sizeClass =
    size === "sm"
      ? "px-2 py-0.5 text-xs font-semibold"
      : "px-2.5 py-1 text-xs sm:text-sm font-bold";

  return (
    <span
      className={`inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full ${style.badgeBg} ${style.badgeText} ${sizeClass}`}
    >
      <span className={`h-2 w-2 shrink-0 rounded-full ${style.dotColor}`} />
      {subject}
    </span>
  );
}
