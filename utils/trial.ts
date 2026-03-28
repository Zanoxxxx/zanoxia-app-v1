// Calcule le nombre de jours restants dans le trial (0 si expiré ou pas de trial)
export function daysLeftInTrial(trialEndsAt: string | null | undefined): number {
  if (!trialEndsAt) return 0
  return Math.max(0, Math.ceil(
    (new Date(trialEndsAt).getTime() - Date.now()) / 86_400_000,
  ))
}

// Retourne true si le trial est expiré (date passée et non null)
export function isTrialExpired(
  status: string | null | undefined,
  trialEndsAt: string | null | undefined,
): boolean {
  if (status !== 'trial') return false
  if (!trialEndsAt) return false
  return new Date(trialEndsAt) < new Date()
}
