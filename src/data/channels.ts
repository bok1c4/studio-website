import type { Loc } from '../i18n';
import { site } from './site';

/**
 * Every way to reach the studio, used by the links page (/links/) and the
 * contact page. Fill in `address` when a channel is set up:
 *  - simplex:  the studio's SimpleX contact or business address link
 *              (SimpleX app → your profile → Create SimpleX address → Share)
 *  - xmpp:     the studio's XMPP address, e.g. hello@yourdomain.com
 *  - discord:  a permanent invite link, e.g. https://discord.gg/abc123
 *  - social:   the full profile URL
 * A channel with `address: null` is shown as "to be confirmed" while the site
 * is in draft, and hidden once `site.draft` is false.
 */
export type ChannelGroup = 'talk' | 'private' | 'community' | 'follow';

export interface Channel {
  id: string;
  group: ChannelGroup;
  name: string;
  address: string | null;
  note: Loc;
  /** Show a QR code so desktop visitors can open it on their phone. */
  qr?: boolean;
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
    id: 'simplex',
    group: 'private',
    name: 'SimpleX',
    address: null, // TODO: studio SimpleX address link
    note: {
      en: 'The most private option: no phone number, no account, end-to-end encrypted. Get the SimpleX app, then tap or scan our link.',
      sr: 'Najprivatnija opcija: bez broja telefona i naloga, šifrovano s kraja na kraj. Instalirajte SimpleX, pa otvorite ili skenirajte naš link.',
    },
    qr: true,
  },
  {
    id: 'xmpp',
    group: 'private',
    name: 'XMPP',
    address: null, // TODO: studio XMPP address
    note: {
      en: 'Open, decentralised chat with OMEMO encryption. Write from any XMPP app (Conversations, Monal, Gajim) with the account you already have.',
      sr: 'Otvoren, decentralizovan čet sa OMEMO šifrovanjem. Pišite nam iz bilo koje XMPP aplikacije (Conversations, Monal, Gajim), sa nalogom koji već imate.',
    },
    qr: true,
  },
  {
    id: 'discord',
    group: 'community',
    name: 'Discord',
    address: null, // TODO: invite link
    note: { en: 'Our community: questions, help and project updates', sr: 'Naša zajednica: pitanja, pomoć i novosti o projektima' },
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
    address: null, // TODO
    note: { en: 'For businesses and partners', sr: 'Za firme i partnere' },
  },
];

/** The link a channel opens. */
export function channelUrl(c: Channel): string | null {
  if (!c.address) return null;
  switch (c.id) {
    case 'email':
      return `mailto:${c.address}`;
    case 'xmpp':
      return `xmpp:${c.address}?message`;
    default:
      return c.address;
  }
}

/** What to show as the visible address. */
export function channelLabel(c: Channel): string | null {
  if (!c.address) return null;
  if (c.id === 'simplex') return null; // SimpleX links are long; the button and QR are enough
  return c.address.replace(/^https?:\/\//, '');
}

/** Channels to show: all while in draft (unset ones marked), only set ones at launch. */
export function visibleChannels(group?: ChannelGroup) {
  return channels.filter((c) => (!group || c.group === group) && (site.draft || c.address));
}
