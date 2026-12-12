import type { ReactNode } from 'react'

interface PageHeadingProps {
  title: string
  description?: string
  action?: ReactNode
}

export default function PageHeading({ title, description, action }: PageHeadingProps) {
  return (
    <div className="sticky top-16 z-20 -mx-5 mb-6 flex flex-col justify-between gap-3 bg-slate-50 px-5 py-3 sm:flex-row sm:items-end md:-mx-8 md:px-8">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-slate-900">{title}</h1>
        {description && <p className="mt-1 text-sm text-slate-500">{description}</p>}
      </div>
      {action}
    </div>
  )
}
