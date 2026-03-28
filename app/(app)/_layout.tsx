import { StyleSheet, View, Platform } from 'react-native'
import { Tabs, useRouter } from 'expo-router'
import { Home, Calendar, BarChart2, Settings, ShoppingBag } from 'lucide-react-native'
import { colors } from '../../constants/theme'
import { useIsDesktopWeb } from '../../hooks/useIsDesktopWeb'
import { DesktopSidebar } from '../../components/layout/DesktopSidebar'

export default function AppLayout() {
  const router = useRouter()
  const isDesktopWeb = useIsDesktopWeb()

  // ─── Desktop web : sidebar latérale + contenu ────────────────────────────
  if (isDesktopWeb) {
    return (
      <View style={styles.desktopContainer}>
        <DesktopSidebar />
        <View style={styles.desktopContent}>
          {/*
            On garde Tabs avec tabBar masqué pour que la navigation Expo Router
            (stack de screens, back, etc.) continue de fonctionner normalement.
          */}
          <Tabs
            screenOptions={{ headerShown: false }}
            tabBar={() => null}
          >
            <Tabs.Screen name="dashboard" />
            <Tabs.Screen name="reservations" />
            <Tabs.Screen name="stats" />
            <Tabs.Screen name="settings" />
            <Tabs.Screen name="coming-soon" />
            <Tabs.Screen name="support" options={{ href: null }} />
            <Tabs.Screen name="paywall" options={{ href: null }} />
          </Tabs>
        </View>
      </View>
    )
  }

  // ─── Mobile (natif ou navigateur mobile) : tabs en bas ──────────────────
  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: colors.primary,
        tabBarInactiveTintColor: colors.textMuted,
        tabBarStyle: {
          backgroundColor: colors.surface,
          borderTopColor: colors.border,
          borderTopWidth: 1,
          paddingBottom: Platform.OS === 'web' ? 8 : 12,
          paddingTop: 8,
          height: Platform.OS === 'web' ? 64 : 70,
        },
        tabBarLabelStyle: {
          fontSize: 10,
          fontWeight: '600',
          letterSpacing: 0.2,
        },
      }}
    >
      {/* 1 — Réservations */}
      <Tabs.Screen
        name="reservations"
        options={{
          title: 'Réservations',
          tabBarIcon: ({ color, size }) => (
            <Calendar size={size} color={color} />
          ),
        }}
      />

      {/* 2 — Stats */}
      <Tabs.Screen
        name="stats"
        options={{
          title: 'Stats',
          tabBarIcon: ({ color, size }) => (
            <BarChart2 size={size} color={color} />
          ),
        }}
      />

      {/* 3 — Dashboard (centre, bouton rond) */}
      <Tabs.Screen
        name="dashboard"
        options={{
          title: 'Dashboard',
          tabBarLabel: () => null,
          tabBarIcon: ({ focused }) => (
            <View style={[
              styles.centerTabIcon,
              focused && styles.centerTabIconActive,
            ]}>
              <Home
                size={focused ? 22 : 20}
                color={focused ? colors.white : colors.textSecondary}
              />
            </View>
          ),
        }}
      />

      {/* 4 — Paramètres */}
      <Tabs.Screen
        name="settings"
        options={{
          title: 'Paramètres',
          tabBarIcon: ({ color, size }) => (
            <Settings size={size} color={color} />
          ),
        }}
      />

      {/* 5 — Coming soon (non-focusable) */}
      <Tabs.Screen
        name="coming-soon"
        options={{
          title: 'Bientôt',
          tabBarIcon: () => (
            <ShoppingBag size={22} color={colors.textMuted} />
          ),
          tabBarLabelStyle: {
            fontSize: 10,
            fontWeight: '600',
            letterSpacing: 0.2,
            color: colors.textMuted,
          },
          listeners: {
            tabPress: (e) => {
              e.preventDefault()
              router.push('/(app)/coming-soon')
            },
          },
        }}
      />

      {/* Support : accessible programmatiquement, tab masqué */}
      <Tabs.Screen
        name="support"
        options={{ href: null }}
      />

      {/* Paywall : masqué */}
      <Tabs.Screen
        name="paywall"
        options={{ href: null }}
      />
    </Tabs>
  )
}

const styles = StyleSheet.create({
  // Desktop web
  desktopContainer: {
    flex: 1,
    flexDirection: 'row',
    backgroundColor: colors.background,
  },
  desktopContent: {
    flex: 1,
    overflow: 'hidden' as never,
  },

  // Mobile — bouton central
  centerTabIcon: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: colors.surfaceElevated,
    alignItems: 'center',
    justifyContent: 'center',
  },
  centerTabIconActive: {
    backgroundColor: colors.primary,
    shadowColor: colors.primary,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.4,
    shadowRadius: 12,
    elevation: 8,
  },
})
