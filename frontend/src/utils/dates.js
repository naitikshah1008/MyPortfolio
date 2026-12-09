const toDate = (value) => {
  if (!value) return null;
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? null : date;
};

/** "May 2026" */
export const formatMonthYear = (value) =>
  toDate(value)?.toLocaleDateString("en-US", {
    month: "short",
    year: "numeric",
    timeZone: "UTC",
  }) || "";

/** "May 8, 2026" */
export const formatFullDate = (value) =>
  toDate(value)?.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  }) || "";

/** "Jun 2024 - Aug 2025" or "May 2026 - Present" */
export const formatDateRange = (start, end, current) => {
  const from = formatMonthYear(start);
  const to = current || !end ? "Present" : formatMonthYear(end);
  return from ? `${from} - ${to}` : to;
};
