export default function Alert({ type = 'error', message, errors }) {
  if (!message && (!errors || errors.length === 0)) return null

  return (
    <div className={`alert alert-${type}`} role="alert">
      {message && <div>{message}</div>}
      {errors?.length > 0 && (
        <ul>
          {errors.map((err) => (
            <li key={err}>{err}</li>
          ))}
        </ul>
      )}
    </div>
  )
}
