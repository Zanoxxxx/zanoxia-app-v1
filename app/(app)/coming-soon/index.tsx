import { useRouter } from 'expo-router'
import {
  ShoppingBag,
  Truck,
  ClipboardList,
  BarChart2,
  Bell,
} from 'lucide-react-native'
import React from 'react'
import { ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native'
import { LockedFeatureCard } from '../../../components/ui/LockedFeatureCard'
import { colors, spacing } from '../../../constants/theme'

export default function ComingSoonScreen() {
  const router = useRouter()

  const handleUpgrade = () => {
    router.push('/(app)/settings/subscription')
  }

  return (
    <ScrollView
      style={styles.flex}
      contentContainerStyle={styles.container}
      showsVerticalScrollIndicator={false}
    >
      <View style={styles.header}>
        <Text style={styles.title}>Bientôt disponible</Text>
        <Text style={styles.subtitle}>
          ZanoxIA grandit avec votre restaurant. Voici ce qui arrive pour les plans
          Growth et Premium.
        </Text>
      </View>

      <LockedFeatureCard
        title="Click & Collect"
        description="Votre agent prend les commandes par téléphone. Le client paie en ligne, vous préparez. Zéro intermédiaire."
        requiredPlan="growth"
        icon={<ShoppingBag size={20} color={colors.textSecondary} />}
        onUpgrade={handleUpgrade}
      />

      <LockedFeatureCard
        title="Livraison"
        description="Gérez vos propres livreurs ou connectez-vous à une plateforme tierce. L'agent gère les appels de suivi."
        requiredPlan="premium"
        icon={<Truck size={20} color={colors.textSecondary} />}
        onUpgrade={handleUpgrade}
      />

      <LockedFeatureCard
        title="Gestion des commandes"
        description="Tableau de bord en temps réel : commandes en cours, en préparation, prêtes. Idéal pendant le service."
        requiredPlan="growth"
        icon={<ClipboardList size={20} color={colors.textSecondary} />}
        onUpgrade={handleUpgrade}
      />

      <LockedFeatureCard
        title="Statistiques avancées"
        description="CA estimé, ticket moyen, heures de pointe, taux de conversion des appels. Prenez de meilleures décisions."
        requiredPlan="growth"
        icon={<BarChart2 size={20} color={colors.textSecondary} />}
        onUpgrade={handleUpgrade}
      />

      <LockedFeatureCard
        title="Notifications push"
        description="Recevez une alerte instantanée à chaque réservation ou commande prise par l'agent. Même hors de l'app."
        requiredPlan={null}
        icon={<Bell size={20} color={colors.textSecondary} />}
      />

      <TouchableOpacity style={styles.ctaBanner} onPress={handleUpgrade}>
        <Text style={styles.ctaBannerText}>
          Passer au plan Growth pour débloquer tout ça →
        </Text>
      </TouchableOpacity>
    </ScrollView>
  )
}

const styles = StyleSheet.create({
  flex: { flex: 1, backgroundColor: colors.background },
  container: {
    padding: spacing.lg,
    paddingBottom: spacing.xxl,
    gap: spacing.sm,
  },
  header: {
    marginBottom: spacing.md,
    paddingTop: spacing.md,
  },
  title: {
    fontSize: 24,
    fontWeight: '800',
    color: colors.textPrimary,
    marginBottom: spacing.sm,
    letterSpacing: -0.5,
  },
  subtitle: {
    fontSize: 14,
    color: colors.textSecondary,
    lineHeight: 21,
  },
  ctaBanner: {
    marginTop: spacing.md,
    backgroundColor: colors.primaryLight,
    borderRadius: 12,
    padding: spacing.md,
    alignItems: 'center',
  },
  ctaBannerText: {
    fontSize: 14,
    fontWeight: '700',
    color: colors.primary,
  },
})
