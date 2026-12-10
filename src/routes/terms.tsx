import { createFileRoute } from "@tanstack/react-router";
import { LegalPage, CONTACT } from "@/components/legal-page";
import { pageHead } from "@/lib/catalog";
export const Route = createFileRoute("/terms")({ head: () => pageHead("Masharti ya matumizi", "Masharti ya kutumia Kileleni."), component: Terms });
function Terms() { return <LegalPage title="Masharti ya matumizi" updated="10 Desemba 2026">
  <p>Kwa kutumia Kileleni unakubali masharti haya.</p>
  <h2>Akaunti</h2><p>Toa taarifa sahihi na linda nenosiri lako. Akaunti ni ya mtu mmoja; usishirikishe kozi ulizolipia.</p>
  <h2>Maudhui</h2><p>Kozi, video, vitabu pepe na makala ni mali ya Kileleni. Unapata ruhusa ya kuvitumia kwa kujifunza binafsi tu; usinakili, kuuza wala kusambaza.</p>
  <h2>Malipo</h2><p>Bei ziko kwa Shilingi za Tanzania (TZS). Kozi hufunguliwa baada ya Snippe kuthibitisha malipo. Angalia <a className="text-primary" href="/refund">sera ya kurejesha fedha</a>.</p>
  <h2>Si ushauri wa kifedha</h2><p>Makala na kozi kuhusu kuweka akiba, hisa za DSE, hatifungani, UTT AMIS, crypto, majengo na biashara ni za kuelimisha tu, si ushauri rasmi wa kifedha au uwekezaji. Uwekezaji una hatari; fanya utafiti wako na wasiliana na mshauri aliyesajiliwa kabla ya kuwekeza.</p>
  <h2>Mwenendo</h2><p>Maoni na mijadala ziwe na heshima. Tunaweza kuficha maudhui au kusimamisha akaunti zinazokiuka masharti.</p>
  <h2>Mawasiliano</h2><p>{CONTACT.phone} · <a className="text-primary" href={`mailto:${CONTACT.email}`}>{CONTACT.email}</a></p>
</LegalPage>; }
