export function ArticleBody({ text }: { text: string }) {
  const blocks = text.split(/\n{2,}/);
  return <div className="space-y-5 leading-8">{blocks.map((b, i) => {
    if (b.startsWith("## ")) { const [h, ...rest] = b.split("\n"); return <div key={i}><h2 className="text-2xl font-bold mt-8 mb-3">{h!.slice(3)}</h2>{rest.length > 0 && <p>{rest.join(" ")}</p>}</div>; }
    if (b.startsWith("> ")) return <blockquote key={i} className="border-l-4 border-primary pl-5 italic text-muted-foreground">{b.replace(/^> /gm, "")}</blockquote>;
    if (/^- /m.test(b)) return <ul key={i} className="list-disc pl-6 space-y-1">{b.split("\n").map((l, j) => <li key={j}>{l.replace(/^- /, "")}</li>)}</ul>;
    return <p key={i} className="whitespace-pre-line">{b}</p>;
  })}</div>;
}
