import fs from 'node:fs'
import path from 'node:path'

export type Status = 'planned' | 'drafting' | 'in review' | 'published'
export type Topic = { specialty: string; question: string; constraint: string; status: Status }
export const roadmap = (): Topic[] => JSON.parse(fs.readFileSync(path.join(process.cwd(), 'content', 'roadmap.json'), 'utf8')).topics
