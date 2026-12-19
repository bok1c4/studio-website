/**
 * Work we can point to, shown on the profile of each consultant who did it
 * (people.ts `work`). It supports the rest of the site; it is not the main story.
 *
 * - `named: true`  shows the client's name (and logo, if `logo` is set).
 *   Only with the client's agreement.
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
  /** Our role and what we did. */
  what: Loc;
  /** The concrete pieces of work, one line each. */
  highlights?: Loc[];
  /** Service areas this belongs to (family slugs). */
  areas: string[];
  /** Technologies used, ids from data/tech.ts. */
  tech?: string[];
  status: 'done' | 'ongoing';
  confirmed: boolean;
}

export const experience: Experience[] = [];
