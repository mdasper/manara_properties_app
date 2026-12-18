import React, { useEffect, useState } from 'react';
import { FlatList, RefreshControl, ScrollView, StyleSheet, View } from 'react-native';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useTranslation } from 'react-i18next';
import { Edit3, Trash2 } from 'lucide-react-native';
import { colors, spacing } from '../../src/theme';
import { useAppStore } from '../../src/store/useAppStore';
import { usePaymentStore } from '../../src/store/usePaymentStore';
import { usePermissions } from '../../src/hooks/usePermissions';
import { formatINR } from '../../src/utils/format';
import { CountUp, FadeInStagger } from '../../src/components/motion';
import { AppText, Button, Card, Chip, EmptyState, ListRowSkeleton, LockedAction, ScreenHeader, StatusChip, } from '../../src/components/ui';
const MONTHS = ['2026-07', '2026-08', '2026-09', '2026-10', '2026-11', '2026-12'];
export default function ManagerPaymentsScreen() {
    const { t } = useTranslation();
    const router = useRouter();
    const user = useAppStore((s) => s.user);
    const { payments, loading, fetchPayments } = usePaymentStore();
    const perms = usePermissions();
    const [month, setMonth] = useState('2026-12');
    const [refreshing, setRefreshing] = useState(false);
    const assignedIds = user?.assignedPropertyIds ?? ['prop-homes', 'prop-center'];
    useEffect(() => {
        if (payments.length === 0)
            void fetchPayments();
    }, [fetchPayments, payments.length]);
    const monthPayments = payments.filter((p) => p.month === month && assignedIds.includes(p.propertyId));
    const collected = monthPayments.filter((p) => p.status === 'paid').reduce((s, p) => s + p.amount, 0);
    const pending = monthPayments.filter((p) => p.status === 'pending').reduce((s, p) => s + p.amount, 0);
    const overdue = monthPayments.filter((p) => p.status === 'overdue').reduce((s, p) => s + p.amount, 0);
    const total = Math.max(1, collected + pending + overdue);
    const renderItem = ({ item, index }) => (<FadeInStagger index={index}>
      <Card>
        <View style={styles.row}>
          <View style={{ flex: 1 }}>
            <AppText variant="heading" numberOfLines={1}>{item.tenantName}</AppText>
            <AppText variant="caption" color={colors.textSecondary}>
              Unit {item.unitNumber} · {formatINR(item.amount)}
            </AppText>
            <View style={{ marginTop: 4 }}>
              <StatusChip status={item.status} label={t(`common.${item.status}`)}/>
            </View>
          </View>

          <View style={styles.actions}>
            {item.status !== 'paid' ? (<Button title="Collect" variant="success" onPress={() => router.push(`/(manager)/payment-form?tenantId=${item.tenantId}`)} style={{ minHeight: 34, paddingHorizontal: 10 }}/>) : null}
            <LockedAction permission={perms.recordPayment === 'allowed' ? 'needsApproval' : perms.recordPayment} onAllowed={() => { }} onRequestApproval={() => router.push(`/(manager)/request-form?type=edit_rent&tenantId=${item.tenantId}`)}>
              <View style={styles.iconPill}>
                <Edit3 size={14} color={colors.primary}/>
              </View>
            </LockedAction>
            <LockedAction permission="needsApproval" onAllowed={() => { }} onRequestApproval={() => router.push(`/(manager)/request-form?type=edit_details&propertyId=${item.propertyId}`)}>
              <View style={[styles.iconPill, { backgroundColor: colors.dangerTint }]}>
                <Trash2 size={14} color={colors.danger}/>
              </View>
            </LockedAction>
          </View>
        </View>
      </Card>
    </FadeInStagger>);
    return (<SafeAreaView style={styles.root} edges={['top', 'bottom']}>
      <ScreenHeader title={t('nav.payments')} onBack={() => router.back()} rightSlot={<Button title={`+ ${t('admin.recordPayment')}`} onPress={() => router.push('/(manager)/payment-form')} style={{ minHeight: 36, paddingHorizontal: 10 }}/>}/>

      <View style={styles.controls}>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 8 }}>
          {MONTHS.map((m) => (<Chip key={m} label={m} selected={m === month} onPress={() => setMonth(m)}/>))}
        </ScrollView>

        <Card style={{ padding: spacing.sm }}>
          <View style={styles.summaryRow}>
            <View>
              <AppText variant="caption" color={colors.textMuted}>{t('admin.collected')}</AppText>
              <CountUp value={collected} prefix="₹" style={{ fontSize: 15, fontWeight: '700', color: colors.success }}/>
            </View>
            <View>
              <AppText variant="caption" color={colors.textMuted}>{t('admin.pendingRent')}</AppText>
              <CountUp value={pending} prefix="₹" style={{ fontSize: 15, fontWeight: '700', color: colors.warning }}/>
            </View>
            <View>
              <AppText variant="caption" color={colors.textMuted}>{t('common.overdue')}</AppText>
              <CountUp value={overdue} prefix="₹" style={{ fontSize: 15, fontWeight: '700', color: colors.danger }}/>
            </View>
          </View>
          <View style={styles.stackedBar}>
            <View style={{ flex: collected / total, backgroundColor: colors.success }}/>
            <View style={{ flex: pending / total, backgroundColor: colors.warning }}/>
            <View style={{ flex: overdue / total, backgroundColor: colors.danger }}/>
          </View>
        </Card>
      </View>

      {loading && payments.length === 0 ? (<View style={styles.listPad}><ListRowSkeleton /><ListRowSkeleton /></View>) : (<FlatList data={monthPayments} keyExtractor={(item) => item.id} renderItem={renderItem} contentContainerStyle={styles.listPad} refreshControl={<RefreshControl refreshing={refreshing} onRefresh={async () => {
                    setRefreshing(true);
                    await fetchPayments();
                    setRefreshing(false);
                }} tintColor={colors.primary}/>} ListEmptyComponent={<EmptyState title={t('common.emptyTitle')}/>}/>)}
    </SafeAreaView>);
}
const styles = StyleSheet.create({
    root: { flex: 1, backgroundColor: colors.background },
    controls: { paddingHorizontal: spacing.md, gap: spacing.xs, paddingBottom: spacing.xs },
    summaryRow: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 8 },
    stackedBar: { height: 6, borderRadius: 3, overflow: 'hidden', flexDirection: 'row', backgroundColor: colors.surfaceMuted },
    listPad: { padding: spacing.md, gap: spacing.sm, paddingBottom: 40 },
    row: { flexDirection: 'row', alignItems: 'center', gap: spacing.xs },
    actions: { flexDirection: 'row', alignItems: 'center', gap: 6 },
    iconPill: { width: 30, height: 30, borderRadius: 15, backgroundColor: colors.primaryTint, alignItems: 'center', justifyContent: 'center' },
});
