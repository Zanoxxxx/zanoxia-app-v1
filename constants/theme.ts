import { Platform } from 'react-native'

export const colors = {
  // Backgrounds — hiérarchie d'élévation
  background: '#08080F',
  backgroundElevated: '#0D0D18',
  surface: '#121220',
  surfaceElevated: '#1A1A2E',
  surfaceHigh: '#22223A',

  // Bordures
  border: '#232340',
  borderStrong: '#353560',

  // Accent principal — ambre chaud, premium (restaurant IA)
  primary: '#E8914D',
  primaryDark: '#C97030',
  primaryLight: 'rgba(232, 145, 77, 0.14)',

  // Sémantique
  success: '#34D399',
  successLight: 'rgba(52, 211, 153, 0.14)',
  successBorder: 'rgba(52, 211, 153, 0.25)',
  warning: '#FBBF24',
  warningLight: 'rgba(251, 191, 36, 0.14)',
  warningBorder: 'rgba(251, 191, 36, 0.25)',
  error: '#F87171',
  errorLight: 'rgba(248, 113, 113, 0.14)',
  errorBorder: 'rgba(248, 113, 113, 0.25)',
  info: '#60A5FA',
  infoLight: 'rgba(96, 165, 250, 0.14)',
  infoBorder: 'rgba(96, 165, 250, 0.25)',
  // Violet — pour les statistiques et badges secondaires
  purple: '#A78BFA',
  purpleLight: 'rgba(167, 139, 250, 0.14)',
  // Locked states — features verrouillées (plan requis ou coming soon)
  lockedBorder: 'rgba(104, 104, 160, 0.20)',
  comingSoonBg: 'rgba(167, 139, 250, 0.14)',
  comingSoonBorder: 'rgba(167, 139, 250, 0.30)',
  // Couleur neutre pour Switch iOS en état inactif
  switchThumbInactive: '#8A8AA0',

  // Texte
  textPrimary: '#EEEEF5',
  textSecondary: '#6868A0',
  textMuted: '#404060',

  // Overlay / modal
  overlay: 'rgba(0, 0, 0, 0.75)',
  white: '#FFFFFF',
}

export const spacing = {
  xs: 4,
  sm: 8,
  md: 16,
  lg: 24,
  xl: 32,
  xxl: 48,
}

export const radius = {
  sm: 8,
  md: 12,
  lg: 16,
  xl: 24,
  full: 9999,
}

/**
 * Style additionnel pour les contentContainerStyle des screens app sur desktop web.
 * alignItems: 'center' + maxWidth: 900 : le contenu est centré et ne s'étire pas trop.
 * Les enfants gardent width: '100%' pour remplir le conteneur centré.
 */
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export const webContentStyle: any = Platform.OS === 'web'
  ? { alignItems: 'center' }
  : {}

// Appliquer sur les View enfants des ScrollView pour limiter la largeur
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export const webInnerStyle: any = Platform.OS === 'web'
  ? { width: '100%', maxWidth: 900 }
  : {}

export const shadows = {
  sm: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.35,
    shadowRadius: 4,
    elevation: 2,
  },
  md: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.45,
    shadowRadius: 8,
    elevation: 4,
  },
  lg: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.55,
    shadowRadius: 16,
    elevation: 8,
  },
}
