import React, { useEffect, useState } from 'react';
import { RefreshControl, ScrollView, StyleSheet, View } from 'react-native';
import { useRouter } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { CreditCard, UserPlus, Wrench } from 'lucide-react-native';
import { colors, radius, spacing } from '../../theme';
import { useAppStore } from '../../store/useAppStore';
import { usePaymentStore } from '../../store/usePaymentStore';
import { useOperationsStore } from '../../store/useOperationsStore';
import { useApprovalStore } from '../../store/useApprovalStore';
import { formatINR } from '../../utils/format';
import { FadeInStagger, PressableScale } from '../../components/motion';
import { AppText, Avatar, Banner, Button, Card, EmptyState, ListItem, SectionHeader, StatCard, StatSkeleton, } from '../../components/ui';
import { RoleHeader } from '../../components/ui/RoleHeader';
export function ManagerDashboardView() {
    const { t } = useTranslation();
    const router = useRouter();
    const user = useAppStore((s) => s.user);
    const { payments, loading: payLoading, fetchPayments } = usePaymentStore();
    const { maintenance, fetchOperations } = useOperationsStore();
    const { approvals, notifications, fetchApprovals } = useApprovalStore();
    const unreadNotifs = notifications.filter((n) => !n.read).length;
    const [bannerVisible, setBannerVisible] = useState(true);
    const [refreshing, setRefreshing] = useState(false);
    const assignedIds = user?.assignedPropertyIds ?? ['prop-homes', 'prop-center'];
    useEffect(() => {
        if (payments.length === 0)
            void fetchPayments();
        if (maintenance.length === 0)
            void fetchOperations();
        if (approvals.length === 0)
            void fetchApprovals();
    }, [approvals.length, fetchApprovals, fetchOperations, fetchPayments, maintenance.length, payments.length]);
    const onRefresh = async () => {
        setRefreshing(true);
        await Promise.all([fetchPayments(), fetchOperations(), fetchApprovals()]);
        setRefreshing(false);
    };
    const myPayments = payments.filter((p) => assignedIds.includes(p.propertyId) && p.month === '2026-12');
    const rentDue = myPayments.filter((p) => p.status !== 'paid').reduce((s, p) => s + p.amount, 0);
    const collected = myPayments.filter((p) => p.status === 'paid').reduce((s, p) => s + p.amount, 0);
    const openMaint = maintenance.filter((m) => assignedIds.includes(m.propertyId) && m.status !== 'done').length;
    const myPending = approvals.filter((a) => a.status === 'pending').length;
    const dueList = myPayments.filter((p) => p.status !== 'paid').slice(0, 4);
    return (<ScrollView contentContainerStyle={styles.scroll} refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={colors.primary}/>}>
      <RoleHeader notificationCount={unreadNotifs}/>
      {bannerVisible ? (<FadeInStagger index={0}>
          <PressableScale onPress={() => setBannerVisible(false)}>
            <Banner message={`${t('common.approvalBanner')} (tap to dismiss)`} variant="info"/>
          </PressableScale>
        </FadeInStagger>) : null}

      {payLoading && payments.length === 0 ? (<View style={styles.grid2}>
          <View style={styles.col}><StatSkeleton /><StatSkeleton /></View>
          <View style={styles.col}><StatSkeleton /><StatSkeleton /></View>
        </View>) : (<FadeInStagger index={1}>
          <View style={styles.grid2}>
            <View style={styles.col}>
              <StatCard label={t('admin.pendingRent')} value={rentDue} prefix="₹" accentColor={colors.warning}/>
              <StatCard label={t('nav.maintenance')} value={openMaint} accentColor={colors.danger}/>
            </View>
            <View style={styles.col}>
              <StatCard label={t('admin.collected')} value={collected} prefix="₹" accentColor={colors.success}/>
              <StatCard label={t('nav.requests')} value={myPending} accentColor={colors.primary}/>
            </View>
          </View>
        </FadeInStagger>)}

      {/* 3 Quick Actions */}
      <FadeInStagger index={2}>
        <View style={styles.quickRow}>
          <PressableScale style={styles.quickBtn} onPress={() => router.push('/(manager)/payments')}>
            <View style={[styles.quickIcon, { backgroundColor: colors.successTint }]}>
              <CreditCard size={20} color={colors.success}/>
            </View>
            <AppText variant="caption" weight="semibold" style={{ textAlign: 'center' }}>
              {t('admin.recordPayment')}
            </AppText>
          </PressableScale>

          <PressableScale style={styles.quickBtn} onPress={() => router.push('/(manager)/request-form?type=add_tenant')}>
            <View style={[styles.quickIcon, { backgroundColor: colors.primaryTint }]}>
              <UserPlus size={20} color={colors.primary}/>
            </View>
            <AppText variant="caption" weight="semibold" style={{ textAlign: 'center' }}>
              Request Tenant
            </AppText>
          </PressableScale>

          <PressableScale style={styles.quickBtn} onPress={() => router.push('/(manager)/maintenance')}>
            <View style={[styles.quickIcon, { backgroundColor: colors.warningTint }]}>
              <Wrench size={20} color={colors.warning}/>
            </View>
            <AppText variant="caption" weight="semibold" style={{ textAlign: 'center' }}>
              {t('admin.logMaintenance')}
            </AppText>
          </PressableScale>
        </View>
      </FadeInStagger>

      {/* Rent due this week */}
      <FadeInStagger index={3}>
        <SectionHeader title={t('admin.rentDueThisWeek')}/>
        <Card padded={false}>
          {dueList.length === 0 ? (<EmptyState title={t('common.paid')} subtitle="All assigned rents collected!"/>) : (dueList.map((p) => (<ListItem key={p.id} title={p.tenantName} subtitle={`Unit ${p.unitNumber} · ${formatINR(p.amount)}`} left={<Avatar name={p.tenantName} size={40}/>} right={<Button title="Collect" variant="success" onPress={() => router.push('/(manager)/payments')} style={{ minHeight: 34, paddingHorizontal: 12 }}/>}/>)))}
        </Card>
      </FadeInStagger>
    </ScrollView>);
}
const styles = StyleSheet.create({
    scroll: { padding: spacing.md, gap: spacing.md, paddingBottom: 100 },
    grid2: { flexDirection: 'row', gap: spacing.sm },
    col: { flex: 1, gap: spacing.sm },
    quickRow: { flexDirection: 'row', gap: spacing.sm },
    quickBtn: {
        flex: 1,
        backgroundColor: colors.surface,
        borderRadius: radius.lg,
        padding: spacing.sm,
        alignItems: 'center',
        gap: 6,
        borderWidth: 1,
        borderColor: colors.borderLight,
    },
    quickIcon: {
        width: 42,
        height: 42,
        borderRadius: 21,
        alignItems: 'center',
        justifyContent: 'center',
    },
});
