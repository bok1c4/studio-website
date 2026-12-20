/**
 * Who reads a request, by area: the developer, designer, video editor or
 * photographer, or "the specialist" when the area is not known yet. Serbian
 * needs three forms (nominative, dative, accusative), so the wording in
 * src/i18n/ui.ts (assistant.roles) is one string: "area=nom/dat/acc;...".
 */
export interface Role {
  who: string;
  whoD: string;
  whoA: string;
}

export function roleFor(roles: string, area: string | undefined): Role {
  const table = Object.fromEntries(
    roles.split(';').map((entry) => {
      const [slug, forms = ''] = entry.split('=');
      const [who, whoD = who, whoA = who] = forms.split('/');
      return [slug.trim(), { who, whoD, whoA }];
    }),
  ) as Record<string, Role>;
  return (area && table[area]) || table.any;
}

/** Puts the role into {who}, {whoD} and {whoA}, leaving other placeholders alone. */
export function withRole(text: string, role: Role) {
  return text.replace(/\{(who|whoD|whoA)\}/g, (_, k: keyof Role) => role[k]);
}
