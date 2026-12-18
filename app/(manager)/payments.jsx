import React, { useEffect, useState } from 'react';
import { FlatList, RefreshControl, ScrollView, StyleSheet, View } from 'react-native';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useTranslation } from 'react-i18next';
import { Banknote, Edit3, Landmark, Smartphone, Trash2 } from 'lucide-react-native';
import { colors, radius, spacing } from '../../src/theme';
import { useAppStore } from '../../src/store/useAppStore';
import { usePaymentStore } from '../../src/store/usePaymentStore';
import { usePermissions } from '../../src/hooks/usePermissions';
import { formatINR } from '../../src/utils/format';
import { AnimatedCheckmark, CountUp, FadeInStagger, PressableScale } from '../../src/components/motion';
import { AppText, BottomSheet, Button, Card, Chip, EmptyState, FilterChipRow, Input, ListRowSkeleton, LockedAction, ScreenHeader, StatusChip, Toast, } from '../../src/components/ui';
const MONTHS = ['2026-07', '2026-08', '2026-09', '2026-10', '2026-11', '2026-12'];
const MODES = [
    { key: 'UPI', label: 'UPI', Icon: Smartphone },
    { key: 'Cash', label: 'Cash', Icon: Banknote },
    { key: 'Bank', label: 'Bank', Icon: Landmark },
];
export default function ManagerPaymentsScreen() {
    const { t } = useTranslation();
    const router = useRouter();
    const user = useAppStore((s) => s.user);
    const { payments, loading, fetchPayments, markAsPaid } = usePaymentStore();
    const perms = usePermissions();
    const [month, setMonth] = useState('2026-12');
    const [statusFilter, setStatusFilter] = useState('all');
    const [refreshing, setRefreshing] = useState(false);
    const [payTarget, setPayTarget] = useState(null);
    const [payAmount, setPayAmount] = useState('');
    const [payMode, setPayMode] = useState('UPI');
    const [payDate, setPayDate] = useState(new Date().toISOString().slice(0, 10));
    const [paySuccess, setPaySuccess] = useState(false);
    const [toastOpen, setToastOpen] = useState(false);
    const assignedIds = user?.assignedPropertyIds ?? ['prop-homes', 'prop-center'];
    useEffect(() => {
        if (payments.length === 0)
            void fetchPayments();
    }, [fetchPayments, payments.length]);
    const monthPayments = payments.filter((p) => p.month === month && assignedIds.includes(p.propertyId));
    const filteredPayments = statusFilter === 'all'
        ? monthPayments
        : monthPayments.filter((p) => p.status === statusFilter);
    const collected = monthPayments.filter((p) => p.status === 'paid').reduce((s, p) => s + p.amount, 0);
    const pending = monthPayments.filter((p) => p.status === 'pending').reduce((s, p) => s + p.amount, 0);
    const overdue = monthPayments.filter((p) => p.status === 'overdue').reduce((s, p) => s + p.amount, 0);
    const total = Math.max(1, collected + pending + overdue);
    const openPaySheet = (item) => {
        setPayTarget(item);
        setPayAmount(String(item.amount));
        setPayMode('UPI');
        setPayDate(new Date().toISOString().slice(0, 10));
        setPaySuccess(false);
    };
    const handleRecordPayment = async () => {
        if (!payTarget)
            return;
        await markAsPaid(payTarget.id, {
            mode: payMode,
            paidDate: payDate,
            amount: Number(payAmount) || payTarget.amount,
        });
        setPaySuccess(true);
        setToastOpen(true);
        setTimeout(() => {
            setPayTarget(null);
            setPaySuccess(false);
        }, 700);
    };
    const renderItem = ({ item, index }) => (<FadeInStagger index={index}>
      <Card style={item.status === 'overdue' ? styles.overdueCard : undefined}>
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
            {item.status !== 'paid' ? (<Button title="Collect" variant="success" onPress={() => openPaySheet(item)} style={{ minHeight: 34, paddingHorizontal: 10 }}/>) : null}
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
      <Toast visible={toastOpen} message={t('admin.paymentRecorded')} type="success" onHide={() => setToastOpen(false)}/>
      <ScreenHeader title={t('nav.payments')} onBack={() => router.back()} rightSlot={<Button title={`+ ${t('admin.recordPayment')}`} onPress={() => router.push('/(manager)/payment-form')} style={{ minHeight: 36, paddingHorizontal: 10 }}/>}/>

      <View style={styles.controls}>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 8 }}>
          {MONTHS.map((m) => (<Chip key={m} label={m} selected={m === month} onPress={() => setMonth(m)}/>))}
        </ScrollView>

        <FilterChipRow options={[
            { key: 'all', label: t('common.all') },
            { key: 'paid', label: t('common.paid') },
            { key: 'pending', label: t('common.pending') },
            { key: 'overdue', label: t('common.overdue') },
        ]} selectedKey={statusFilter} onSelect={setStatusFilter}/>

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

      {loading && payments.length === 0 ? (<View style={styles.listPad}><ListRowSkeleton /><ListRowSkeleton /></View>) : (<FlatList data={filteredPayments} keyExtractor={(item) => item.id} renderItem={renderItem} contentContainerStyle={styles.listPad} refreshControl={<RefreshControl refreshing={refreshing} onRefresh={async () => {
                    setRefreshing(true);
                    await fetchPayments();
                    setRefreshing(false);
                }} tintColor={colors.primary}/>} ListEmptyComponent={<EmptyState title={t('common.emptyTitle')}/>}/>)}

      <BottomSheet visible={Boolean(payTarget)} onClose={() => setPayTarget(null)}>
        {paySuccess ? (<View style={{ alignItems: 'center', paddingVertical: spacing.lg, gap: spacing.sm }}>
            <AnimatedCheckmark size={56}/>
            <AppText variant="heading">{t('admin.paymentRecorded')}</AppText>
          </View>) : (<View style={{ gap: spacing.sm }}>
            <AppText variant="heading">{t('admin.recordPayment')}</AppText>
            <AppText variant="small" color={colors.textSecondary}>
              {payTarget?.tenantName} · Unit {payTarget?.unitNumber}
            </AppText>
            <Input label={t('admin.amount')} value={payAmount} onChangeText={setPayAmount} keyboardType="numeric"/>
            <AppText variant="caption" color={colors.textSecondary}>{t('admin.mode')}</AppText>
            <View style={styles.modeRow}>
              {MODES.map(({ key, label, Icon }) => {
                const active = payMode === key;
                return (<PressableScale key={key} onPress={() => setPayMode(key)} style={[styles.modeBtn, active && styles.modeBtnActive]}>
                    <Icon size={16} color={active ? colors.primary : colors.textSecondary}/>
                    <AppText variant="small" weight="semibold" color={active ? colors.primary : colors.textSecondary}>
                      {label}
                    </AppText>
                  </PressableScale>);
            })}
            </View>
            <Input label={t('admin.date')} value={payDate} onChangeText={setPayDate}/>
            <Button title={t('common.confirm')} variant="success" onPress={() => void handleRecordPayment()}/>
          </View>)}
      </BottomSheet>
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
    overdueCard: { borderLeftWidth: 3, borderLeftColor: colors.danger },
    modeRow: { flexDirection: 'row', gap: spacing.xs },
    modeBtn: {
        flex: 1,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 6,
        paddingVertical: 10,
        borderRadius: radius.md,
        borderWidth: 1,
        borderColor: colors.border,
        backgroundColor: colors.surfaceMuted,
    },
    modeBtnActive: {
        borderColor: colors.primary,
        backgroundColor: colors.primaryTint,
    },
});
