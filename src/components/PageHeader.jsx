export default function PageHeader({ title, subtitle, children }) {
  return (
    <div className="mb-5 flex flex-wrap items-end justify-between gap-4 border-b border-white/[0.04] pb-3">
      <div>
        <h1 className="font-mono text-xl font-bold tracking-wider text-white uppercase">{title}</h1>
        {subtitle && <p className="mt-1 font-mono text-xs tracking-wide text-white/45">{subtitle}</p>}
      </div>
      {children && <div className="flex items-center gap-2">{children}</div>}
    </div>
  )
}
