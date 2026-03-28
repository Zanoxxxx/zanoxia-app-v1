import { Platform, useWindowDimensions } from 'react-native'

/**
 * Retourne true uniquement sur navigateur desktop (web + largeur ≥ 1024px).
 * Sur mobile web ou natif → false.
 */
export function useIsDesktopWeb(): boolean {
  const { width } = useWindowDimensions()
  return Platform.OS === 'web' && width >= 1024
}
