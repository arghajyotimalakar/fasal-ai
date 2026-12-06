export const statuses = ['suspected', 'healthy', 'uncertain', 'unclear', 'not_crop'] as const;
export type Status = typeof statuses[number];
export type Language = 'hi' | 'en';
export const sections = ['finding', 'evidence', 'nextStep', 'prevention'] as const;
type Report = Record<typeof sections[number], string>;
export type Assessment = { status: Status } & Record<Language, Report>;

export function validAssessment(value: unknown): value is Assessment {
  if (!value || typeof value !== 'object') return false;
  const item = value as Partial<Assessment>;
  return statuses.includes(item.status as Status) && (['hi', 'en'] as const).every(lang => {
    const report = item[lang];
    return sections.every(key => {
      const line = report?.[key];
      if (typeof line !== 'string' || !line.trim() || line.length > 900) return false;
      return lang === 'hi' ? /[ऀ-ॿ]/.test(line) : /[a-z]/i.test(line);
    });
  });
}
