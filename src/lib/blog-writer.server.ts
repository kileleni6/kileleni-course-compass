import { streamResponse } from "@lovable.dev/ai-gateway";
import { supabaseAdmin } from "@/integrations/supabase/client.server";

export const blogTopics = [
  { category: "Kuweka akiba", query: "saving money tips Tanzania" },
  { category: "Kipato mtandaoni", query: "make money online Africa" },
  { category: "Hatifungani", query: "Bank of Tanzania treasury bonds auction" },
  { category: "Soko la hisa", query: "Dar es Salaam Stock Exchange DSE shares" },
  { category: "Mifuko ya uwekezaji", query: "UTT AMIS Tanzania investment fund" },
  { category: "Majengo", query: "real estate investment Tanzania" },
  { category: "Fursa za biashara", query: "business opportunities Tanzania" },
];

/** Pulls this week's popular headlines for a topic from Google News. */
async function research(query: string) {
  const url = `https://news.google.com/rss/search?q=${encodeURIComponent(query + " when:7d")}&hl=en-TZ&gl=TZ&ceid=TZ:en`;
  const res = await fetch(url);
  if (!res.ok) return [];
  const xml = await res.text();
  return [...xml.matchAll(/<item>[\s\S]*?<title>([\s\S]*?)<\/title>[\s\S]*?<\/item>/g)].slice(0, 8).map(m => m[1]!.replace(/<!\[CDATA\[|\]\]>/g, "").replace(/&amp;/g, "&").trim());
}

const slugify = (s: string) => s.toLowerCase().normalize("NFKD").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 70);

export async function writeWeeklyPost(topicIndex?: number) {
  const week = Math.floor(Date.now() / (7 * 86400000));
  const topic = blogTopics[(topicIndex ?? week) % blogTopics.length]!;
  const headlines = await research(topic.query);
  const prompt = `Wewe ni Mr. Kileleni, mwandishi wa Kileleni.net. Andika makala mpya ya blogu kwa Kiswahili fasaha kuhusu "${topic.category}" kwa wasomaji wa Tanzania.
Habari maarufu za wiki hii (zitumie kama msukumo tu; usinakili maneno yao, andika upya kwa mtazamo wako):
${headlines.map(h => "- " + h).join("\n") || "- (hakuna habari mpya; andika mwongozo wa vitendo unaodumu)"}
Mtindo: wa kirafiki, wa kutia moyo, wa vitendo, mifano ya Kitanzania (TZS, M-Pesa, DSE, BoT, UTT AMIS). Usiahidi faida za uhakika. Malizia na hatua 3 za kuchukua na tahadhari fupi kwamba hii si ushauri rasmi wa kifedha.
Muundo wa maandishi: aya fupi; vichwa vidogo vianze na "## "; orodha zianze na "- ".
Rudisha JSON pekee: {"title": string, "excerpt": string (sentensi 1-2), "tags": string[] (3-5), "content": string (maneno 700-1000)}`;
  const stream = await streamResponse({ model: "openai/gpt-6-astra", input: prompt, text: { format: { type: "json_schema", name: "post", strict: true, schema: { type: "object", additionalProperties: false, required: ["title", "excerpt", "tags", "content"], properties: { title: { type: "string" }, excerpt: { type: "string" }, tags: { type: "array", items: { type: "string" } }, content: { type: "string" } } } } } });
  let text = "";
  for await (const ev of stream) { if (ev.type === "response.output_text.delta") text += ev.delta; }
  const post = JSON.parse(text) as { title: string; excerpt: string; tags: string[]; content: string };
  const slug = `${slugify(post.title) || "makala"}-${week}`;
  const { error } = await supabaseAdmin.from("blog_posts").upsert({ slug, title: post.title, excerpt: post.excerpt, content: post.content, category: topic.category, tags: post.tags.slice(0, 5), author: "Mr. Kileleni", image_key: "business", status: "published", published_at: new Date().toISOString(), seo_description: post.excerpt.slice(0, 160) }, { onConflict: "slug" });
  if (error) throw new Error(error.message);
  return { slug, category: topic.category };
}
