export function canEnrollFree(course: { price_cents: number; status: string }) {
  return course.price_cents === 0 && course.status === "published";
}

export function progressPercent(completed: number, total: number) {
  return total > 0 ? Math.min(100, Math.max(0, Math.round((completed / total) * 100))) : 0;
}