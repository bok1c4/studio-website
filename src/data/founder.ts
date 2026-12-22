import type { Lang, Loc } from '../i18n';
import type { PersonLinks } from './people';

export const founder = {
  name: 'Boris Nikolić',
  portfolio: new URL(import.meta.env.PUBLIC_BORIS_PORTFOLIO_URL || 'https://bok1c4.com'),
  role: { en: 'Founder and software engineer', sr: 'Osnivač i softverski inženjer' },
  intro: {
    en: 'Boris works on business software, private AI and integrations. His portfolio includes project notes and examples of how these systems fit into day-to-day work.',
    sr: 'Boris radi na poslovnom softveru, privatnom AI-ju i integracijama. Na portfoliju piše o projektima i pokazuje kako se ovi sistemi uklapaju u svakodnevni posao.',
  },
} as const;

export function portfolioUrl(lang: Lang, path = '') {
  return new URL(lang === 'sr' ? `sr/${path}` : path, founder.portfolio);
}

const both = (path = ''): Loc => ({ en: portfolioUrl('en', path).href, sr: portfolioUrl('sr', path).href });

export const founderLinks: PersonLinks = {
  portfolio: both(),
  blog: both('blog'),
  cv: both('resume'),
  github: 'https://github.com/bok1c4',
  linkedin: 'https://www.linkedin.com/in/boris-nikolic-a44a2126a/',
};

const softwareArticles: Record<string, string> = {
  'it-consulting': 'budzet-za-softver',
  websites: 'web-ili-mobilna-aplikacija',
  'business-applications': 'web-ili-mobilna-aplikacija',
  apps: 'web-ili-mobilna-aplikacija',
  'online-payments': 'online-naplata',
  'ai-automation': 'ai-u-svakodnevnom-radu',
  chatbots: 'ai-u-svakodnevnom-radu',
  'document-ai': 'n8n-ai-workflow',
  'knowledge-assistant': 'ai-u-svakodnevnom-radu',
  'personal-ai': 'privatni-ai',
  'ai-infrastructure': 'privatni-ai',
  'devops-cloud': 'provera-pre-produkcije',
  security: 'provera-pre-produkcije',
  'privacy-setup': 'digitalna-privatnost',
  'digital-safety': 'digitalna-privatnost',
};

export function serviceArticle(lang: Lang, family: string, service: string) {
  const slug = family === 'software-engineering' ? softwareArticles[service] : 'od-brenda-do-objave';
  return portfolioUrl(lang, slug ? `blog/${slug}` : 'blog').href;
}
