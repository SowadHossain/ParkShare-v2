// Bordered list used by every admin screen. Each row lays out its own content and actions.
export default function List({ children }) {
  return <ul className="bg-white border border-ink/20 rounded-panel overflow-hidden">{children}</ul>
}

export function Row({ children, actions }) {
  return (
    <li className="p-4 flex flex-wrap items-center justify-between gap-x-4 gap-y-2 border-t border-ink/10 first:border-t-0">
      <div className="min-w-0 flex-1 basis-56">{children}</div>
      <div className="flex items-center gap-1">{actions}</div>
    </li>
  )
}

const QUIET = 'min-h-[44px] px-3 inline-flex items-center text-sm font-semibold rounded-control'
export const viewLink = `${QUIET} underline underline-offset-4 hover:bg-paper2`
export const deleteButton = `${QUIET} text-danger hover:bg-danger/10`
