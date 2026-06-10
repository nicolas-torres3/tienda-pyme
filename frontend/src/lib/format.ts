const clpFormatter = new Intl.NumberFormat('es-CL', {
  style: 'currency',
  currency: 'CLP',
  maximumFractionDigits: 0,
})

/** Formatea un monto en pesos chilenos: 24990 -> "$24.990". */
export function formatCLP(value: string | number): string {
  const amount = typeof value === 'string' ? Number(value) : value
  return clpFormatter.format(amount)
}
