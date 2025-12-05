export function formatSmartDate(dateString: string): string {
  const date = new Date(dateString)
  const now = new Date()
  
  const isToday = date.getDate() === now.getDate() &&
    date.getMonth() === now.getMonth() &&
    date.getFullYear() === now.getFullYear()

  if (isToday) {
    return date.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' })
  }
  
  return date.toLocaleDateString()
}

