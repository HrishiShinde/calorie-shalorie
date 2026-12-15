export function resolveGoalRate(value: string): number | null {
  const normalized = value.trim()
  if (!normalized) return 0.5
  if (!/^(?:\d+(?:\.\d{1,2})?|\.\d{1,2})$/.test(normalized)) return null
  const rate = Number(normalized)
  return Number.isFinite(rate) && rate > 0 && rate <= 0.5 ? rate : null
}
