export interface ApprovedSource {
  repository: string;
  name: string;
  paths: string[];
  about: { en: string; sr: string };
  words: string;
}
export const approvedSources: ApprovedSource[];
