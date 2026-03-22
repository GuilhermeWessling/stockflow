export function formatDateTime(value?: string | { seconds?: number } | null) {
  if (!value) return '—'
  const date =
    typeof value === 'string'
      ? new Date(value)
      : value.seconds
        ? new Date(value.seconds * 1000)
        : null
  if (!date || Number.isNaN(date.getTime())) return '—'
  return new Intl.DateTimeFormat('pt-BR', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  }).format(date)
}
