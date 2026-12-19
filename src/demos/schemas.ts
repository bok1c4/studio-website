import { z } from 'zod';

/**
 * Structured outputs for the AI demos. The model's answer is validated against
 * these schemas, and the browser renders it into visuals — the model never
 * sends HTML. Shared by the server endpoint and the browser renderer.
 */

export const demoKinds = [
  'solution',
  'business-app',
  'payments',
  'workflow',
  'phone-assistant',
  'brand-identity',
  'website-design',
  'short-form-video',
  'photo-shoot',
  'blueprint',
] as const;
export type DemoKind = (typeof demoKinds)[number];

const hex = z.string().describe('A colour as #RRGGBB');

/** Step 1: the assistant restates the idea and asks what it still needs. */
export const questionsSchema = z.object({
  understood: z.string().describe('One or two sentences restating what the visitor wants'),
  questions: z
    .array(
      z.object({
        id: z.string().describe('Short machine id, e.g. "audience"'),
        question: z.string(),
        options: z.array(z.string()).describe('2-4 suggested answers; empty array for free text'),
      }),
    )
    .describe('At most 3 questions that change the concept most'),
});
export type Questions = z.infer<typeof questionsSchema>;

/** Every concept ends with an honest assessment of who can deliver it. */
const delivery = z.object({
  mode: z
    .enum(['ai_led', 'ai_assisted', 'specialist_led'])
    .describe('ai_led: AI tooling can produce most of it with a specialist reviewing; ai_assisted: a specialist leads with AI speeding up parts; specialist_led: mainly human work'),
  summary: z.string().describe('One sentence explaining the assessment'),
  aiCanDo: z.array(z.string()).describe('Parts AI tooling can realistically produce'),
  specialistNeeded: z.array(z.string()).describe('Parts that need the human specialist'),
  tools: z.array(z.string()).describe('Kinds of tools or integrations that would be used, e.g. "Figma via MCP", "n8n", "Webflow API"'),
});

const handoff = z.object({
  brief: z.string().describe('A short project brief for the specialist, written in the visitor\'s language, 3-6 sentences'),
  openQuestions: z.array(z.string()).describe('What the specialist still has to clarify on the call'),
});

const base = { title: z.string(), summary: z.string(), delivery, handoff };

export const resultSchemas = {
  solution: z.object({
    ...base,
    problem: z.string().describe('The visitor\'s problem restated in one or two plain sentences'),
    options: z
      .array(
        z.object({
          name: z.string().describe('Short name of the approach'),
          service: z.string().describe('The catalogue service slug this belongs to'),
          what: z.string().describe('What would be built, concretely'),
          why: z.string().describe('Why it solves the problem'),
          size: z.enum(['small', 'medium', 'large']),
          aiRuns: z.enum(['none', 'cloud', 'local', 'rented-gpu']).describe('Where AI would run, or none if no AI is needed'),
        }),
      )
      .describe('2-3 genuinely different approaches, the recommended one first; include a non-AI option when it would do the job'),
    systems: z.array(z.object({ name: z.string(), role: z.string() })).describe('3-7 systems involved: what the business already uses and what would be added'),
    connections: z.array(z.object({ from: z.string(), to: z.string(), what: z.string() })).describe('How data moves between the systems for the recommended approach'),
    firstStep: z.string().describe('The smallest useful first step'),
  }),
  payments: z.object({
    ...base,
    markets: z
      .array(
        z.object({
          region: z.string().describe('e.g. Serbia, European Union, United States'),
          methods: z.array(z.string()).describe('How customers there would pay, e.g. cards, Apple Pay, IPS QR, bank transfer'),
          provider: z.string().describe('The kind of provider needed, e.g. "a Serbian bank\'s e-commerce acquiring" or "an international provider such as Stripe or Adyen, if the company is registered in a supported country"'),
          payout: z.string().describe('Where the money lands and in which currency'),
          note: z.string().describe('The main condition or limitation, e.g. company registration country'),
        }),
      )
      .describe('One row per market the visitor sells to'),
    crypto: z.object({
      offered: z.boolean(),
      coins: z.array(z.string()),
      how: z.string().describe('Hosted crypto payment processor or self-hosted payment server; how the customer pays'),
      payout: z.string().describe('Kept as crypto or converted to fiat through a licensed provider'),
      note: z.string().describe('Main condition, e.g. licensing, tax and accounting to be checked; privacy coins like Monero are supported by fewer providers'),
    }),
    flow: z.array(z.string()).describe('4-7 steps from checkout to money in the bank and the record in accounting'),
    requirements: z.array(z.string()).describe('What the business must have or prepare: company account, merchant agreement, verification, terms and refund policy on the site'),
    checks: z.array(z.string()).describe('Legal, tax and compliance questions to confirm with an accountant or lawyer before going live'),
  }),
  'business-app': z.object({
    ...base,
    appName: z.string(),
    roles: z.array(z.object({ name: z.string(), does: z.string() })),
    screens: z.array(z.object({ name: z.string(), purpose: z.string() })).describe('4-7 screens; the first is the main dashboard'),
    kpis: z.array(z.object({ label: z.string(), value: z.string() })).describe('3-4 example metrics with made-up but plausible example values'),
    table: z.object({
      title: z.string(),
      columns: z.array(z.string()).describe('3-5 columns'),
      rows: z.array(z.array(z.string())).describe('4 example rows, each matching the columns; clearly fictional data'),
    }),
    mvp: z.array(z.string()).describe('Features in the first version'),
    later: z.array(z.string()).describe('Features to leave for later'),
  }),
  workflow: z.object({
    ...base,
    trigger: z.string(),
    steps: z
      .array(
        z.object({
          name: z.string(),
          kind: z.enum(['automatic', 'ai', 'human']),
          tool: z.string().describe('The app or service this step touches'),
          detail: z.string(),
        }),
      )
      .describe('4-8 steps in order'),
    exceptions: z.array(z.string()).describe('What happens when something fails or looks uncertain'),
    timeSaved: z.string().describe('A cautious, qualitative estimate, e.g. "most of the manual copying"; no guaranteed numbers'),
  }),
  'phone-assistant': z.object({
    ...base,
    channel: z.enum(['phone', 'chat']).describe('phone for a phone assistant, chat for a website, messaging or internal chat assistant'),
    businessName: z.string().describe('The business name the assistant answers for'),
    greeting: z.string().describe('How the assistant answers the phone'),
    scenario: z.string().describe('One line: who is calling and why, in this example call'),
    call: z
      .array(z.object({ speaker: z.enum(['assistant', 'caller']), text: z.string() }))
      .describe('A realistic example call of 6-10 turns, starting with the assistant greeting; short spoken sentences'),
    durationSeconds: z.number().describe('Plausible length of this example call; 0 for chat'),
    ownerSummary: z.object({
      caller: z.string().describe('Fictional caller name and, if given, a placeholder number like +381 6x xxx xxxx'),
      reason: z.string(),
      outcome: z.string().describe('What was agreed or done during the call'),
      nextSteps: z.array(z.string()).describe('What the owner or team should do, if anything'),
      urgency: z.enum(['low', 'normal', 'urgent']),
    }),
    handles: z.array(z.string()).describe('Kinds of calls the assistant handles on its own'),
    handsOver: z.array(z.string()).describe('When it passes the call or message to a person'),
    connectsTo: z.array(z.string()).describe('Systems it would read from or write to, e.g. calendar, CRM, email'),
  }),
  'brand-identity': z.object({
    ...base,
    directions: z
      .array(
        z.object({
          name: z.string(),
          idea: z.string(),
          wordmark: z.string().describe('The brand name as it would appear in the logo'),
          type: z.enum(['serif', 'sans']),
          weight: z.enum(['light', 'regular', 'bold']),
          letterCase: z.enum(['as-is', 'upper', 'lower']),
          symbol: z.enum(['none', 'circle', 'square', 'arc', 'slash', 'dot']),
          palette: z.array(hex).describe('Exactly 4 colours: background, primary, accent, neutral'),
          keywords: z.array(z.string()),
        }),
      )
      .describe('Exactly 3 distinct directions'),
  }),
  'website-design': z.object({
    ...base,
    siteName: z.string().describe('The business name shown in the site header'),
    palette: z.array(hex).describe('Exactly 4 colours: background, text, accent, surface'),
    type: z.enum(['serif', 'sans']),
    pages: z.array(z.string()).describe('Sitemap, 4-8 pages'),
    sections: z
      .array(
        z.object({
          kind: z.enum(['hero', 'features', 'gallery', 'pricing', 'process', 'team', 'faq', 'contact', 'cta', 'text']),
          heading: z.string(),
          body: z.string(),
        }),
      )
      .describe('Homepage sections in order, 5-8, starting with hero'),
  }),
  'short-form-video': z.object({
    ...base,
    platform: z.string(),
    lengthSeconds: z.number(),
    hook: z.string().describe('The on-screen line in the first 2 seconds'),
    shots: z
      .array(
        z.object({
          start: z.number(),
          end: z.number(),
          visual: z.string(),
          onScreenText: z.string(),
          audio: z.string(),
        }),
      )
      .describe('Shots covering the whole length in order'),
    captionStyle: z.string(),
    music: z.string().describe('Mood and tempo; never a specific copyrighted track'),
    footageNeeded: z.array(z.string()).describe('What the client should film or send'),
  }),
  blueprint: z.object({
    ...base,
    product: z.string().describe('One sentence: what the app is and for whom'),
    platform: z.enum(['pwa', 'native', 'web', 'pwa_then_native']).describe('PWA = web app installed on the home screen'),
    platformWhy: z.string(),
    users: z.array(z.object({ role: z.string(), needs: z.array(z.string()) })).describe('2-4 kinds of user'),
    mvp: z.array(z.object({ feature: z.string(), what: z.string() })).describe('The smallest useful first version, 4-8 features'),
    later: z.array(z.object({ feature: z.string(), what: z.string() })).describe('Good ideas for after the first version, 2-5'),
    screens: z
      .array(z.object({ name: z.string(), forRole: z.string(), purpose: z.string(), elements: z.array(z.string()).describe('3-6 things visible on the screen') }))
      .describe('4-6 key screens'),
    data: z.array(z.object({ entity: z.string(), fields: z.array(z.string()) })).describe('Main things the app stores, 3-6'),
    aiParts: z
      .array(z.object({ what: z.string(), runs: z.enum(['cloud', 'local', 'rented-gpu']), personChecks: z.string() }))
      .describe('Where AI genuinely helps; empty if it does not'),
    integrations: z.array(z.string()).describe('Payments, calendar, email, existing tools'),
    stack: z
      .array(z.object({ layer: z.string(), tech: z.array(z.string()).describe('Technology ids from the provided list, 1-4'), why: z.string() }))
      .describe('The proposed technical stack, 5-9 layers'),
    services: z
      .array(z.object({ slug: z.string(), package: z.string(), why: z.string() }))
      .describe('Catalogue services involved, with the package name that fits; package empty if the service has none'),
    phases: z.array(z.object({ name: z.string(), what: z.string() })).describe('3-4 phases, no dates'),
    openQuestions: z.array(z.string()).describe('What the specialist must clarify on the call'),
  }),
  'photo-shoot': z.object({
    ...base,
    shootType: z.string(),
    shots: z.array(z.object({ name: z.string(), notes: z.string() })).describe('5-10 shots'),
    setup: z.array(z.string()).describe('Location, light, background, props'),
    deliverables: z.array(z.string()),
    pricingBasis: z
      .enum(['per_hour', 'per_product', 'per_session', 'quote'])
      .describe('Which pricing model fits; never invent an amount'),
    pricingNote: z.string().describe('Why that basis fits; mention a "from" price only if it appears in the provided catalogue'),
  }),
} satisfies Record<DemoKind, z.ZodTypeAny>;

export type Result<K extends DemoKind = DemoKind> = z.infer<(typeof resultSchemas)[K]>;
