import { createFileRoute } from "@tanstack/react-router";
import { LegalPage, CONTACT } from "@/components/legal-page";
import { pageHead } from "@/lib/catalog";
export const Route = createFileRoute("/refund")({ head: () => pageHead("Sera ya kurejesha fedha", "Lini na jinsi ya kuomba kurejeshewa fedha Kileleni."), component: Refund });
function Refund() { return <LegalPage title="Sera ya kurejesha fedha" updated="10 Desemba 2026">
  <h2>Kozi</h2><p>Unaweza kuomba kurejeshewa fedha ndani ya siku 7 baada ya kununua kozi, ikiwa umekamilisha chini ya 30% ya masomo yake.</p>
  <h2>Vitabu pepe na vipakuliwa</h2><p>Kwa kuwa vinapakuliwa papo hapo, vitabu pepe havirejeshewi fedha, isipokuwa faili limeharibika na hatuwezi kukupa nakala nzuri.</p>
  <h2>Malipo yaliyokatwa mara mbili au kozi kutofunguka</h2><p>Tutarekebisha au kurejesha fedha zote.</p>
  <h2>Jinsi ya kuomba</h2><p>Tuma barua pepe kwa <a className="text-primary" href={`mailto:${CONTACT.email}`}>{CONTACT.email}</a> au piga/WhatsApp {CONTACT.phone} ukiwa na namba ya simu uliyolipia na jina la kozi. Fedha hurudishwa kwenye namba hiyo ya pesa ya simu ndani ya siku 7 za kazi.</p>
</LegalPage>; }
