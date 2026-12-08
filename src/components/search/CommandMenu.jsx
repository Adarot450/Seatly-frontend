import { useEffect, useRef, useState } from 'react'
import { Command } from 'cmdk'
import { createPortal } from 'react-dom'
import { useNavigate } from 'react-router'
import { getEvents } from '../../api/events.js'
import { categories, categoryPath } from '../../lib/categories.js'
import { buildEventsUrl } from '../../lib/eventsUrl.js'
import { formatEventDate, toDateParam } from '../../lib/format.js'
import Icon from '../ui/Icon.jsx'

const item =
  'flex cursor-pointer items-center gap-3 rounded-lg px-3 py-2.5 text-sm data-[selected=true]:bg-surface-container data-[selected=true]:text-vermilion'
const group =
  '[&_[cmdk-group-heading]]:px-3 [&_[cmdk-group-heading]]:py-2 [&_[cmdk-group-heading]]:text-[11px] [&_[cmdk-group-heading]]:font-bold [&_[cmdk-group-heading]]:tracking-widest [&_[cmdk-group-heading]]:text-muted [&_[cmdk-group-heading]]:uppercase'

// Mounted only while open, so the event list is fresh each time.
function Palette({ onClose }) {
  const dialog = useRef(null)
  const navigate = useNavigate()
  const [events, setEvents] = useState(null)

  useEffect(() => {
    if (!dialog.current.open) dialog.current.showModal()
    dialog.current.querySelector('input').focus()
    const controller = new AbortController()
    getEvents({ startDate: toDateParam(new Date()), pageSize: 50 }, { signal: controller.signal })
      .then(({ items }) => setEvents(items))
      .catch(() => {
        if (!controller.signal.aborted) setEvents([])
      })
    return () => controller.abort()
  }, [])

  const go = (to) => {
    onClose()
    navigate(to)
  }
  const venues = [...new Set((events ?? []).map((e) => e.location))]

  return (
    <dialog
      ref={dialog}
      aria-label="Quick search"
      onClose={onClose}
      onClick={(e) => e.target === e.currentTarget && onClose()}
      className="mx-auto mt-[12vh] w-[min(36rem,calc(100%-2rem))] overflow-hidden rounded-2xl border border-outline-variant bg-surface p-0 text-espresso shadow-2xl backdrop:bg-black/60 backdrop:backdrop-blur-sm motion-safe:animate-page-enter"
    >
      <Command label="Quick search">
        <div className="flex items-center gap-3 border-b border-outline-variant px-4">
          <Icon name="search" className="text-[20px] text-muted" />
          <Command.Input placeholder="Search events, venues, categories..." className="h-14 w-full bg-transparent text-base outline-none placeholder:text-muted" />
          <kbd className="rounded border border-outline-variant px-1.5 text-[11px] text-muted">Esc</kbd>
        </div>
        <Command.List className="max-h-[50vh] overflow-y-auto p-2">
          {events === null && <Command.Loading className="px-3 py-2 text-sm text-muted">Loading events...</Command.Loading>}
          <Command.Empty className="px-3 py-6 text-center text-sm text-muted">No matches.</Command.Empty>
          <Command.Group heading="Events" className={group}>
            {(events ?? []).map((e) => (
              <Command.Item key={e.eventId} value={`${e.title} ${e.eventId}`} keywords={[e.location, e.category]} onSelect={() => go(`/events/${e.eventId}`)} className={item}>
                <Icon name="confirmation_number" className="text-[18px]" />
                <span className="min-w-0 flex-1 truncate">{e.title}</span>
                <span className="text-xs text-muted">{formatEventDate(e.eventDate)}</span>
              </Command.Item>
            ))}
          </Command.Group>
          <Command.Group heading="Venues" className={group}>
            {venues.map((venue) => (
              <Command.Item key={venue} value={`venue ${venue}`} onSelect={() => go(buildEventsUrl({ search: venue }))} className={item}>
                <Icon name="location_on" className="text-[18px]" />
                {venue}
              </Command.Item>
            ))}
          </Command.Group>
          <Command.Group heading="Categories" className={group}>
            {categories.map(({ value, icon }) => (
              <Command.Item key={value} value={`category ${value}`} onSelect={() => go(categoryPath(value))} className={item}>
                <Icon name={icon} className="text-[18px]" />
                {value}
              </Command.Item>
            ))}
          </Command.Group>
        </Command.List>
      </Command>
    </dialog>
  )
}

// The header button plus the Ctrl/Cmd+K and "/" shortcuts.
function CommandMenu() {
  const [open, setOpen] = useState(false)

  useEffect(() => {
    const onKey = (e) => {
      const typing = e.target.closest?.('input, textarea, select, [contenteditable]')
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault()
        setOpen((current) => !current)
      } else if (e.key === '/' && !typing) {
        e.preventDefault()
        setOpen(true)
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [])

  return (
    <>
      <button
        type="button"
        aria-label="Quick search (Ctrl K)"
        onClick={() => setOpen(true)}
        className="inline-flex size-10 items-center justify-center gap-2 rounded-full border border-outline-variant text-muted transition-colors hover:border-vermilion hover:text-espresso focus-visible:ring-2 focus-visible:ring-vermilion/40 focus-visible:outline-none xl:w-52 xl:justify-start xl:px-3"
      >
        <Icon name="search" className="text-[20px]" />
        <span className="hidden flex-1 text-left text-sm whitespace-nowrap xl:inline">Search events…</span>
        <kbd className="hidden rounded border border-outline-variant px-1.5 text-[11px] whitespace-nowrap xl:inline">Ctrl K</kbd>
      </button>
      {open && createPortal(<Palette onClose={() => setOpen(false)} />, document.body)}
    </>
  )
}

export default CommandMenu
