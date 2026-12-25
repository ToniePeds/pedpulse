import { notListed, toolHref } from './builtinTools.ts'

/* What each published tool contains, read from the tool itself on 25 December 2026.
   Titles and descriptions come from the database first. The description here is
   only used while the database has none. Counts are the ones each tool states, and are
   shown only beside that tool, never added up into a claim. */
export type Kind = 'practice' | 'guide'
type Note = { kind: Kind; format?: string; items?: number; description?: string }

export const NOTES: Record<string, Note> = {
  'infectious-and-malnutrition-prep': { kind: 'practice', items: 60, format: '50 MCQs, 6 essays, 4 OSCE stations' },
  'developmental-pediatrics-in-a-nutshell': { kind: 'practice', items: 52, format: '52 single-best-answer cases', description: 'Milestones, red flags, guidance and neurodevelopmental disorders, birth to five years.' },
  'exam-prep-neonatal': { kind: 'practice', items: 48, format: '40 MCQs, 5 essays, 3 OSCE stations', description: 'Neonatology core content, MCQs, essays and OSCE practice.' },
  'pediatric-osce-practice': { kind: 'practice', items: 30, format: '30 OSCE stations, 90 seconds each' },
  'pediatrics-hiv-quiz': { kind: 'practice', items: 25, format: '25 cases', description: 'Exam cases on HIV in children, linking pathophysiology to presentation.' },
  'paediatric-nephrology-case-book': { kind: 'practice', items: 14, format: '14 long cases' },
  'endocrinology-quick-review': { kind: 'practice', items: 13, format: '13 essay cases' },
  'ped-vent-quiz': { kind: 'practice', items: 12, format: '12 ventilator cases' },
  'cardiology-quick-recap': { kind: 'practice', items: 11, format: '11 marked cases', description: 'Write your answer, reveal the marking scheme, then score yourself.' },
  'hematology-quick-recap': { kind: 'practice', items: 11, format: '11 marked cases', description: 'Haematology and oncology. Write your answer, reveal the marking scheme, then score yourself.' },
  'congenital-infections': { kind: 'practice', items: 10, format: '10 essay stations', description: 'TORCH infections, HIV, TB, hepatitis B, Zika and parvovirus, with model answers.' },
  'pediatrics-pulmonology-recap': { kind: 'practice', format: 'Examiner cases and a mock exam' },
  'pediatrics-seizures': { kind: 'guide', format: 'Seven sections and a quiz' },
  'cns-localization': { kind: 'guide', format: 'Twelve levels, a case at each', description: 'Where is the lesion? The neuraxis from cortex to muscle fibre.' },
  'well-baby-check': { kind: 'guide', format: 'Visit by visit' },
  'metabolic-hypotonia': { kind: 'guide', format: 'Algorithm and lab patterns' },
  'type-1-diabetes': { kind: 'guide', format: 'Eight steps' },
}

export type Row = { slug: string; title: string; description: string | null; tag: string | null; icon: string | null }
export type Entry = { slug: string; href: string; title: string; description: string; topic: string; icon: string; kind: Kind; format: string | null; items: number }

const sentence = (s: string) => s.charAt(0).toUpperCase() + s.slice(1)

export function library(rows: Row[]): Entry[] {
  const own = rows.map((r): Entry => {
    const n = NOTES[r.slug]
    return { slug: r.slug, href: `/tools/${r.slug}`, title: sentence(r.title.trim()), description: r.description?.trim() || n?.description || '', topic: sentence(r.tag ?? 'General'), icon: r.icon ?? '📘', kind: n?.kind ?? 'guide', format: n?.format ?? null, items: n?.items ?? 0 }
  })
  const builtin = notListed(rows).map((t): Entry => ({ slug: t.file, href: toolHref(t), title: t.title, description: t.description, topic: t.tag, icon: t.icon, kind: 'guide', format: null, items: 0 }))
  return [...own.sort((a, b) => b.items - a.items), ...builtin]
}

export const plural = (n: number, one: string, many = `${one}s`) => `${n} ${n === 1 ? one : many}`

export const matches = (e: Entry, q: string) => q.toLowerCase().split(/\s+/).filter(Boolean).every((w) => `${e.title} ${e.description} ${e.topic} ${e.format ?? ''}`.toLowerCase().includes(w))
