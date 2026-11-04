// formatPrice(1200) → "$1,200"
export function formatPrice(amount) {
  return `$${amount.toLocaleString('en-US')}`
}
