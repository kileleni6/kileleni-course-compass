export const POINTS = { lesson: 10, quiz: 25, certificate: 100 } as const;
export function learningPoints(s: { lessons: number; quizzes: number; certificates: number }) {
  return s.lessons * POINTS.lesson + s.quizzes * POINTS.quiz + s.certificates * POINTS.certificate;
}
export const BADGES = [
  { id: "first-step", name: "First step", detail: "Complete your first lesson", test: (s: Stats) => s.lessons >= 1 },
  { id: "steady", name: "Steady climber", detail: "Complete 10 lessons", test: (s: Stats) => s.lessons >= 10 },
  { id: "quiz", name: "Quiz ready", detail: "Pass your first quiz", test: (s: Stats) => s.quizzes >= 1 },
  { id: "graduate", name: "Graduate", detail: "Earn your first certificate", test: (s: Stats) => s.certificates >= 1 },
  { id: "summit", name: "Summit", detail: "Reach 500 points", test: (s: Stats) => learningPoints(s) >= 500 },
] as const;
type Stats = { lessons: number; quizzes: number; certificates: number };
export const earnedBadges = (s: Stats) => BADGES.filter(b => b.test(s)).map(b => b.id);
export function discountedCents(price: number, percentOff: number | null) {
  if (!percentOff) return price;
  return Math.max(0, Math.round(price * (100 - Math.min(100, Math.max(0, percentOff))) / 100));
}
