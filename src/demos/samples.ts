import type { Lang } from '../i18n';
import type { DemoKind, Questions, Result } from './schemas';
import { sr } from './samples-sr';

/**
 * Hand-written example outputs, shown when no AI model is connected. The
 * interface labels them as examples. English is in this file and Serbian in
 * samples-sr.ts; both are a SampleSet, so an example or a field that is
 * missing in one language fails `npm run check`.
 */

/** Work items that have their own example instead of the one for their demo kind. */
type SampleSlug = 'long-form-series' | 'ai-video' | 'chat-assistant' | 'knowledge-assistant' | 'private-ai' | 'document-processing';

export interface SampleSet {
  questions: Questions;
  byKind: { [K in DemoKind]: Result<K> };
  bySlug: Record<SampleSlug, Result>;
}

const sampleQuestions: Questions = {
  understood: 'Example: this is what the assistant does first. It restates your idea and asks what it still needs.',
  questions: [
    { id: 'audience', question: 'Who will use it most?', options: ['My team', 'My customers', 'Both'] },
    { id: 'priority', question: 'What matters most in the first version?', options: ['Speed', 'Simplicity', 'Looks'] },
  ],
};

const delivery = {
  mode: 'ai_assisted' as const,
  summary: 'A specialist leads, and AI tools speed up first drafts and repetitive work.',
  aiCanDo: ['First drafts and variations', 'Repetitive setup work'],
  specialistNeeded: ['Final decisions and quality review', 'Anything that touches your real data or accounts'],
  tools: ['Example set of tools, shown once the AI is connected'],
};
const aiLed = {
  ...delivery,
  mode: 'ai_led' as const,
  summary: 'AI tools can produce most of this, and a specialist checks and finishes it.',
};
const handoff = {
  brief: 'Example brief: this is the short summary the specialist would receive before your call.',
  openQuestions: ['Budget range', 'Preferred timeline'],
};

/** Examples for work items that share a demo kind with another item. */
const samplesBySlug: SampleSet['bySlug'] = {
  'long-form-series': {
    title: 'Example: a 30-minute podcast episode with two hosts',
    summary: 'A clear structure with chapters, so viewers can jump to what interests them and the clips for social media are easy to cut.',
    delivery,
    handoff,
    platform: 'YouTube and Spotify',
    lengthSeconds: 1800,
    hook: 'The one mistake every small shop makes with prices',
    shots: [
      { start: 0, end: 45, visual: 'Best moment of the episode as a teaser, then logo', onScreenText: 'Episode 12', audio: 'Guest quote, then intro music' },
      { start: 45, end: 180, visual: 'Wide shot of both hosts', onScreenText: 'Chapter 1: Why this matters', audio: 'Hosts introduce the topic' },
      { start: 180, end: 900, visual: 'Two cameras, switching to the person who speaks', onScreenText: 'Names at the bottom of the frame', audio: 'Main conversation' },
      { start: 900, end: 1500, visual: 'Cameras and screenshots of examples', onScreenText: 'Chapter 2: Real examples', audio: 'Discussion' },
      { start: 1500, end: 1740, visual: 'Close-ups for the main conclusions', onScreenText: 'Chapter 3: What to do tomorrow', audio: 'Summary' },
      { start: 1740, end: 1800, visual: 'End screen with next episode', onScreenText: 'Subscribe', audio: 'Outro music' },
    ],
    captionStyle: 'Names and chapter titles at the bottom of the frame, and full captions for the social clips',
    music: 'Calm intro and outro theme from a licensed library',
    footageNeeded: ['Both camera recordings', 'Separate audio from each microphone', 'Logo and any screenshots you mention'],
  },
  'ai-video': {
    title: 'Example: a 30-second AI ad for a budgeting app',
    summary: 'Generated scenes, an AI voice-over and captions. No filming needed.',
    delivery: {
      ...delivery,
      mode: 'ai_led',
      summary: 'AI video tools generate the scenes and the voice. Our AI video creator picks the best takes, and an editor finishes the cut.',
      aiCanDo: ['Generating each scene from the storyboard', 'Voice-over in several languages', 'First rough cut'],
      specialistNeeded: ['Choosing and fixing the generated scenes', 'Final edit, timing and captions', 'Checking the licence terms of the tools used'],
      tools: ['AI video generation', 'AI voice-over', 'Editing software'],
    },
    handoff,
    platform: 'Instagram, TikTok and YouTube Shorts',
    lengthSeconds: 30,
    hook: 'Where did your salary go this month?',
    shots: [
      { start: 0, end: 3, visual: 'Generated: a wallet slowly emptying, coins floating away, soft studio light', onScreenText: 'Where did your salary go?', audio: 'Voice-over asks the question' },
      { start: 3, end: 12, visual: 'Generated: a phone on a desk showing colourful spending categories, the camera moves in slowly', onScreenText: 'See every euro', audio: 'Voice-over: the app sorts your spending for you' },
      { start: 12, end: 24, visual: 'Generated: a calm person at a kitchen table smiling at the phone (not a real person)', onScreenText: 'Set a goal. Keep it.', audio: 'Voice-over and light music' },
      { start: 24, end: 30, visual: 'Your logo and app store badges', onScreenText: 'Free to try', audio: 'Music fades out' },
    ],
    captionStyle: 'Bold captions synced to the voice-over',
    music: 'Light, optimistic, around 100 BPM, licensed library track',
    footageNeeded: ['Logo and brand colours', 'Screenshots of the app', 'A reference ad you like'],
  },
  'chat-assistant': {
    title: 'Example: chat assistant for a furniture shop',
    summary: 'Answers questions on the website and in messages, checks delivery areas and collects order requests for the team.',
    delivery: aiLedChat(),
    handoff,
    channel: 'chat',
    businessName: 'Example Furniture',
    greeting: 'Hello. I am the shop’s AI assistant. Ask me about products, delivery or an order.',
    scenario: 'A visitor asks about delivery of a sofa.',
    call: [
      { speaker: 'assistant', text: 'Hello. I am the shop’s AI assistant. Ask me about products, delivery or an order.' },
      { speaker: 'caller', text: 'Do you deliver to Novi Sad, and how long does it take?' },
      { speaker: 'assistant', text: 'Yes, we deliver to Novi Sad. Items in stock arrive within 3–5 working days. Which item are you interested in?' },
      { speaker: 'caller', text: 'The grey corner sofa.' },
      { speaker: 'assistant', text: 'It is in stock. I can pass an order request to the team. May I have your name and phone number?' },
      { speaker: 'caller', text: 'Marko, 06x xxx xxxx.' },
      { speaker: 'assistant', text: 'Thank you, Marko. The team will call you today to confirm the order and delivery date.' },
    ],
    durationSeconds: 0,
    ownerSummary: {
      caller: 'Marko Example, +381 6x xxx xxxx',
      reason: 'Grey corner sofa, delivery to Novi Sad',
      outcome: 'Order request taken',
      nextSteps: ['Call back today to confirm order and delivery'],
      urgency: 'normal',
    },
    handles: ['Product, stock and delivery questions', 'Order requests', 'Opening hours and showroom location'],
    handsOver: ['Complaints and returns', 'Custom orders', 'Anyone who asks for a person'],
    connectsTo: ['Product catalogue', 'Website and messaging apps', 'Email to the sales team'],
  },
  'knowledge-assistant': {
    title: 'Example: internal assistant for an accounting office',
    summary: 'Staff ask about procedures, deadlines and client rules and get answers from the office’s own documents, with the source linked.',
    delivery: aiLedChat(),
    handoff,
    channel: 'chat',
    businessName: 'Example Accounting (internal)',
    greeting: 'Ask me about our procedures, templates or client rules.',
    scenario: 'A new colleague asks how to handle a late invoice.',
    call: [
      { speaker: 'assistant', text: 'Ask me about our procedures, templates or client rules.' },
      { speaker: 'caller', text: 'A client sent last month’s invoices late. What do we do?' },
      { speaker: 'assistant', text: 'According to the “Late documents” procedure: book them in the current month, note it in the client file, and email the client using template 4. Source: Procedures › Bookkeeping › Late documents.' },
      { speaker: 'caller', text: 'Who approves that?' },
      { speaker: 'assistant', text: 'The client’s lead accountant. For this client, that person is listed in the client card in the CRM.' },
    ],
    durationSeconds: 0,
    ownerSummary: {
      caller: 'New colleague (internal)',
      reason: 'Procedure for late invoices',
      outcome: 'Answered from the procedures folder',
      nextSteps: [],
      urgency: 'low',
    },
    handles: ['Procedures and checklists', 'Where a template or document is', 'Client-specific rules'],
    handsOver: ['Anything not in the documents', 'Decisions that need a senior colleague'],
    connectsTo: ['Shared drive', 'CRM (read only)', 'Runs on the office’s own server'],
  },
  'private-ai': {
    title: 'Example: AI on a clinic’s own server',
    summary: 'A private clinic wants AI help with reports and patient questions, but patient data must not leave the clinic.',
    delivery: {
      ...delivery,
      summary: 'A developer sets up the server, model and connections, and the clinic’s staff approve everything the AI drafts.',
    },
    handoff,
    problem: 'Doctors spend evenings writing reports, but patient records cannot be sent to a public AI service.',
    options: [
      {
        name: 'Open model on a clinic server',
        service: 'ai-infrastructure',
        what: 'An open AI model on a GPU server in the clinic, connected to the records system, drafting reports for the doctor to approve.',
        why: 'Data never leaves the building, and there are no fees per use.',
        size: 'large',
        aiRuns: 'local',
      },
      {
        name: 'Dedicated rented GPU',
        service: 'ai-infrastructure',
        what: 'The same model on a GPU server rented and managed by the studio, reachable only from the clinic over a private connection.',
        why: 'No hardware to buy, and more power when needed.',
        size: 'medium',
        aiRuns: 'rented-gpu',
      },
    ],
    systems: [
      { name: 'Records system', role: 'Patient data and visit notes' },
      { name: 'GPU server', role: 'Runs the open AI model' },
      { name: 'Report drafts app', role: 'Doctor reviews and approves drafts' },
    ],
    connections: [
      { from: 'Records system', to: 'GPU server', what: 'visit notes for the draft' },
      { from: 'GPU server', to: 'Report drafts app', what: 'draft report' },
      { from: 'Report drafts app', to: 'Records system', what: 'approved report saved' },
    ],
    firstStep: 'A one-week test on anonymised past reports, to measure how much editing the drafts need.',
  },
  'document-processing': {
    title: 'Example: supplier invoices read by AI',
    summary: 'Invoices from email are read, checked against orders and prepared for accounting. A person confirms anything unclear.',
    delivery: aiLedChat(),
    handoff,
    trigger: 'An invoice arrives in the shared inbox',
    steps: [
      { name: 'Collect the attachment', kind: 'automatic', tool: 'Email', detail: 'PDFs and scans are saved' },
      { name: 'Read the invoice', kind: 'ai', tool: 'Document AI', detail: 'Supplier, number, date, items, VAT and total' },
      { name: 'Match the order', kind: 'automatic', tool: 'ERP', detail: 'Compared with the purchase order' },
      { name: 'Confirm differences', kind: 'human', tool: 'Approval list', detail: 'Only invoices that do not match' },
      { name: 'Prepare the entry', kind: 'automatic', tool: 'Accounting software', detail: 'Draft entry, ready to post' },
    ],
    exceptions: ['Unreadable scans go to a person', 'New suppliers are flagged for a check'],
    timeSaved: 'Most of the typing. People only look at the exceptions.',
  } as Result,
};

function aiLedChat() {
  return {
    mode: 'ai_led' as const,
    summary: 'Once set up, AI does most of the work. A developer connects it and sets the rules for what it may do.',
    aiCanDo: ['Answering and drafting', 'Reading and summarising documents'],
    specialistNeeded: ['Connecting your systems', 'Rules for hand-over to a person', 'Testing on real examples'],
    tools: ['AI model (cloud or local)', 'Your existing systems through their APIs'],
  };
}

const samples: SampleSet['byKind'] = {
  blueprint: {
    title: 'Example: a wholesaler’s orders and invoices, entered into the ERP on their own',
    summary: 'Orders from distributors, supplier invoices and bank statements reach the ERP without retyping. AI reads the documents, plain rules compare them, and a person approves what does not match.',
    delivery: {
      ...delivery,
      summary: 'An engineer builds it with your people, and AI tools speed up the screens and the reading of documents. Nothing is written into the ERP or sent to the bank unless a rule or a person approves it.',
      aiCanDo: ['First drafts of screens and code', 'Reading fields from invoices and orders', 'A daily summary of what is waiting'],
      specialistNeeded: ['Connections to the ERP, the bank and distributors', 'Matching rules, and who approves what', 'Tests on copies of your real documents, and access rights'],
      tools: ['Web app framework', 'The ERP’s documented API', 'Cloud AI API or a model on your server'],
    },
    handoff,
    product: 'A web app for the office of a wholesaler: orders, supplier invoices and bank statements arrive in one place, are checked, and go into the ERP.',
    platform: 'web',
    platformWhy: 'Office staff use it on a computer, next to the ERP. It needs no app store and opens in the browser they already use.',
    users: [
      { role: 'Sales clerk', needs: ['See new orders from distributors', 'Fix what could not be read', 'Know which orders are in the ERP'] },
      { role: 'Accountant', needs: ['See invoices that do not match', 'Approve an invoice or send it back', 'Match bank statement lines to open invoices'] },
      { role: 'Manager', needs: ['See what is waiting, and for how long', 'See who approved what'] },
    ],
    mvp: [
      { feature: 'Order intake', what: 'Orders arrive as EDI messages, from the distributor portal or by email, and become draft orders in the ERP.' },
      { feature: 'Supplier invoices', what: 'Invoices arrive through SEF or as a PDF. AI reads the fields, and rules compare the invoice with the purchase order and the goods receipt.' },
      { feature: 'Approval', what: 'What matches goes on by itself. A person sees every difference and decides.' },
      { feature: 'Bank statements', what: 'The daily statement closes paid invoices. Lines that match nothing wait for the accountant.' },
      { feature: 'Log', what: 'Every message, decision and entry in the ERP is recorded, with who and when.' },
    ],
    later: [
      { feature: 'Carriers', what: 'Pickup orders go to the carrier, and the delivery status comes back into the ERP.' },
      { feature: 'Payment list', what: 'Invoices that are due, prepared for the person who signs payment orders. AI has no access to payments.' },
      { feature: 'Payroll postings', what: 'The payroll total from the HR system arrives in finance as a posting, without personal data.' },
    ],
    screens: [
      { name: 'Inbox', forRole: 'Sales clerk', purpose: 'Everything that arrived today', elements: ['Orders by distributor', 'Status: read, waiting, in the ERP', 'What could not be read'] },
      { name: 'Invoice check', forRole: 'Accountant', purpose: 'One invoice next to its order and receipt', elements: ['The PDF or e-invoice', 'Fields the AI read, and how sure it is', 'Differences marked', 'Approve or send back'] },
      { name: 'Bank statement', forRole: 'Accountant', purpose: 'Match payments to invoices', elements: ['Statement lines', 'A suggested invoice for each line', 'Lines with no match'] },
      { name: 'Waiting', forRole: 'Manager', purpose: 'What is stuck, and where', elements: ['Items by age', 'Who each one is waiting for', 'Messages that failed'] },
      { name: 'Log', forRole: 'Manager', purpose: 'Who did what', elements: ['Every entry in the ERP', 'Who approved it', 'The original document'] },
    ],
    data: [
      { entity: 'Document', fields: ['type', 'source', 'received on', 'status'] },
      { entity: 'Order', fields: ['distributor', 'lines', 'ERP number'] },
      { entity: 'Invoice', fields: ['supplier', 'number', 'amount', 'purchase order'] },
      { entity: 'Statement line', fields: ['date', 'amount', 'payer', 'matched invoice'] },
      { entity: 'Decision', fields: ['document', 'person', 'time', 'note'] },
    ],
    aiParts: [
      { what: 'Reads the supplier, number, amounts and lines from an invoice or an order, and says for each field how sure it is', runs: 'cloud', personChecks: 'A person confirms every field the AI is not sure about' },
      { what: 'Suggests which open invoice a line of the bank statement pays', runs: 'cloud', personChecks: 'The accountant confirms every match that is not exact' },
    ],
    stack: [
      { layer: 'Screens', tech: ['nextjs', 'tailwind'], why: 'A web app for the office, fast to change' },
      { layer: 'Integration service', tech: ['python', 'fastapi'], why: 'Receives messages, checks them and calls the ERP. Python fits the work with documents' },
      { layer: 'Queue', tech: ['rabbitmq'], why: 'A message that fails is kept and sent again, without a duplicate in the ERP' },
      { layer: 'Data', tech: ['postgres'], why: 'Documents, decisions and the log in one reliable database' },
      { layer: 'Your ERP', tech: ['odoo'], why: 'The system you already run, shown here with Odoo. The same approach fits SAP and other systems with a documented API' },
      { layer: 'AI', tech: ['anthropic', 'openai'], why: 'Reads documents and proposes. It never writes into the ERP: an ordinary program does, after a rule or a person approves' },
      { layer: 'Hosting and monitoring', tech: ['docker', 'hetzner', 'grafana', 'sentry'], why: 'EU hosting, with an alert when a message is stuck' },
      { layer: 'Testing', tech: ['pytest', 'playwright', 'githubactions'], why: 'Every change is tested automatically on sample documents before it reaches your data' },
    ],
    integrations: ['The ERP, through its documented API', 'Bank statements and payment orders, in the bank’s format', 'Orders from distributors: EDI, portal or email', 'E-invoices through SEF'],
    services: [
      { slug: 'ai-automation', package: 'Connected workflows', why: 'The flow from a document to the ERP, with monitoring' },
      { slug: 'document-ai', package: '', why: 'Reading invoices and orders, with unsure fields sent to a person' },
      { slug: 'business-applications', package: 'Internal tool', why: 'The screens where people check and approve' },
      { slug: 'ai-infrastructure', package: '', why: 'The map of your systems, and where the AI runs' },
    ],
    phases: [
      { name: 'Map of the systems', what: 'What arrives from where, in which format, and who approves it today' },
      { name: 'One flow first', what: 'Supplier invoices from arrival to posting, on copies of real documents' },
      { name: 'Orders and the bank', what: 'Orders from distributors and bank statements, on the same base' },
      { name: 'Carriers and HR', what: 'Delivery status and payroll postings, if they are worth it' },
    ],
    openQuestions: ['Which ERP do you use, and does it have an API or only file import?', 'In which format does your bank send statements?', 'Who approves an invoice today?'],
  },
  solution: {
    title: 'Example: a car repair shop losing customers and time',
    summary: 'Calls go unanswered while mechanics work, and job cards are on paper, so customers wait and the owner never knows what is ready.',
    delivery: {
      ...delivery,
      summary: 'A developer builds and connects it, and AI handles the calls and summaries once it is set up.',
    },
    handoff,
    problem: 'Customers cannot reach the workshop by phone during the day, and the status of each car is on paper job cards.',
    options: [
      {
        name: 'Phone assistant and digital job cards',
        service: 'chatbots',
        what: 'An AI assistant answers calls, books inspections and tells customers if their car is ready. It reads the status from a simple job-card app that the mechanics update on a tablet.',
        why: 'Solves the missed calls and the “is my car ready?” calls at the same time.',
        size: 'medium',
        aiRuns: 'cloud',
      },
      {
        name: 'Online booking and SMS when ready',
        service: 'websites',
        what: 'Booking on the website and an automatic text message when a job is marked done.',
        why: 'Cheaper and without AI. It removes most calls, but questions still come by phone.',
        size: 'small',
        aiRuns: 'none',
      },
      {
        name: 'Full workshop system',
        service: 'business-applications',
        what: 'Job cards, parts stock and invoices in one app, connected to accounting.',
        why: 'Worth it when paper is also causing billing mistakes.',
        size: 'large',
        aiRuns: 'none',
      },
    ],
    systems: [
      { name: 'Phone line', role: 'Calls forwarded to the assistant when nobody answers' },
      { name: 'AI phone assistant', role: 'Answers, books, checks job status' },
      { name: 'Job-card app', role: 'Mechanics mark jobs as started and done' },
      { name: 'Calendar', role: 'Free inspection slots' },
      { name: 'SMS service', role: 'Message when the car is ready' },
    ],
    connections: [
      { from: 'AI phone assistant', to: 'Calendar', what: 'books inspections' },
      { from: 'AI phone assistant', to: 'Job-card app', what: 'reads car status' },
      { from: 'Job-card app', to: 'SMS service', what: 'job done, customer notified' },
    ],
    firstStep: 'Two weeks of digital job cards on one tablet, to see whether mechanics keep them up to date.',
  },
  payments: {
    title: 'Example: a Serbian web shop selling to Serbia and the EU',
    summary: 'Card and instant payments at checkout, with optional crypto, so money arrives in the shop’s own accounts instead of cash on delivery.',
    delivery,
    handoff,
    markets: [
      {
        region: 'Serbia',
        methods: ['Visa, Mastercard, DinaCard', 'IPS QR instant payment'],
        provider: 'A Serbian bank’s e-commerce service or a licensed payment institution',
        payout: 'Business account in Serbia, in RSD',
        note: 'Needs a merchant agreement with the bank or institution',
      },
      {
        region: 'European Union',
        methods: ['Cards', 'Apple Pay / Google Pay'],
        provider: 'The Serbian acquirer if it accepts foreign cards, or an international provider if the company is registered in a supported country',
        payout: 'EUR account',
        note: 'International providers such as Stripe or Adyen depend on the country where the company is registered',
      },
    ],
    crypto: {
      offered: true,
      coins: ['Bitcoin', 'Monero', 'USDT / USDC'],
      how: 'A payment server on the shop’s own server shows a payment address at checkout and confirms the order when the payment arrives.',
      payout: 'Kept in the shop’s wallet, or converted to RSD/EUR through a licensed provider',
      note: 'Fewer providers support Monero. Licensing, tax and accounting treatment are still to be confirmed.',
    },
    flow: [
      'Customer chooses card, IPS or crypto at checkout',
      'The provider confirms the payment',
      'The order is marked as paid automatically',
      'Money is paid out to the business account',
      'The payment is recorded in accounting',
    ],
    requirements: ['Registered business and business bank account', 'Merchant agreement with the payment provider', 'Terms, delivery and refund policy published on the site', 'Company verification with each provider'],
    checks: ['Tax and accounting treatment of card and crypto income', 'Whether crypto conversion needs a licensed provider under local law', 'Consumer rules for refunds in each market'],
  },
  'business-app': {
    title: 'Example: order tracking for a small bakery',
    summary: 'One place to take orders, plan the day’s baking and see what is ready for pickup.',
    delivery,
    handoff,
    appName: 'Crumb',
    roles: [
      { name: 'Owner', does: 'Sees an overview of the day and edits prices' },
      { name: 'Baker', does: 'Gets the baking list for each morning' },
      { name: 'Counter staff', does: 'Takes orders and marks pickups' },
    ],
    screens: [
      { name: 'Today', purpose: 'Orders, baking list and pickups for the day' },
      { name: 'Orders', purpose: 'Create and edit customer orders' },
      { name: 'Products', purpose: 'Items, prices and recipes' },
      { name: 'Customers', purpose: 'Contact details and order history' },
      { name: 'Reports', purpose: 'Weekly totals' },
    ],
    kpis: [
      { label: 'Orders today', value: '42' },
      { label: 'Ready for pickup', value: '17' },
      { label: 'Still to bake', value: '9' },
    ],
    table: {
      title: 'Today’s orders',
      columns: ['Customer', 'Item', 'Pickup', 'Status'],
      rows: [
        ['A. Example', 'Sourdough ×2', '08:30', 'Ready'],
        ['B. Sample', 'Birthday cake', '12:00', 'Baking'],
        ['C. Demo', 'Croissants ×6', '09:15', 'Ready'],
        ['D. Test', 'Rye loaf', '17:00', 'Queued'],
      ],
    },
    mvp: ['Orders with pickup times', 'Daily baking list', 'Staff accounts'],
    later: ['Online ordering for customers', 'SMS reminders'],
  },
  workflow: {
    title: 'Example: supplier invoices into accounting',
    summary: 'Invoices arriving by email are read, checked and prepared for the accounting system, and a person approves each one.',
    delivery: aiLed,
    handoff,
    trigger: 'A supplier invoice arrives in the shared inbox',
    steps: [
      { name: 'Collect the PDF', kind: 'automatic', tool: 'Email', detail: 'Attachments are saved to a folder' },
      { name: 'Read the invoice', kind: 'ai', tool: 'Document extraction', detail: 'Supplier, date, amounts and VAT are extracted' },
      { name: 'Check the fields', kind: 'automatic', tool: 'Validation rules', detail: 'Totals and supplier details are compared with past invoices' },
      { name: 'Approve', kind: 'human', tool: 'Approval list', detail: 'Someone confirms or corrects the entry' },
      { name: 'Send to accounting', kind: 'automatic', tool: 'Accounting software', detail: 'The approved entry is created as a draft' },
    ],
    exceptions: ['Unreadable or unusual invoices go to a person', 'Every failure sends an alert'],
    timeSaved: 'Most of the manual copying. The checking stays with your team.',
  },
  'phone-assistant': {
    title: 'Example: phone assistant for a dental practice',
    summary: 'Answers every call, books check-ups into the calendar and sends the practice a short summary of each call.',
    delivery: {
      ...aiLed,
      summary: 'A voice-agent platform does most of the work. A developer sets up the knowledge, the calendar link and the hand-over rules, and tests it on real questions.',
      aiCanDo: ['Answering and holding the conversation', 'Transcripts and summaries of every call', 'Booking into free calendar slots'],
      specialistNeeded: ['Setting up the phone number and calendar access', 'Writing what it may and may not say', 'Testing before it answers real patients'],
      tools: ['Voice-agent platform with a phone number', 'Speech-to-text transcription', 'Calendar integration', 'Email or CRM for summaries'],
    },
    handoff,
    channel: 'phone',
    businessName: 'Example Dental',
    greeting: 'Good morning, Example Dental. I am the practice’s AI assistant. How can I help?',
    scenario: 'A patient wants a check-up and mentions a sore tooth.',
    call: [
      { speaker: 'assistant', text: 'Good morning, Example Dental. I am the practice’s AI assistant. How can I help?' },
      { speaker: 'caller', text: 'Hi, I would like to book a check-up. And one tooth has been hurting a bit.' },
      { speaker: 'assistant', text: 'I can book that. Is the pain strong, or is there any swelling?' },
      { speaker: 'caller', text: 'No swelling, it just hurts when I drink something cold.' },
      { speaker: 'assistant', text: 'Thank you. The first free check-up is Thursday at 10:00, or Friday at 14:30. Which suits you?' },
      { speaker: 'caller', text: 'Thursday at ten is good.' },
      { speaker: 'assistant', text: 'Booked for Thursday at 10:00. May I have your name and mobile number for the reminder?' },
      { speaker: 'caller', text: 'Ana Example, 06x xxx xxxx.' },
      { speaker: 'assistant', text: 'Thank you, Ana. I will let the dentist know about the sensitivity. If it gets worse before Thursday, call and say it is urgent.' },
    ],
    durationSeconds: 94,
    ownerSummary: {
      caller: 'Ana Example, +381 6x xxx xxxx',
      reason: 'Check-up; sensitivity to cold in one tooth',
      outcome: 'Booked for Thursday at 10:00',
      nextSteps: ['Dentist to check the sensitive tooth at the visit'],
      urgency: 'normal',
    },
    handles: ['Booking, moving and cancelling appointments', 'Opening hours, location and parking', 'Which treatments the practice offers'],
    handsOver: ['Strong pain, swelling or bleeding, marked urgent for a call-back', 'Questions about bills or a specific treatment plan', 'Anyone who asks for a person'],
    connectsTo: ['Practice calendar', 'Email to reception', 'Patient list (read only)'],
  },
  'brand-identity': {
    title: 'Example: identity for a neighbourhood coffee roaster',
    summary: 'Three directions, from warm and crafted to clean and modern.',
    delivery,
    handoff,
    directions: [
      { name: 'Roasted', idea: 'Warm, crafted, a little old-fashioned', wordmark: 'Ember & Bean', type: 'serif', weight: 'regular', letterCase: 'as-is', symbol: 'circle', palette: ['#f4ebe1', '#3b2317', '#c8632b', '#9c8b7a'], keywords: ['warm', 'craft', 'trust'] },
      { name: 'Daily', idea: 'Simple and friendly for everyday regulars', wordmark: 'ember & bean', type: 'sans', weight: 'bold', letterCase: 'lower', symbol: 'dot', palette: ['#fffaf0', '#1d3557', '#e9b44c', '#a8b3c2'], keywords: ['friendly', 'simple', 'local'] },
      { name: 'Origin', idea: 'Precise and modern, about where the beans come from', wordmark: 'EMBER & BEAN', type: 'sans', weight: 'light', letterCase: 'upper', symbol: 'slash', palette: ['#111111', '#f2f2f2', '#7fb069', '#5c5c5c'], keywords: ['precise', 'modern', 'origin'] },
    ],
  },
  'website-design': {
    title: 'Example: website for a physiotherapy practice',
    summary: 'A calm site that explains treatments and makes booking easy.',
    delivery: aiLed,
    handoff,
    siteName: 'Example Physio',
    palette: ['#f6f8f7', '#18322b', '#2f8f6b', '#ffffff'],
    type: 'sans',
    pages: ['Home', 'Treatments', 'Team', 'Prices', 'Book', 'Contact'],
    sections: [
      { kind: 'hero', heading: 'Move without pain again', body: 'Physiotherapy for back, neck and sports injuries.' },
      { kind: 'features', heading: 'What we treat', body: 'Back pain, sports injuries, recovery after surgery.' },
      { kind: 'process', heading: 'Your first visit', body: 'Assessment, a plan, then treatment.' },
      { kind: 'team', heading: 'Meet the therapists', body: 'Short profiles with specialisations.' },
      { kind: 'pricing', heading: 'Prices', body: 'Clear prices per session.' },
      { kind: 'cta', heading: 'Book your assessment', body: 'Choose a time that suits you.' },
    ],
  },
  'short-form-video': {
    title: 'Example: 20-second reel for a new menu item',
    summary: 'A fast reel that shows the dish being made and ends with where to get it.',
    delivery,
    handoff,
    platform: 'Instagram Reels',
    lengthSeconds: 20,
    hook: 'You have not tried this yet',
    shots: [
      { start: 0, end: 2, visual: 'Close-up of the finished dish', onScreenText: 'You have not tried this yet', audio: 'The beat starts' },
      { start: 2, end: 9, visual: 'Quick cuts of preparation', onScreenText: 'Made fresh every morning', audio: 'Music' },
      { start: 9, end: 15, visual: 'First bite, reaction', onScreenText: '', audio: 'Natural sound and music' },
      { start: 15, end: 20, visual: 'Storefront and logo', onScreenText: 'Only this month', audio: 'Music fades out' },
    ],
    captionStyle: 'Bold white captions, centred, one line at a time',
    music: 'Upbeat, around 110 BPM, licensed library track',
    footageNeeded: ['Vertical close-ups of the dish', 'Preparation shots', 'A shot of the storefront'],
  },
  'photo-shoot': {
    title: 'Example: product photos for an online shop',
    summary: 'Clean catalogue images plus a few styled shots for social media.',
    delivery: {
      ...delivery,
      mode: 'specialist_led',
      summary: 'The photographer does the shoot. AI only helps to plan it.',
      aiCanDo: ['A first shot list', 'Organising files after the shoot'],
    },
    handoff,
    shootType: 'Product catalogue',
    shots: [
      { name: 'Front on white', notes: 'Every product, same angle' },
      { name: 'Three-quarter view', notes: 'Shows depth' },
      { name: 'Detail', notes: 'Texture or label' },
      { name: 'In use', notes: 'Styled, for social media' },
    ],
    setup: ['Studio table with white background', 'Two soft lights', 'A few simple props for styled shots'],
    deliverables: ['Edited images for the shop', 'Square crops for social media'],
    pricingBasis: 'per_product',
    pricingNote: 'Catalogue work is easiest to price per product, and styled shots are planned separately.',
  },
};

const sampleSets: Record<Lang, SampleSet> = {
  en: { questions: sampleQuestions, byKind: samples, bySlug: samplesBySlug },
  sr,
};

/** The prepared example for a work page, in the page's language. */
export function sampleFor(lang: Lang, kind: DemoKind, slug: string): Result {
  const set = sampleSets[lang];
  return (set.bySlug as Record<string, Result | undefined>)[slug] ?? set.byKind[kind];
}

/** The prepared follow-up questions, in the page's language. */
export function sampleQuestionsFor(lang: Lang): Questions {
  return sampleSets[lang].questions;
}
