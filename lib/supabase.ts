import { Platform } from 'react-native'
// Polyfill URL uniquement sur native (Hermes/JSC n'ont pas l'API URL native)
if (Platform.OS !== 'web') {
  require('react-native-url-polyfill/auto')
}
import { createClient } from '@supabase/supabase-js'
import AsyncStorage from '@react-native-async-storage/async-storage'
import { SUPABASE_URL, SUPABASE_ANON_KEY } from '../constants/config'

export const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY, {
  auth: {
    storage: AsyncStorage,
    autoRefreshToken: true,
    persistSession: true,
    detectSessionInUrl: false,
  },
})
