import Reveal from '../motion/Reveal.jsx'

// Shared frame for the text pages: a headline band, then the content column.
function InfoPage({ eyebrow, title, lead, children }) {
  return (
    <>
      <header className="border-b border-outline-variant bg-surface-container-low">
        <Reveal className="mx-auto max-w-4xl px-4 py-14 sm:px-6 lg:py-20">
          <p className="flex items-center gap-3 text-xs font-bold tracking-[0.2em] text-vermilion uppercase">
            <span aria-hidden="true" className="h-0.5 w-8 bg-vermilion" />
            {eyebrow}
          </p>
          <h1 className="mt-4 text-4xl leading-none font-extrabold tracking-[-0.02em] lg:text-6xl">{title}</h1>
          <p className="mt-4 max-w-2xl text-lg text-muted">{lead}</p>
        </Reveal>
      </header>
      <div className="mx-auto flex max-w-4xl flex-col gap-12 px-4 py-12 sm:px-6 lg:py-16">{children}</div>
    </>
  )
}

export function InfoSection({ title, children }) {
  return (
    <Reveal as="section" className="flex flex-col gap-3">
      <h2 className="text-2xl font-bold">{title}</h2>
      {children}
    </Reveal>
  )
}

export default InfoPage
