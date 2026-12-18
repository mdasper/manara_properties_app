import React, { useEffect, useState } from 'react';
import { FlatList, RefreshControl, ScrollView, StyleSheet, View } from 'react-native';
import { useRouter } from 'expo-router';
import { useTranslation } from 'react-i18next';
import Animated, { ZoomIn, ZoomOut } from 'react-native-reanimated';
import { MoreVertical } from 'lucide-react-native';
import { colors, durations, radius, shadows, spacing } from '../../theme';
import { usePaymentStore } from '../../store/usePaymentStore';
import { formatINR } from '../../utils/format';
import { CountUp, FadeInStagger, PressableScale, usePressHaptics } from '../../components/motion';
import { AppText, BottomSheet, Button, Card, Chip, DatePickerField, EmptyState, FilterChipRow, IconButton, ListRowSkeleton, SegmentedTabs, StatusChip, Toast, } from '../../components/ui';
const MONTHS = ['2026-07', '2026-08', '2026-09', '2026-10', '2026-11', '2026-12'];
export function PaymentsListView() {
    const { t } = useTranslation();
    const router = useRouter();
    const { payments, loading, error, fetchPayments, markAsPaid, deletePayment } = usePaymentStore();
    const { triggerSuccess } = usePressHaptics();
    const [month, setMonth] = useState('2026-12');
    const [propFilter, setPropFilter] = useState('all');
    const [refreshing, setRefreshing] = useState(false);
    const [menuId, setMenuId] = useState(null);
    const [markTarget, setMarkTarget] = useState(null);
    const [payMode, setPayMode] = useState('UPI');
    const [payDate, setPayDate] = useState('2026-12-15');
    const [toastOpen, setToastOpen] = useState(false);
    useEffect(() => {
        if (payments.length === 0) {
            void fetchPayments();
        }
    }, [fetchPayments, payments.length]);
    const onRefresh = async () => {
        setRefreshing(true);
        await fetchPayments();
        setRefreshing(false);
    };
    const monthPayments = payments.filter((p) => {
        if (p.month !== month)
            return false;
        if (propFilter !== 'all' && p.propertyId !== propFilter)
            return false;
        return true;
    });
    const collected = monthPayments.filter((p) => p.status === 'paid').reduce((s, p) => s + p.amount, 0);
    const pending = monthPayments.filter((p) => p.status === 'pending').reduce((s, p) => s + p.amount, 0);
    const overdue = monthPayments.filter((p) => p.status === 'overdue').reduce((s, p) => s + p.amount, 0);
    const total = Math.max(1, collected + pending + overdue);
    const handleConfirmPaid = async () => {
        if (!markTarget)
            return;
        await markAsPaid(markTarget.id, payMode, payDate);
        setMarkTarget(null);
        triggerSuccess();
        setToastOpen(true);
    };
    const renderItem = ({ item, index }) => {
        const menuOpen = menuId === item.id;
        return (<FadeInStagger index={index}>
        <Card style={styles.card}>
          <View style={styles.row}>
            <View style={{ flex: 1 }}>
              <AppText variant="heading" numberOfLines={1}>{item.tenantName}</AppText>
              <AppText variant="caption" color={colors.textSecondary}>
                Unit {item.unitNumber} · Due {item.dueDate}
              </AppText>
            </View>
            <View style={{ alignItems: 'flex-end', marginRight: 4 }}>
              <AppText variant="heading">{formatINR(item.amount)}</AppText>
              <StatusChip status={item.status} label={t(`common.${item.status}`)}/>
            </View>
            <IconButton icon={<MoreVertical size={16} color={colors.textSecondary}/>} size={34} backgroundColor={colors.surfaceMuted} onPress={() => setMenuId(menuOpen ? null : item.id)}/>
          </View>

          {menuOpen ? (<Animated.View entering={ZoomIn.duration(durations.micro)} exiting={ZoomOut.duration(durations.micro)} style={styles.popover}>
              {item.status !== 'paid' ? (<PressableScale style={styles.popItem} onPress={() => {
                        setMenuId(null);
                        setMarkTarget(item);
                    }}>
                  <AppText variant="small" weight="semibold" color={colors.success}>
                    {t('admin.markAsPaid')}
                  </AppText>
                </PressableScale>) : null}
              <PressableScale style={styles.popItem} onPress={() => {
                    setMenuId(null);
                    router.push(`/(admin)/receipt/${item.id}`);
                }}>
                <AppText variant="small" weight="semibold">{t('admin.receipt')}</AppText>
              </PressableScale>
              <PressableScale style={styles.popItem} onPress={() => {
                    setMenuId(null);
                    void deletePayment(item.id);
                }}>
                <AppText variant="small" weight="semibold" color={colors.danger}>{t('common.delete')}</AppText>
              </PressableScale>
            </Animated.View>) : null}
        </Card>
      </FadeInStagger>);
    };
    if (error && payments.length === 0) {
        return (<EmptyState title={t('common.errorTitle')} subtitle={error} ctaLabel={t('common.retry')} onCtaPress={() => void fetchPayments()}/>);
    }
    return (<View style={styles.root}>
      <Toast visible={toastOpen} message={t('admin.paymentSaved')} type="success" onHide={() => setToastOpen(false)}/>

      {loading && payments.length === 0 ? (<View style={styles.listPad}>
          <ListRowSkeleton />
          <ListRowSkeleton />
        </View>) : (<FlatList data={monthPayments} keyExtractor={(item) => item.id} renderItem={renderItem} ListHeaderComponent={<View style={[styles.controls, { paddingHorizontal: 0 }]}>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 8 }}>
          {MONTHS.map((m) => (<Chip key={m} label={m} selected={m === month} onPress={() => setMonth(m)}/>))}
        </ScrollView>

        <View style={styles.filterRow}>
          <FilterChipRow options={[
            { key: 'all', label: t('common.all') },
            { key: 'prop-homes', label: 'MANARA HOMES' },
            { key: 'prop-center', label: 'MANARA CENTER' },
            { key: 'prop-grandeur', label: 'GRANDEUR GOLD' },
        ]} selectedKey={propFilter} onSelect={setPropFilter}/>
          <Button title={`+ ${t('admin.recordPayment')}`} onPress={() => router.push('/(admin)/payment-form')} style={{ minHeight: 36, paddingHorizontal: 12 }}/>
        </View>

        {/* Summary Strip */}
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
      </View>} contentContainerStyle={styles.listPad} refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={colors.primary}/>} ListEmptyComponent={<EmptyState title={t('common.emptyTitle')}/>}/>)}

      <BottomSheet visible={Boolean(markTarget)} onClose={() => setMarkTarget(null)}>
        <AppText variant="heading" style={{ marginBottom: spacing.sm }}>
          {t('admin.markAsPaid')}
        </AppText>
        <SegmentedTabs tabs={[
            { key: 'UPI', label: 'UPI' },
            { key: 'NEFT', label: 'Bank' },
            { key: 'Cheque', label: 'Cheque' },
        ]} activeKey={payMode} onChange={(k) => setPayMode(k)}/>
        <View style={{ height: spacing.md }}/>
        <DatePickerField label="Paid Date" value={payDate} onChange={setPayDate}/>
        <Button title={t('common.confirm')} variant="success" onPress={() => void handleConfirmPaid()}/>
      </BottomSheet>
    </View>);
}
const styles = StyleSheet.create({
    root: { flex: 1 },
    controls: { paddingHorizontal: spacing.md, gap: spacing.xs, paddingBottom: spacing.xs },
    filterRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: spacing.xs },
    summaryRow: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 8 },
    stackedBar: { height: 6, borderRadius: 3, overflow: 'hidden', flexDirection: 'row', backgroundColor: colors.surfaceMuted },
    listPad: { padding: spacing.md, gap: spacing.sm, paddingBottom: 100 },
    card: { position: 'relative' },
    row: { flexDirection: 'row', alignItems: 'center', gap: spacing.xs },
    popover: {
        position: 'absolute',
        right: 12,
        top: 44,
        backgroundColor: colors.surface,
        borderRadius: radius.md,
        borderWidth: 1,
        borderColor: colors.border,
        padding: 4,
        zIndex: 20,
        ...shadows.lg,
    },
    popItem: { paddingHorizontal: 14, paddingVertical: 8 },
});
