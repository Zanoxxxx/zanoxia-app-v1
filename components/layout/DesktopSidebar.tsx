import React from 'react'
import {
  View,
  Text,
  Pressable,
  StyleSheet,
  ScrollView,
} from 'react-native'
import { usePathname, useRouter } from 'expo-router'
import {
  Home,
  Calendar,
  BarChart2,
  Settings,
  ShoppingBag,
  MessageCircle,
  LogOut,
  Zap,
} from 'lucide-react-native'
import { colors, radius, spacing } from '../../constants/theme'
import { useAuthStore } from '../../stores/authStore'
import { useRestaurant } from '../../hooks/useRestaurant'

interface NavItem {
  label: string
  icon: (color: string) => React.ReactNode
  route: string
  locked?: boolean
}

function NavLink({ item }: { item: NavItem }) {
  const pathname = usePathname()
  const router = useRouter()

  // Expo Router ne retourne pas le groupe (app) dans usePathname → on le retire pour comparer
  const routePath = item.route.replace('/(app)', '')
  const isActive =
    pathname === routePath ||
    pathname.startsWith(routePath + '/')

  const iconColor = item.locked
    ? colors.textMuted
    : isActive
      ? colors.primary
      : colors.textSecondary

  return (
    <Pressable
      onPress={() => {
        if (!item.locked) router.push(item.route as never)
      }}
      style={({ pressed, hovered }: { pressed: boolean; hovered?: boolean }) => [
        styles.navItem,
        isActive && styles.navItemActive,
        hovered && !isActive && styles.navItemHover,
        pressed && styles.navItemPressed,
        item.locked && styles.navItemLocked,
      ]}
    >
      <View style={styles.navIcon}>
        {item.icon(iconColor)}
      </View>
      <Text style={[styles.navLabel, isActive && styles.navLabelActive, item.locked && styles.navLabelLocked]}>
        {item.label}
      </Text>
      {item.locked && (
        <View style={styles.soonBadge}>
          <Text style={styles.soonBadgeText}>Bientôt</Text>
        </View>
      )}
    </Pressable>
  )
}

export function DesktopSidebar() {
  const { signOut } = useAuthStore()
  const router = useRouter()
  const { data } = useRestaurant()
  const restaurantName = data?.restaurant?.name ?? '—'

  const navItems: NavItem[] = [
    {
      label: 'Dashboard',
      icon: (c) => <Home size={18} color={c} />,
      route: '/(app)/dashboard',
    },
    {
      label: 'Réservations',
      icon: (c) => <Calendar size={18} color={c} />,
      route: '/(app)/reservations',
    },
    {
      label: 'Statistiques',
      icon: (c) => <BarChart2 size={18} color={c} />,
      route: '/(app)/stats',
    },
    {
      label: 'Support',
      icon: (c) => <MessageCircle size={18} color={c} />,
      route: '/(app)/support',
    },
    {
      label: 'Paramètres',
      icon: (c) => <Settings size={18} color={c} />,
      route: '/(app)/settings',
    },
    {
      label: 'Commandes',
      icon: (c) => <ShoppingBag size={18} color={c} />,
      route: '/(app)/coming-soon',
      locked: true,
    },
  ]

  const handleLogout = async () => {
    await signOut()
    router.replace('/(auth)/login' as never)
  }

  return (
    <View style={styles.sidebar}>
      {/* Logo */}
      <View style={styles.brand}>
        <View style={styles.brandIcon}>
          <Zap size={16} color={colors.primary} />
        </View>
        <Text style={styles.brandName}>ZanoxIA</Text>
      </View>

      {/* Séparateur */}
      <View style={styles.divider} />

      {/* Navigation */}
      <ScrollView style={styles.navScroll} showsVerticalScrollIndicator={false}>
        <View style={styles.navSection}>
          {navItems.map((item) => (
            <NavLink key={item.route} item={item} />
          ))}
        </View>
      </ScrollView>

      {/* Bas de sidebar : restaurant + déconnexion */}
      <View style={styles.footer}>
        <View style={styles.divider} />
        <View style={styles.restaurantInfo}>
          <View style={styles.restaurantDot} />
          <Text style={styles.restaurantName} numberOfLines={1}>
            {restaurantName}
          </Text>
        </View>
        <Pressable
          onPress={handleLogout}
          style={({ pressed, hovered }: { pressed: boolean; hovered?: boolean }) => [
            styles.logoutBtn,
            hovered && styles.logoutBtnHover,
            pressed && styles.logoutBtnPressed,
          ]}
        >
          <LogOut size={16} color={colors.error} />
          <Text style={styles.logoutLabel}>Déconnexion</Text>
        </Pressable>
      </View>
    </View>
  )
}

const SIDEBAR_WIDTH = 240

const styles = StyleSheet.create({
  sidebar: {
    width: SIDEBAR_WIDTH,
    height: '100%' as unknown as number,
    backgroundColor: colors.surface,
    borderRightWidth: 1,
    borderRightColor: colors.border,
    flexDirection: 'column',
  },

  // Brand
  brand: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.lg,
  },
  brandIcon: {
    width: 32,
    height: 32,
    borderRadius: radius.sm,
    backgroundColor: colors.primaryLight,
    alignItems: 'center',
    justifyContent: 'center',
  },
  brandName: {
    fontSize: 17,
    fontWeight: '700',
    color: colors.textPrimary,
    letterSpacing: -0.3,
  },

  divider: {
    height: 1,
    backgroundColor: colors.border,
    marginHorizontal: spacing.md,
  },

  // Navigation
  navScroll: {
    flex: 1,
  },
  navSection: {
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.sm,
    gap: 2,
  },
  navItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderRadius: radius.md,
    cursor: 'pointer' as never,
  },
  navItemActive: {
    backgroundColor: colors.primaryLight,
  },
  navItemHover: {
    backgroundColor: colors.surfaceElevated,
  },
  navItemPressed: {
    opacity: 0.7,
  },
  navItemLocked: {
    opacity: 0.5,
    cursor: 'default' as never,
  },
  navIcon: {
    width: 20,
    height: 20,
    alignItems: 'center',
    justifyContent: 'center',
  },
  navLabel: {
    flex: 1,
    fontSize: 14,
    fontWeight: '500',
    color: colors.textSecondary,
  },
  navLabelActive: {
    color: colors.primary,
    fontWeight: '600',
  },
  navLabelLocked: {
    color: colors.textMuted,
  },
  soonBadge: {
    backgroundColor: colors.comingSoonBg,
    borderRadius: radius.full,
    paddingHorizontal: 7,
    paddingVertical: 2,
  },
  soonBadgeText: {
    fontSize: 10,
    fontWeight: '600',
    color: colors.purple,
  },

  // Footer
  footer: {
    paddingBottom: spacing.md,
    gap: spacing.sm,
  },
  restaurantInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingHorizontal: spacing.md,
    paddingTop: spacing.sm,
  },
  restaurantDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: colors.success,
  },
  restaurantName: {
    flex: 1,
    fontSize: 13,
    fontWeight: '500',
    color: colors.textSecondary,
  },
  logoutBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    paddingHorizontal: spacing.md,
    paddingVertical: 8,
    marginHorizontal: spacing.sm,
    borderRadius: radius.md,
    cursor: 'pointer' as never,
  },
  logoutBtnHover: {
    backgroundColor: colors.errorLight,
  },
  logoutBtnPressed: {
    opacity: 0.7,
  },
  logoutLabel: {
    fontSize: 14,
    fontWeight: '500',
    color: colors.error,
  },
})
