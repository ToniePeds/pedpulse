/* Looks sources up in PubMed, so a citation comes from the record and not from memory.
     node scripts/evidence.mjs search "kangaroo mother care AND mortality" [how many]
     node scripts/evidence.mjs fetch 34038632 43039027
     node scripts/evidence.mjs verify content/drafts/<slug>/sources.json
   Uses the free NCBI service. It sends only the search words or PubMed numbers. Never search
   with anything about a patient. */
import fs from 'node:fs'

const API = 'https://eutils.ncbi.nlm.nih.gov/entrez/eutils'
const pause = (ms) => new Promise((r) => setTimeout(r, ms))
async function get(path) {
  for (let i = 0; ; i++) {
    const res = await fetch(`${API}/${path}`)
    if (res.ok) return res
    if (i === 3) throw new Error(`PubMed answered ${res.status}`)
    await pause(1500 * (i + 1))
  }
}
const decode = (s) => s.replace(/<[^>]+>/g, '').replace(/&#x([0-9a-f]+);/gi, (_, h) => String.fromCodePoint(parseInt(h, 16))).replace(/&#(\d+);/g, (_, d) => String.fromCodePoint(+d)).replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&apos;/g, "'").replace(/&amp;/g, '&').trim()
const first = (x, re) => decode(x.match(re)?.[1] ?? '')

export async function fetchRecords(pmids) {
  if (!pmids.length) return []
  const xml = await (await get(`efetch.fcgi?db=pubmed&retmode=xml&id=${pmids.join(',')}`)).text()
  return xml.split(/<PubmedArticle>/).slice(1).map((a) => {
    // The reference list repeats other papers' numbers, so leave it out before reading this paper's own.
    const own = a.replace(/<ReferenceList>[\s\S]*?<\/ReferenceList>/g, '')
    const types = [...own.matchAll(/<PublicationType[^>]*>([^<]+)</g)].map((m) => decode(m[1]))
    const notices = [...own.matchAll(/<CommentsCorrections RefType="([^"]+)"/g)].map((m) => m[1])
    return {
      pmid: first(own, /<PMID[^>]*>(\d+)</),
      title: first(own, /<ArticleTitle[^>]*>([\s\S]*?)<\/ArticleTitle>/),
      journal: first(own, /<ISOAbbreviation>([\s\S]*?)</),
      year: first(own, /<PubDate>[\s\S]*?(\d{4})/),
      firstAuthor: first(own, /<LastName>([\s\S]*?)</) || first(own, /<CollectiveName[^>]*>([\s\S]*?)</),
      doi: first(own, /<ArticleId IdType="doi">([\s\S]*?)</),
      pmc: first(own, /<ArticleId IdType="pmc">([\s\S]*?)</),
      types,
      retracted: types.includes('Retracted Publication') || notices.includes('RetractionIn'),
      concern: notices.includes('ExpressionOfConcernIn'),
      corrected: notices.includes('ErratumIn'),
      updated: notices.includes('UpdateIn'),
      abstract: [...own.matchAll(/<AbstractText([^>]*)>([\s\S]*?)<\/AbstractText>/g)].map((m) => `${m[1].match(/Label="([^"]+)"/)?.[1] ?? ''} ${decode(m[2])}`.trim()).join('\n'),
    }
  })
}

const plain = (s) => s.toLowerCase().replace(/[^a-z0-9]+/g, '')
/** Problems with one listed source, compared with its PubMed record. */
export function compare(source, record) {
  if (!record) return [`${source.id}: PubMed has no record ${source.pmid}`]
  const p = []
  if (plain(source.title) !== plain(record.title)) p.push(`${source.id}: title differs from PubMed: "${record.title}"`)
  if (source.doi && record.doi && source.doi.toLowerCase() !== record.doi.toLowerCase()) p.push(`${source.id}: DOI should be ${record.doi}`)
  if (String(source.year) !== record.year) p.push(`${source.id}: year should be ${record.year}`)
  if (record.retracted) p.push(`${source.id}: RETRACTED`)
  if (record.concern) p.push(`${source.id}: the journal has published an expression of concern`)
  if (record.updated && !source.updateNote) p.push(`${source.id}: a newer version exists. Read it, or explain in updateNote why this one is used`)
  return p
}

if (process.argv[1]?.endsWith('evidence.mjs')) {
  const [cmd, ...args] = process.argv.slice(2)
  if (cmd === 'search') {
    const j = await (await get(`esearch.fcgi?db=pubmed&retmode=json&sort=relevance&retmax=${Number(args[1]) || 15}&term=${encodeURIComponent(args[0])}`)).json()
    console.log(`${j.esearchresult.count} found on ${new Date().toISOString().slice(0, 10)}. PubMed read it as: ${j.esearchresult.querytranslation}`)
    await pause(400)
    for (const r of await fetchRecords(j.esearchresult.idlist)) console.log(`${r.pmid} | ${r.year} | ${r.firstAuthor} | ${r.journal} | ${r.title} | ${r.types.join(', ')}${r.retracted ? ' | RETRACTED' : ''}`)
  } else if (cmd === 'fetch') {
    for (const r of await fetchRecords(args)) console.log(JSON.stringify(r, null, 1))
  } else if (cmd === 'verify') {
    const sources = JSON.parse(fs.readFileSync(args[0], 'utf8')).sources
    const withId = sources.filter((s) => s.pmid)
    const records = new Map((await fetchRecords(withId.map((s) => s.pmid))).map((r) => [r.pmid, r]))
    const problems = withId.flatMap((s) => compare(s, records.get(String(s.pmid))))
    problems.forEach((p) => console.log('PROBLEM', p))
    console.log(`${withId.length} sources compared with PubMed, ${problems.length} problems. ${sources.length - withId.length} without a PubMed number need checking by hand.`)
    process.exit(problems.length ? 1 : 0)
  } else {
    console.log('Use: search "words" [how many] | fetch <pmid…> | verify <sources.json>')
    process.exit(1)
  }
}
