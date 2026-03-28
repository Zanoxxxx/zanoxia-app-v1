/**
 * Configuration Jest pour zanoxia-app (React Native + Expo Router v6)
 *
 * Pour lancer les tests, installer d'abord les dépendances :
 *   npm install --save-dev jest @types/jest jest-expo \
 *     @testing-library/react-native @testing-library/jest-native \
 *     react-test-renderer
 */

/** @type {import('jest').Config} */
const config = {
  preset: 'jest-expo',
  testEnvironment: 'node',

  // Résolution des extensions par ordre de priorité
  moduleFileExtensions: ['ts', 'tsx', 'js', 'jsx', 'json'],

  // Transformer les fichiers TS/TSX et les modules Expo
  transform: {
    '^.+\\.(js|jsx|ts|tsx)$': ['babel-jest', { presets: ['babel-preset-expo'] }],
  },

  // Ne pas transformer les modules node_modules sauf ceux qui le nécessitent
  transformIgnorePatterns: [
    'node_modules/(?!((jest-)?react-native|@react-native(-community)?)|expo(nent)?|@expo(nent)?/.*|@expo-google-fonts/.*|react-navigation|@react-navigation/.*|@unimodules/.*|unimodules|sentry-expo|native-base|react-native-svg|lucide-react-native)',
  ],

  // Setup après initialisation de l'environnement de test
  setupFilesAfterFramework: [],
  setupFilesAfterFramework: [],

  // Mocks automatiques pour les modules natifs
  moduleNameMapper: {
    // Assets (images, fonts, etc.)
    '\\.(jpg|jpeg|png|gif|eot|otf|webp|svg|ttf|woff|woff2|mp4|webm|wav|mp3|m4a|aac|oga)$':
      '<rootDir>/__mocks__/fileMock.js',
    // Alias de chemins si nécessaire
    '^@/(.*)$': '<rootDir>/$1',
  },

  // Patterns de fichiers de test
  testMatch: [
    '**/__tests__/**/*.(test|spec).(ts|tsx|js|jsx)',
    '**/?(*.)+(spec|test).(ts|tsx|js|jsx)',
  ],

  // Dossiers à ignorer
  testPathIgnorePatterns: ['/node_modules/', '/android/', '/ios/'],

  // Collecte de couverture
  collectCoverageFrom: [
    'app/**/*.{ts,tsx}',
    'components/**/*.{ts,tsx}',
    'hooks/**/*.{ts,tsx}',
    'stores/**/*.{ts,tsx}',
    'lib/**/*.{ts,tsx}',
    '!**/*.d.ts',
    '!**/node_modules/**',
  ],
}

module.exports = config
