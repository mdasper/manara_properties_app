import React, { useEffect, useState, useCallback } from 'react';
import { Dimensions, RefreshControl, ScrollView, StyleSheet, View } from 'react-native';
import { useRouter } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { LinearGradient } from 'expo-linear-gradient';
import Animated, { interpolate, useAnimatedScrollHandler, useAnimatedStyle, useSharedValue, withRepeat, withSequence, withTiming, } from 'react-native-reanimated';
import { Building2, CreditCard, Home, KeyRound, UserPlus, Users, Wallet, Wrench, } from 'lucide-react-native';
import { colors, radius, shadows, spacing } from '../../theme';
import { usePropertyStore } from '../../store/usePropertyStore';
import { useApprovalStore, usePendingApprovalsCount } from '../../store/useApprovalStore';
import { paymentRepository } from '../../data/repositories';
import { formatINR } from '../../utils/format';
import { useTheme } from '../../hooks/useTheme';
import { MoneyText } from '../../components/ui/MoneyText';
import { FadeInStagger, PressableScale, ProgressRing } from '../../components/motion';
import { AppImage, AppText, Avatar, Button, EmptyState, FAB, GlassCard, ListItem, SectionHeader, StatCard, StatSkeleton, StatusChip, Timeline, TopProgressBar, } from '../../components/ui';
import { RoleHeader } from '../../components/ui/RoleHeader';
import { selectDashboardMetrics } from '../dashboard/selectors';
const { width: SCREEN_WIDTH } = Dimensions.get('window');
const CARD_WIDTH = SCREEN_WIDTH * 0.74;
const CARD_GAP = 12;
function CarouselPropertyCard({ item, index, scrollX, onPress }) {
    const { t } = useTranslation();
    const animStyle = useAnimatedStyle(() => {
        const center = index * (CARD_WIDTH + CARD_GAP);
        const scale = interpolate(scrollX.value, [center - CARD_WIDTH, center, center + CARD_WIDTH], [0.95, 1, 0.95], 'clamp');
        return { transform: [{ scale }] };
    });
    return (<Animated.View style={[{ width: CARD_WIDTH }, animStyle]}>
      <PressableScale onPress={onPress} style={styles.carouselCard}>
        <AppImage uri={item.imageUrl} monogram={item.name} style={StyleSheet.absoluteFill} recyclingKey={item.id}/>
        <LinearGradient colors={['rgba(15,23,42,0.1)', 'rgba(15,23,42,0.85)']} style={StyleSheet.absoluteFill}/>
        <View style={styles.carouselContent}>
          <StatusChip status={item.vacantUnits > 0 ? 'occupied' : 'occupied'} label={`${item.occupiedUnits}/${item.totalUnits} ${t('common.occupied')}`}/>
          <AppText variant="heading" color="#fff" style={{ marginTop: 6 }}>
            {item.name}
          </AppText>
          <AppText variant="small" color="rgba(255,255,255,0.85)">
            {formatINR(item.monthlyRevenue)} {t('common.perMonth')}
          </AppText>
        </View>
      </PressableScale>
    </Animated.View>);
}
export function AdminDashboardView() {
    const { t } = useTranslation();
    const router = useRouter();
    const { properties, loading, error, fetchProperties } = usePropertyStore();
    const pendingApprovalsCount = usePendingApprovalsCount();
    const approvals = useApprovalStore((s) => s.approvals);
    const notifications = useApprovalStore((s) => s.notifications);
    const unreadNotifs = notifications.filter((n) => !n.read).length;
    const latestPending = approvals.find((a) => a.status === 'pending');
    const [payments, setPayments] = useState([]);
    const [refreshing, setRefreshing] = useState(false);
    const [period, setPeriod] = useState('month');
    const scrollX = useSharedValue(0);
    const pulse = useSharedValue(1);
    const loadAll = useCallback(async () => {
        await fetchProperties();
        const payData = await paymentRepository.getAll();
        setPayments(payData);
    }, [fetchProperties]);
    useEffect(() => {
        let active = true;
        void fetchProperties();
        void paymentRepository.getAll().then((payData) => {
            if (active)
                setPayments(payData);
        });
        pulse.set(withRepeat(withSequence(withTiming(1.35, { duration: 750 }), withTiming(1, { duration: 750 })), -1, false));
        return () => { active = false; };
    }, [fetchProperties, pulse]);
    const onRefresh = async () => {
        setRefreshing(true);
        await loadAll();
        setRefreshing(false);
    };
    const scrollHandler = useAnimatedScrollHandler({
        onScroll: (e) => {
            scrollX.value = e.contentOffset.x;
        },
    });
    const pulseStyle = useAnimatedStyle(() => ({
        transform: [{ scale: pulse.value }],
    }));
    const filteredPayments = payments.filter((p) => {
        if (period === 'month')
            return p.month === '2026-12';
        if (period === 'last')
            return p.month === '2026-11';
        if (period === '3m')
            return ['2026-10', '2026-11', '2026-12'].includes(p.month);
        return p.month?.startsWith('2026-');
    });
    const periodLabel = period === 'month' ? 'Dec 2026' : period === 'last' ? 'Nov 2026' : period === '3m' ? 'Oct – Dec 2026' : '2026';
    const periodMultiplier = period === '3m' ? 3 : period === 'year' ? 12 : 1;
    const metrics = selectDashboardMetrics({ properties, payments: filteredPayments, previousCollected: 0 });
    const { totalExpected, vacantUnits: totalVacant, collected, pending, overdue, occupancyPct } = metrics;
    const totalRent = totalExpected * periodMultiplier;
    const dueThisWeek = filteredPayments.filter((p) => p.status !== 'paid').slice(0, 4);
    if (error && properties.length === 0) {
        return (<EmptyState title={t('common.errorTitle')} subtitle={error} ctaLabel={t('common.retry')} onCtaPress={() => void loadAll()}/>);
    }
    return (<View style={{ flex: 1 }}>
      <TopProgressBar visible={loading && properties.length > 0}/>
      <ScrollView contentContainerStyle={styles.scroll} refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={colors.primary}/>}>
        <RoleHeader notificationCount={unreadNotifs}/>
        {/* Period Pills */}
        <View style={{ flexDirection: 'row', gap: 8, flexWrap: 'wrap' }}>
          {[
            { key: 'month', label: 'This month' },
            { key: 'last', label: 'Last month' },
            { key: '3m', label: '3 months' },
            { key: 'year', label: 'Year' },
          ].map((p) => {
            const active = period === p.key;
            return (<PressableScale key={p.key} onPress={() => setPeriod(p.key)}>
                <GlassCard variant="pill" padded={false} style={{ paddingHorizontal: 14, paddingVertical: 8, backgroundColor: active ? colors.primary : undefined }}>
                  <AppText variant="caption" weight="semibold" color={active ? '#FFFFFF' : colors.textPrimary}>
                    {p.label}
                  </AppText>
                </GlassCard>
              </PressableScale>);
          })}
        </View>

        {/* Pinned Approval Alert Card (only when pending > 0) */}
        {pendingApprovalsCount > 0 ? (<FadeInStagger index={0}>
            <GlassCard variant="alert" style={styles.approvalCard}>
              <View style={styles.approvalRow}>
                <View style={styles.approvalLeft}>
                  <Animated.View style={[styles.pulseDot, pulseStyle]}/>
                  <View style={{ flex: 1 }}>
                    <AppText variant="heading" color="#92400E">
                      {pendingApprovalsCount} {t('admin.pendingApprovals')}
                    </AppText>
                    <AppText variant="caption" color="#B45309" numberOfLines={1}>
                      {latestPending
                ? `${latestPending.requesterName}: ${latestPending.propertyName}`
                : 'Manager requests awaiting review'}
                    </AppText>
                  </View>
                </View>
                <Button title={t('common.review')} variant="primary" onPress={() => {
                if (pendingApprovalsCount === 1 && latestPending) {
                    router.push(`/(admin)/approval/${latestPending.id}`);
                }
                else {
                    router.push('/(admin)/approvals');
                }
            }} style={{ minHeight: 38, paddingHorizontal: 14 }}/>
              </View>
            </GlassCard>
          </FadeInStagger>) : null}

        {/* Hero + 2x2 Overview Bento */}
        {loading && properties.length === 0 ? (<View style={styles.grid2}>
            <View style={styles.col}><StatSkeleton /><StatSkeleton /></View>
            <View style={styles.col}><StatSkeleton /><StatSkeleton /></View>
          </View>) : (<FadeInStagger index={0}>
            <GlassCard variant="hero" style={styles.heroCard}>
              <View style={styles.heroRow}>
                <View style={{ flex: 1 }}>
                  <AppText variant="caption" color="rgba(255,255,255,0.78)">
                    {t('admin.collected')} · {periodLabel}
                  </AppText>
                  <MoneyText amount={collected} size={34} color="#FFFFFF"/>
                  <AppText variant="caption" color="rgba(255,255,255,0.75)" style={{ marginTop: 2 }}>
                    of {formatINR(totalRent)} expected
                  </AppText>
                </View>
                <ProgressRing progress={totalRent > 0 ? Math.min(1, collected / totalRent) : 0} size={72} strokeWidth={7} color="#E6C068"/>
              </View>
              <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginTop: 14, paddingTop: 12, borderTopWidth: 1, borderTopColor: 'rgba(255,255,255,0.18)' }}>
                <View>
                  <AppText variant="caption" color="rgba(255,255,255,0.72)">Collected</AppText>
                  <AppText variant="small" weight="bold" color="#FFFFFF">{formatINR(collected)}</AppText>
                </View>
                <View>
                  <AppText variant="caption" color="rgba(255,255,255,0.72)">Pending</AppText>
                  <AppText variant="small" weight="bold" color="#FDE68A">{formatINR(pending)}</AppText>
                </View>
                <View>
                  <AppText variant="caption" color="rgba(255,255,255,0.72)">Overdue</AppText>
                  <AppText variant="small" weight="bold" color="#FCA5A5">{formatINR(overdue)}</AppText>
                </View>
              </View>
            </GlassCard>

            <View style={[styles.grid2, { marginTop: spacing.sm }]}>
              <View style={styles.col}>
                <StatCard label="Occupancy" value={occupancyPct} suffix="%" accentColor={colors.primary} icon={<View style={[styles.iconCircle, { backgroundColor: colors.primaryTint }]}><Home size={16} color={colors.primary}/></View>}/>
                <StatCard label={t('admin.portfolioRevenue')} value={totalRent} prefix="₹" accentColor={colors.primary} icon={<View style={[styles.iconCircle, { backgroundColor: colors.primaryTint }]}><Wallet size={16} color={colors.primary}/></View>}/>
              </View>
              <View style={styles.col}>
                <StatCard label={t('admin.vacantUnits')} value={totalVacant} accentColor={colors.warning} icon={<View style={[styles.iconCircle, { backgroundColor: colors.warningTint }]}><KeyRound size={16} color={colors.warning}/></View>}/>
                <StatCard label="Overdue" value={overdue} prefix="₹" accentColor={colors.danger} icon={<View style={[styles.iconCircle, { backgroundColor: colors.dangerTint }]}><CreditCard size={16} color={colors.danger}/></View>}/>
              </View>
            </View>
          </FadeInStagger>)}

        {/* Horizontal Snap Property Carousel */}
        <FadeInStagger index={2}>
          <SectionHeader title={t('admin.properties')} actionLabel={t('admin.addProperty')} onActionPress={() => router.push('/(admin)/property-form')}/>
          <Animated.ScrollView horizontal showsHorizontalScrollIndicator={false} snapToInterval={CARD_WIDTH + CARD_GAP} decelerationRate="fast" onScroll={scrollHandler} scrollEventThrottle={16} contentContainerStyle={{ gap: CARD_GAP, paddingRight: spacing.md }}>
            {properties.map((prop, idx) => (<CarouselPropertyCard key={prop.id} item={prop} index={idx} scrollX={scrollX} onPress={() => router.push(`/(admin)/property/${prop.id}`)}/>))}
          </Animated.ScrollView>
        </FadeInStagger>

        {/* Rent due this week */}
        <FadeInStagger index={3}>
          <SectionHeader title={t('admin.rentDueThisWeek')}/>
          <GlassCard variant="list" padded={false}>
            {dueThisWeek.length === 0 ? (<EmptyState title={t('common.paid')} subtitle="All rents collected for this cycle!"/>) : (dueThisWeek.map((p) => (<ListItem key={p.id} title={p.tenantName} subtitle={`Unit ${p.unitNumber} · ${formatINR(p.amount)}`} left={<Avatar name={p.tenantName} size={40}/>} right={<StatusChip status={p.status} label={t(`common.${p.status}`)}/>}/>)))}
          </GlassCard>
        </FadeInStagger>

        {/* Recent Activity */}
        <FadeInStagger index={4}>
          <SectionHeader title={t('admin.recentActivity')}/>
          <GlassCard variant="list">
            <Timeline items={[
            { id: '1', title: 'STATE BANK OF INDIA paid ₹37,400', subtitle: 'MANARA HOMES · G01', time: 'Today, 10:15 AM', color: colors.success },
            { id: '2', title: 'Imran Khan requested rent edit', subtitle: 'MANARA HOMES · Unit F1', time: 'Yesterday, 4:30 PM', color: colors.warning },
            { id: '3', title: 'Maintenance logged for Unit 101', subtitle: 'GRANDEUR GOLD', time: '14 Dec 2026', color: colors.primary },
        ]}/>
          </GlassCard>
        </FadeInStagger>
      </ScrollView>

      <FAB actions={[
            { key: 'prop', label: t('admin.addProperty'), icon: <Building2 size={16} color={colors.primary}/>, onPress: () => router.push('/(admin)/property-form') },
            { key: 'tenant', label: t('admin.addTenant'), icon: <UserPlus size={16} color={colors.primary}/>, onPress: () => router.push('/(admin)/tenants') },
            { key: 'mgr', label: t('admin.addManager'), icon: <Users size={16} color={colors.primary}/>, onPress: () => router.push('/(admin)/managers') },
            { key: 'pay', label: t('admin.recordPayment'), icon: <CreditCard size={16} color={colors.primary}/>, onPress: () => router.push('/(admin)/payments') },
            { key: 'maint', label: t('admin.logMaintenance'), icon: <Wrench size={16} color={colors.primary}/>, onPress: () => router.push('/(admin)/maintenance') },
        ]}/>
    </View>);
}
const styles = StyleSheet.create({
    scroll: { padding: spacing.md, gap: spacing.lg, paddingBottom: 110 },
    grid2: { flexDirection: 'row', gap: spacing.sm },
    col: { flex: 1, gap: spacing.sm },
    iconCircle: {
        width: 28,
        height: 28,
        borderRadius: 14,
        alignItems: 'center',
        justifyContent: 'center',
    },
    approvalCard: {
        backgroundColor: colors.warningTint,
        borderColor: colors.warning,
    },
    approvalRow: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        gap: spacing.sm,
    },
    approvalLeft: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: spacing.sm,
        flex: 1,
    },
    pulseDot: {
        width: 10,
        height: 10,
        borderRadius: 5,
        backgroundColor: colors.warning,
    },
    carouselCard: {
        height: 175,
        borderRadius: radius.lg,
        overflow: 'hidden',
        justifyContent: 'flex-end',
        ...shadows.md,
    },
    carouselContent: {
        padding: spacing.md,
    },
    heroCard: {
        borderRadius: radius.xl,
        padding: spacing.lg,
        ...shadows.lg,
    },
    heroRow: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
    },
    deltaPill: {
        alignSelf: 'flex-start',
        backgroundColor: 'rgba(22, 163, 74, 0.22)',
        paddingHorizontal: 8,
        paddingVertical: 3,
        borderRadius: radius.full,
        marginTop: 6,
    },
});
