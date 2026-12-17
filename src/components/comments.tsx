import { T, useI18n } from "@/lib/i18n";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { Link } from "@tanstack/react-router";
import { useState, type FormEvent } from "react";
import { MessageSquare, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { useSession } from "./session";
import { commentsOptions, deleteComment, postComment } from "@/lib/community.functions";
export function Comments({ type, targetId, title }: { type: "post" | "lesson"; targetId: string; title: string }) {
  const { t: tr, label: localLabel, price: localPrice, date: localDate, lang } = useI18n();

  const { user } = useSession(); const client = useQueryClient();
  const { data = [] } = useQuery({ ...commentsOptions(type, targetId), enabled: type === "post" || !!user });
  const post = useServerFn(postComment); const remove = useServerFn(deleteComment);
  const [body, setBody] = useState(""); const [busy, setBusy] = useState(false);
  const refresh = () => client.invalidateQueries({ queryKey: ["comments", type, targetId] });
  async function submit(e: FormEvent) { e.preventDefault(); if (!body.trim()) return; setBusy(true); try { await post({ data: { type, targetId, body } }); setBody(""); await refresh(); toast.success(tr("cm.posted")); } catch (err) { toast.error(err instanceof Error ? err.message : tr("cm.err")); } finally { setBusy(false); } }
  async function drop(id: string) { try { await remove({ data: { id } }); await refresh(); } catch (err) { toast.error(err instanceof Error ? err.message : tr("cm.err")); } }
  return <section className="border-t mt-10 pt-8" aria-label={title}><h2 className="section-title flex items-center gap-2"><MessageSquare size={18} className="text-primary" />{title} <span className="text-sm text-muted-foreground font-normal">({data.length})</span></h2>
    {user ? <form onSubmit={submit} className="mt-5"><textarea aria-label={tr("cm.label")} className="field min-h-24" maxLength={3000} placeholder={type === "lesson" ? tr("cm.phLesson") : tr("cm.phPost")} value={body} onChange={e => setBody(e.target.value)} /><Button type="submit" className="mt-3" disabled={busy || !body.trim()}><T k="cm.post" /></Button></form> : <p className="text-sm text-muted-foreground mt-4"><Link to="/auth" className="text-primary">{tr("cm.loginJoin")}</Link></p>}
    <div className="space-y-5 mt-7">{data.map(c => <div key={c.id} className="border-b pb-4"><div className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3"><p className="text-sm min-w-0 truncate"><strong>{c.author_name}</strong> <span className="text-xs text-muted-foreground">· {localDate(c.created_at)}</span></p>{c.user_id === user?.id && <Button variant="ghost" size="icon" aria-label={tr("cm.delete")} onClick={() => drop(c.id)}><Trash2 /></Button>}</div><p className="text-sm text-muted-foreground mt-2 whitespace-pre-line">{c.body}</p></div>)}</div></section>;
}
