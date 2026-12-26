/**
 * Work we can point to, shown on the home page ("What our team has worked on")
 * and on the profile of the person who did it (people.ts `work`).
 *
 * This is past work of the people in the team. An entry names who the work was
 * for, the area and the person, and says nothing about the project itself:
 * some of it is under a non-disclosure agreement (owner, 25 Dec 2026). The name
 * comes from that person's own public portfolio or CV, or from the owner. A
 * client of the studio itself is still named only with their written permission.
 *
 * - `named: true`  shows the client's name (and logo, if `logo` is set).
 * - `named: false` describes the client without anything that identifies
 *   them: no name, no logo, no town, no photos.
 * - `confirmed: false` marks a description the team has not checked yet;
 *   it shows with a "draft" tag and is hidden at launch.
 */
import type { Loc } from '../i18n';

export interface Experience {
  id: string;
  named: boolean;
  /** Client name, or a neutral description when not named. */
  client: Loc;
  /** Simple Icons slug for the client's logo (named clients only). */
  logo?: string;
  /** Crop for a wide wordmark logo (SVG viewBox). */
  logoCrop?: string;
  /** Our role and what we did. Left out for work that may be named but not described. */
  what?: Loc;
  /** The concrete pieces of work, one line each. */
  highlights?: Loc[];
  /** Service areas this belongs to (family slugs). */
  areas: string[];
  /** Technologies used, ids from data/tech.ts. */
  tech?: string[];
  /** Left out when it is not known or not ours to say. */
  status?: 'done' | 'ongoing';
  confirmed: boolean;
}

export const experience: Experience[] = [
  {
    // Source: bok1c4.com/resume (software development, May 2025 to the present).
    id: 'fairphone',
    named: true,
    client: { en: 'Fairphone', sr: 'Fairphone' },
    logo: 'fairphone',
    logoCrop: '0 10.38 24 3.25',
    areas: ['software-engineering'],
    status: 'ongoing',
    confirmed: true,
  },
  {
    // Source: bok1c4.com/resume (contract work in software engineering, December 2026 to the present).
    // Added at the owner's request on 26 Dec 2026. The name is written as the company writes it.
    id: 'micro1',
    named: true,
    client: { en: 'micro1', sr: 'micro1' },
    areas: ['software-engineering'],
    status: 'ongoing',
    confirmed: true,
  },
  {
    // Stated by the owner on 25 Dec 2026: graphic design.
    id: 'coca-cola',
    named: true,
    client: { en: 'Coca-Cola', sr: 'Coca-Cola' },
    logo: 'cocacola',
    logoCrop: '0 8.24 24 7.53',
    areas: ['design-branding'],
    confirmed: true,
  },
  {
    // Source: madebykole.dev (project coordinator and IT team, November 2025 to the present).
    id: 'fonis',
    named: true,
    client: { en: 'FONIS', sr: 'FONIS' },
    areas: ['software-engineering'],
    status: 'ongoing',
    confirmed: true,
  },
  {
    // Source: pavlejosic.vercel.app/cv.
    id: 'egolubac',
    named: true,
    client: { en: 'egolubac.rs', sr: 'egolubac.rs' },
    areas: ['software-engineering'],
    confirmed: true,
  },
];
