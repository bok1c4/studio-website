/**
 * A short Discord post when someone makes a concept in the private lab, so
 * the team can look at it before the call. Goes to DISCORD_LAB_CHANNEL_ID, or
 * to the briefs channel when that is not set. Never blocks or breaks the lab:
 * failures are only logged.
 */
import { discordConfig, sendPost, plain, oneLine, chunks } from './discord';
import type { LabPayload } from './lab-access.mjs';

export function notifyLabConcept(
  link: LabPayload,
  entry: { lang: string; brief: string; answers?: Record<string, string>; concept: unknown; left: number | null },
) {
  try {
    post(link, entry);
  } catch {
    console.error('lab: Discord notice failed');
  }
}

function post(link: LabPayload, entry: Parameters<typeof notifyLabConcept>[1]) {
  const cfg = discordConfig();
  if (!cfg) return;
  const answers = Object.entries(entry.answers ?? {})
    .map(([q, a]) => `- ${plain(oneLine(q, 200))}: ${plain(oneLine(a, 400))}`)
    .join('\n');
  const concept = JSON.stringify(entry.concept, null, 2);
  void sendPost(cfg, {
    kind: 'lab',
    notify: false,
    title: `Laboratorija · ${oneLine(link.label, 70)}`,
    summary: [
      '**Novi koncept u privatnoj laboratoriji**',
      `**Link:** ${plain(oneLine(link.label))} (id ${plain(link.id)})`,
      `**Jezik:** ${entry.lang === 'sr' ? 'srpski' : 'engleski'}`,
      entry.left != null ? `**Preostalo koncepata na linku:** ${entry.left} od ${link.quota}` : '',
      'Ceo koncept je u prilogu (koncept.json, odgovor AI modela). Sve je sačuvano i na serveru, u data/lab-concepts.',
    ]
      .filter(Boolean)
      .join('\n'),
    messages: [
      ...chunks(plain(entry.brief)).map((part, i) => (i === 0 ? '**Opis** (tekst posetioca, kako ga je napisao):\n' : '') + part),
      ...(answers ? chunks(`**Odgovori na pitanja:**\n${answers}`) : []),
    ],
    uploads: [{ filename: 'koncept.json', bytes: new TextEncoder().encode(concept), type: 'application/json' }],
  }).catch(() => console.error('lab: Discord notice failed'));
}
