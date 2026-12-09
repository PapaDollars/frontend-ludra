/** Bloc de texte : paragraphe, ou liste à puces. `{{clé}}` est remplacé par la valeur de config/legal.ts. */
export type LegalBlock = string | { list: string[] };

export interface LegalSection {
  id: string;
  title: string;
  blocks: LegalBlock[];
}

export interface LegalDoc {
  title: string;
  intro: string[];
  sections: LegalSection[];
}

export type LegalDocKey = 'privacy' | 'terms' | 'notice';

export interface LegalTexts {
  docs: Record<LegalDocKey, LegalDoc>;
  ui: { updated: string; toc: string; missing: string; otherDocs: string; contact: string };
}
