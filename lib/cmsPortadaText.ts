export type PortadaText = { title: string; highlight: string; description: string };
export const defaultPortadaText: PortadaText = {
  title: 'Transformamos vidas.',
  highlight: 'Construimos esperanza.',
  description: 'Transformamos el dolor en fuerza y la fuerza en oportunidades. Impulsamos a mujeres, niños, adultos mayores, familias y comunidades para que encuentren nuevas posibilidades.',
};
export const textLimits = {title: 80, highlight: 80, description: 420} as const;
export function validatePortadaText(input: unknown): PortadaText | null {
  if (!input || typeof input !== 'object') return null;
  const v = input as Record<string, unknown>;
  const result = {} as PortadaText;
  for (const k of ['title','highlight','description'] as const) {
    const s = v[k];
    if (typeof s !== 'string' || !s.trim() || s.trim().length > textLimits[k]) return null;
    result[k] = s.trim();
  }
  return result;
}
