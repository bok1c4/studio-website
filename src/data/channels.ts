import type { Loc } from '../i18n';
import { site } from './site';

/**
 * Every way to reach the studio, used by the links page (/links/) and the
 * contact page. Fill in `address` when a channel is set up:
 *  - discord:  a permanent invite link, e.g. https://discord.gg/abc123
 *  - social:   the full profile URL
 * A channel with `info: true` has no link and is always shown (how calls happen).
 * Any other channel with `address: null` is shown as "to be confirmed" while the site
 * is in draft, and hidden once `site.draft` is false.
 */
export type ChannelGroup = 'talk' | 'community' | 'follow';

export interface Channel {
  id: string;
  group: ChannelGroup;
  name: string;
  address: string | null;
  note: Loc;
  /** Show a QR code so desktop visitors can open it on their phone. */
  qr?: boolean;
  /** Information only, no link (e.g. Google Meet for calls). */
  info?: boolean;
}

export const channels: Channel[] = [
  {
    id: 'email',
    group: 'talk',
    name: 'Email',
    address: site.email,
    note: { en: 'For anything longer, with attachments', sr: 'Za sve duže, sa prilozima' },
  },
  {
    id: 'meet',
    group: 'talk',
    name: 'Google Meet',
    address: null,
    info: true,
    note: {
      en: 'Every call is on Google Meet. The link comes by email once we confirm the time.',
      sr: 'Svi razgovori su preko Google Meet-a. Link stiže imejlom kada potvrdimo termin.',
    },
  },
  {
    id: 'discord',
    group: 'community',
    name: 'Discord',
    address: 'https://discord.gg/WHfExSc5Q9', // never expires, no use limit, lands in #dobrodošli
    note: { en: 'Our community and forum: questions, help and project updates. Join whenever you like.', sr: 'Naša zajednica i forum: pitanja, pomoć i novosti o projektima. Pridružite se kad god želite.' },
  },
  {
    id: 'instagram',
    group: 'follow',
    name: 'Instagram',
    address: null, // TODO
    note: { en: 'Photo, video and design work', sr: 'Fotografija, video i dizajn' },
  },
  {
    id: 'youtube',
    group: 'follow',
    name: 'YouTube',
    address: null, // TODO
    note: { en: 'Demos and longer videos', sr: 'Demoi i duži video' },
  },
  {
    id: 'linkedin',
    group: 'follow',
    name: 'LinkedIn',
    address: 'https://www.linkedin.com/company/kibnet/',
    note: { en: 'For businesses and partners', sr: 'Za firme i partnere' },
  },
];

/** The link a channel opens. */
export function channelUrl(c: Channel): string | null {
  if (!c.address) return null;
  switch (c.id) {
    case 'email':
      return `mailto:${c.address}`;
    default:
      return c.address;
  }
}

/** What to show as the visible address. */
export function channelLabel(c: Channel): string | null {
  if (!c.address) return null;
  return c.address.replace(/^https?:\/\//, '');
}

/** Channels to show: all while in draft (unset ones marked), only set ones at launch. */
export function visibleChannels(group?: ChannelGroup) {
  return channels.filter((c) => (!group || c.group === group) && (site.draft || c.address || c.info));
}
