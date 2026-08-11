export default function Sidebar({ title = 'Filters', children }) {
  return (
    <aside className="page">
      <h2 className="section-title">{title}</h2>
      {children}
    </aside>
  )
}
