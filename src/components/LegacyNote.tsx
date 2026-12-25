/** Shown on everything that did not go through the evidence process. */
export default function LegacyNote({ what, forParents }: { what: string; forParents?: boolean }) {
  return (
    <p className="border-l-4 border-[var(--color-sun)] pl-4 py-1">
      {what} did not go through our evidence process, and no clinical review is recorded.{' '}
      {forParents ? 'If you are worried about a child, see a health worker.' : 'Follow your local guideline first.'}
    </p>
  )
}
