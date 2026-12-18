import React, { useEffect } from 'react';
import { Linking, ScrollView, StyleSheet, View } from 'react-native';
import { useRouter } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { LinearGradient } from 'expo-linear-gradient';
import Animated, { useAnimatedStyle, useSharedValue, withRepeat, withSequence, withTiming, } from 'react-native-reanimated';
import { Download, FileText, Phone, Wrench } from 'lucide-react-native';
import { colors, radius, spacing } from '../../theme';
import { useAppStore } from '../../store/useAppStore';
import { useTenantStore } from '../../store/useTenantStore';
import { usePaymentStore } from '../../store/usePaymentStore';
import { useApprovalStore } from '../../store/useApprovalStore';
import { CountUp, FadeInStagger, PressableScale, ProgressRing } from '../../components/motion';
import { AppText, Button, Card, GlassCard, ListItem, SectionHeader, StatusChip, } from '../../components/ui';
import { RoleHeader } from '../../components/ui/RoleHeader';
export function TenantHomeView() {
    const { t } = useTranslation();
    const router = useRouter();
    const user = useAppStore((s) => s.user);
    const { tenants, fetchTenants } = useTenantStore();
    const { payments, fetchPayments } = usePaymentStore();
    const { notifications } = useApprovalStore();
    const pulse = useSharedValue(1);
    useEffect(() => {
        if (tenants.length === 0)
            void fetchTenants();
        if (payments.length === 0)
            void fetchPayments();
        pulse.value = withRepeat(withSequence(withTiming(1.03, { duration: 900 }), withTiming(1, { duration: 900 })), -1, false);
    }, [fetchPayments, fetchTenants, payments.length, pulse, tenants.length]);
    const pulseStyle = useAnimatedStyle(() => ({
        transform: [{ scale: pulse.value }],
    }));
    const tenant = tenants.find((ten) => ten.id === (user?.tenantId ?? 'ten-sbi')) ?? tenants[0];
    const rentAmount = tenant?.rent ?? 37400;
    const latestPaid = payments.find((p) => p.tenantId === tenant?.id && p.status === 'paid');
    const tenantNotifs = notifications.filter((n) => n.tenantId === tenant?.id ||
        n.role === 'tenant' ||
        (tenant?.name && (n.title?.includes(tenant.name) || n.body?.includes(tenant.name))) ||
        (tenant?.unitNumber && (n.title?.includes(tenant.unitNumber) || n.body?.includes(tenant.unitNumber))));
    const unreadCount = tenantNotifs.filter((n) => !n.read).length;
    return (<ScrollView contentContainerStyle={styles.scroll}>
      <RoleHeader notificationCount={unreadCount}/>
      {/* Unit & Streak Glass Pill */}
      <FadeInStagger index={0}>
        <GlassCard variant="tile" style={{ paddingVertical: 14, paddingHorizontal: 16 }}>
          <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
            <View style={{ flex: 1 }}>
              <AppText variant="body" weight="bold" color="#0B1330" numberOfLines={1}>
                {tenant?.propertyName ?? 'MANARA HOMES'} · Unit {tenant?.unitNumber ?? 'G01'}
              </AppText>
              <AppText variant="caption" weight="semibold" color="#B45309" style={{ marginTop: 2 }}>
                🏅 6 months on time
              </AppText>
            </View>
            <StatusChip status="paid" label="Verified"/>
          </View>
        </GlassCard>
      </FadeInStagger>

      {/* Next Rent Due Hero Card */}
      <FadeInStagger index={2}>
        <GlassCard variant="hero" style={styles.heroCard}>
          <View style={styles.heroTop}>
            <View style={{ flex: 1 }}>
              <AppText variant="small" color="rgba(255,255,255,0.8)">
                Next Rent Due · 05 Jan 2027
              </AppText>
              <CountUp value={rentAmount} prefix="₹" style={{ fontSize: 38, fontWeight: '800', color: '#FFFFFF', marginTop: 4 }}/>
              <View style={{ marginTop: 8 }}>
                <StatusChip status="pending" label="Due in 5 days"/>
              </View>
            </View>
            <ProgressRing progress={0.75} size={68} strokeWidth={7} color="#E6C068"/>
          </View>

          <Animated.View style={[pulseStyle, { marginTop: spacing.md }]}>
            <Button title={t('tenant.payRent')} variant="secondary" onPress={() => router.push('/(tenant)/pay-rent')} style={{ minHeight: 54, backgroundColor: '#FFFFFF' }}/>
          </Animated.View>
        </GlassCard>
      </FadeInStagger>

      {/* 2x2 Quick Actions */}
      <FadeInStagger index={2}>
        <View style={styles.grid2}>
          <PressableScale style={styles.quickTile} onPress={() => router.push('/(tenant)/my-property')}>
            <View style={[styles.qIcon, { backgroundColor: colors.primaryTint }]}>
              <Wrench size={22} color={colors.primary}/>
            </View>
            <AppText variant="body" weight="semibold">My Property</AppText>
          </PressableScale>

          <PressableScale style={styles.quickTile} onPress={() => router.push('/(tenant)/my-agreement')}>
            <View style={[styles.qIcon, { backgroundColor: colors.successTint }]}>
              <FileText size={22} color={colors.success}/>
            </View>
            <AppText variant="body" weight="semibold">View Agreement</AppText>
          </PressableScale>

          <PressableScale style={styles.quickTile} onPress={() => void Linking.openURL('tel:9840000002')}>
            <View style={[styles.qIcon, { backgroundColor: colors.warningTint }]}>
              <Phone size={22} color={colors.warning}/>
            </View>
            <AppText variant="body" weight="semibold">Contact Manager</AppText>
          </PressableScale>

          <PressableScale style={styles.quickTile} onPress={() => {
            if (latestPaid)
                router.push(`/(tenant)/receipt/${latestPaid.id}`);
        }}>
            <View style={[styles.qIcon, { backgroundColor: colors.infoTint }]}>
              <Download size={22} color={colors.info}/>
            </View>
            <AppText variant="body" weight="semibold">Last Receipt</AppText>
          </PressableScale>
        </View>
      </FadeInStagger>

      {/* Recent Notifications (scoped to this tenant only) */}
      <FadeInStagger index={3}>
        <SectionHeader title="Recent Updates"/>
        <GlassCard variant="list" padded={false}>
          {(() => {
            const tenantNotifs = notifications.filter((n) => n.tenantId === tenant?.id ||
                n.role === 'tenant' ||
                (tenant?.name && (n.title?.includes(tenant.name) || n.body?.includes(tenant.name))) ||
                (tenant?.unitNumber && (n.title?.includes(tenant.unitNumber) || n.body?.includes(tenant.unitNumber))));
            if (tenantNotifs.length === 0) {
                return (<ListItem title="No updates for your unit yet" subtitle="You're all caught up!"/>);
            }
            return tenantNotifs.slice(0, 3).map((n) => (<ListItem key={n.id} title={n.title} subtitle={n.body}/>));
        })()}
        </GlassCard>
      </FadeInStagger>
    </ScrollView>);
}
const styles = StyleSheet.create({
    scroll: { padding: spacing.md, gap: spacing.lg, paddingBottom: 110 },
    welcomeCard: { borderRadius: radius.lg, padding: spacing.lg },
    streakCard: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingVertical: spacing.sm },
    heroCard: { padding: spacing.lg },
    heroTop: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
    grid2: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
    quickTile: {
        width: '48%',
        minHeight: 96,
        backgroundColor: '#DCE6FF',
        borderRadius: 22,
        padding: spacing.md,
        justifyContent: 'center',
        gap: 8,
        borderWidth: 1,
        borderColor: 'rgba(255,255,255,0.85)',
    },
    qIcon: { width: 42, height: 42, borderRadius: 21, alignItems: 'center', justifyContent: 'center' },
});
