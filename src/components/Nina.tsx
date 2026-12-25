import Image from 'next/image'

/** Nina asks. She does not advise, and she is never the patient. */
export default function Nina({ children }: { children: React.ReactNode }) {
  return (
    <aside aria-label="A question from Nina" className="flex items-center gap-4 border-y border-border py-5 font-sans">
      <Image src="/nina/head.webp" alt="" width={64} height={64} className="w-16 h-16 shrink-0 rounded-full object-cover object-[50%_20%] bg-mint" />
      <p className="text-lg leading-snug"><span className="font-semibold">Nina asks:</span> {children}</p>
    </aside>
  )
}
