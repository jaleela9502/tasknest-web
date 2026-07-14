export default function Badge({ value, prefix = '' }) {
  if (!value) return null
  const className = `badge badge-${value}`
  const label = String(value).replace(/_/g, ' ')
  return <span className={className}>{prefix}{label}</span>
}
