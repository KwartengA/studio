const formatter = new Intl.DateTimeFormat('en-US', {
  dateStyle: 'medium',
  timeZone: 'UTC',
})

export function formatDate(date: Date): string {
  return formatter.format(date)
}
