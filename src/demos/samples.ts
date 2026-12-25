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
    title: 'Example: an app for a personal trainer and their clients',
    summary: 'Clients see their training and meal plan, book sessions and pay. The trainer manages everyone from one place, and AI with an optimiser builds plans in seconds that fit each client’s time and protein targets.',
    delivery: {
      ...delivery,
      summary: 'A developer builds it, and AI tools speed up the screens and the first plan drafts. The trainer always approves plans before clients see them.',
      aiCanDo: ['First drafts of screens and code', 'Draft training plans from a client’s goals', 'Weekly progress summaries'],
      specialistNeeded: ['Data model, sign-in and payments', 'Testing on real phones', 'Publishing and privacy of client data'],
      tools: ['PWA framework', 'Calendar and payment provider', 'Cloud AI API'],
    },
    handoff,
    product: 'A mobile app for one personal trainer and their 20–60 clients: plans, sessions, progress and payments in one place.',
    platform: 'pwa_then_native',
    platformWhy: 'Start as a web app clients install on the home screen. No store approval, one version for iPhone and Android. Move to store apps once the trainer has enough clients to justify it.',
    users: [
      { role: 'Trainer', needs: ['See today’s sessions', 'Write and adjust plans quickly', 'Know who has paid'] },
      { role: 'Client', needs: ['See this week’s plan', 'Book or move a session', 'Track progress', 'Message the trainer'] },
    ],
    mvp: [
      { feature: 'Training plans', what: 'The trainer builds a weekly plan per client from an exercise library, and the client marks what they have done.' },
      { feature: 'Booking', what: 'Clients book free slots from the trainer’s calendar, with reminders.' },
      { feature: 'Progress', what: 'Weight, measurements and lifted weights over time, shown as simple charts.' },
      { feature: 'Messages', what: 'One chat per client, with photos of exercise technique or meals.' },
      { feature: 'Packages and payments', what: 'Monthly packages are paid by card, and the trainer sees who is late with a payment.' },
    ],
    later: [
      { feature: 'Optimised meal plans', what: 'Meal plans that meet each client’s protein and calorie targets within their budget and preparation time.' },
      { feature: 'Nutrition log', what: 'Clients log meals with a photo, and the trainer gets a weekly summary.' },
      { feature: 'Store apps', what: 'Publish on the App Store and Google Play.' },
    ],
    screens: [
      { name: 'Today', forRole: 'Trainer', purpose: 'Overview of the day', elements: ['Sessions with client names', 'Who has not trained this week', 'Unpaid packages'] },
      { name: 'Client profile', forRole: 'Trainer', purpose: 'Everything about one client', elements: ['Goal and notes', 'Current plan', 'Progress charts', 'Payment status'] },
      { name: 'My week', forRole: 'Client', purpose: 'What to do this week', elements: ['Workouts by day', 'Exercise videos', 'Mark as done'] },
      { name: 'Book a session', forRole: 'Client', purpose: 'Pick a time', elements: ['Free slots', 'Sessions left in the package', 'Confirm and add to calendar'] },
      { name: 'Progress', forRole: 'Client', purpose: 'See results', elements: ['Weight and measurements chart', 'Personal bests', 'Photo comparisons'] },
    ],
    data: [
      { entity: 'Client', fields: ['name', 'goal', 'contact', 'package'] },
      { entity: 'Plan', fields: ['client', 'week', 'workouts'] },
      { entity: 'Session', fields: ['client', 'time', 'status'] },
      { entity: 'Measurement', fields: ['client', 'date', 'weight', 'values'] },
      { entity: 'Payment', fields: ['client', 'package', 'amount', 'paid on'] },
    ],
    aiParts: [
      { what: 'Draft next week’s training plan from the client’s goal, logged results and the time they have', runs: 'cloud', personChecks: 'The trainer edits and approves every plan before the client sees it' },
      { what: 'Meal plan: an optimiser picks foods that meet the protein and calorie targets at the lowest cost and preparation time, and AI explains it in plain words', runs: 'cloud', personChecks: 'The trainer checks allergies and preferences before sending' },
    ],
    stack: [
      { layer: 'App (phone and web)', tech: ['nextjs', 'pwa', 'tailwind'], why: 'One installable web app for iPhone and Android, fast to change. Store apps come later, if needed' },
      { layer: 'Backend and API', tech: ['python', 'fastapi'], why: 'Python fits the AI and optimisation work, and FastAPI keeps the API simple and documented' },
      { layer: 'Data', tech: ['postgres', 'redis'], why: 'Clients, plans, sessions and payments in one reliable database. Redis handles reminders and quick lookups' },
      { layer: 'AI', tech: ['anthropic', 'openai'], why: 'Drafts plans and explains them. The model can be replaced without changing the app' },
      { layer: 'Optimisation', tech: ['ortools'], why: 'Computes the best meal and training combination within time, protein and calorie limits. AI alone does not guarantee the numbers' },
      { layer: 'Booking and payments', tech: ['calcom', 'stripe'], why: 'Proven booking and card payments, instead of building our own' },
      { layer: 'Wearables (later)', tech: ['garmin', 'strava', 'fitbit'], why: 'Import workouts automatically once clients ask for it' },
      { layer: 'Hosting and monitoring', tech: ['docker', 'hetzner', 'grafana', 'sentry'], why: 'Low-cost EU hosting, with alerts and error tracking from the first day' },
      { layer: 'Testing', tech: ['pytest', 'playwright', 'githubactions'], why: 'Every change is tested automatically before it reaches clients' },
    ],
    integrations: ['Card payments through a payment provider', 'Google or Apple calendar', 'Email and push reminders'],
    services: [
      { slug: 'apps', package: 'Simple web app', why: 'The app itself, as an installable web app first' },
      { slug: 'apps', package: '', why: 'Booking, packages and card payments' },
      { slug: 'ui-ux-design', package: 'Key screens', why: 'The five screens above, designed and clickable before building' },
      { slug: 'short-form', package: 'Basic edit', why: 'Short exercise demo videos from the trainer’s own clips' },
    ],
    phases: [
      { name: 'Clickable design', what: 'Five key screens to try on a phone before any code' },
      { name: 'First version', what: 'Plans, booking, progress and messages for a few real clients' },
      { name: 'Payments and polish', what: 'Packages, card payments and reminders' },
      { name: 'AI and store apps', what: 'AI plan drafts, then the App Store and Google Play if it makes sense' },
    ],
    openQuestions: ['How many clients, and do they train in person, online or both?', 'Which calendar does the trainer use today?', 'Should clients pay per session or per month?'],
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
