import { useQuery } from "@tanstack/react-query";
import { Award, Lock } from "lucide-react";
import { achievementsOptions } from "@/lib/community.functions";
import { BADGES, earnedBadges, learningPoints } from "@/lib/growth";
export function Achievements() {
  const { data } = useQuery(achievementsOptions());
  if (!data) return <p className="text-sm text-muted-foreground">Loading your achievements…</p>;
  const earned = earnedBadges(data);
  return <div><div className="grid grid-cols-2 sm:grid-cols-4 gap-5 border rounded-md p-6"><div><strong className="text-3xl text-primary">{learningPoints(data)}</strong><p className="text-xs text-muted-foreground mt-1">Learning points</p></div><div><strong className="text-3xl">{data.lessons}</strong><p className="text-xs text-muted-foreground mt-1">Lessons completed</p></div><div><strong className="text-3xl">{data.quizzes}</strong><p className="text-xs text-muted-foreground mt-1">Quizzes passed</p></div><div><strong className="text-3xl">{data.certificates}</strong><p className="text-xs text-muted-foreground mt-1">Certificates</p></div></div>
  <p className="text-xs text-muted-foreground mt-3">Earn 10 points per lesson, 25 per quiz passed and 100 per certificate.</p>
  <div className="grid sm:grid-cols-2 lg:grid-cols-5 gap-4 mt-7">{BADGES.map(b => { const on = earned.includes(b.id); return <div key={b.id} className="border rounded-md p-5 text-center" data-earned={on} style={{ opacity: on ? 1 : 0.55 }}>{on ? <Award className="mx-auto text-primary" size={30} /> : <Lock className="mx-auto text-muted-foreground" size={26} />}<h3 className="font-bold text-sm mt-3">{b.name}</h3><p className="text-xs text-muted-foreground mt-1">{b.detail}</p></div>; })}</div></div>;
}
