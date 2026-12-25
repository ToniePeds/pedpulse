/* The six teaching pages that ship with the site in public/tools.
   Listed here so they stay reachable when the database is not. */
export type BuiltinTool = { file: string; title: string; description: string; tag: string; icon: string; hasDoses: boolean; sameAs?: string }

export const BUILTIN_TOOLS: BuiltinTool[] = [
  { file: 'ventilator-waveforms-tutor', sameAs: 'ventilator-waveforms-pediatrics', title: 'Ventilator Waveforms', tag: 'Critical care', icon: '📈', hasDoses: false, description: 'Learn to read pressure, flow and volume curves, one pattern at a time.' },
  { file: 'pedvent-sim-quiz', sameAs: 'ped-vent-quiz', title: 'PedVent Sim', tag: 'Critical care', icon: '🫁', hasDoses: true, description: 'Spot the ventilator problem from its waveform before it finds you at 3 am.' },
  { file: 'kawasaki_explainer', sameAs: 'kawasaki', title: 'Kawasaki Disease', tag: 'Rheumatology', icon: '🫀', hasDoses: true, description: 'What happens in the vessels, when to suspect it and why timing matters.' },
  { file: 't1dm_natural_history', sameAs: 'type-1-diabetes', title: 'Type 1 Diabetes', tag: 'Endocrinology', icon: '🩸', hasDoses: true, description: 'The silent years before diagnosis, stage by stage.' },
  { file: 'sle_medications_pathogenesis', title: 'Lupus', tag: 'Rheumatology', icon: '🦋', hasDoses: true, description: 'How lupus works and where each medicine acts.' },
  { file: 'vasculitis_vessel_size', title: 'Vasculitis by Vessel Size', tag: 'Rheumatology', icon: '🔬', hasDoses: false, description: 'Sort the vasculitides by the vessels they attack.' },
]

export const toolPath = (t: BuiltinTool) => `/tools/${t.file}.html`
export const toolHref = (t: BuiltinTool) => `/tools/view?src=${toolPath(t)}`

const key = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, '')

/** Built-in pages that the database does not already list, by title or address. */
export function notListed(published: { slug: string; title: string }[]): BuiltinTool[] {
  const known = new Set(published.flatMap((t) => [key(t.slug), key(t.title)]))
  return BUILTIN_TOOLS.filter((t) => !published.some((p) => p.slug === t.sameAs) && !known.has(key(t.file)) && !known.has(key(t.title)))
}

export const findBuiltin = (src: string | null) => BUILTIN_TOOLS.find((t) => toolPath(t) === src)
