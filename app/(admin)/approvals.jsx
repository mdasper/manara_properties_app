import React, { useEffect, useState } from 'react';
import { FlatList, RefreshControl, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { SlidersHorizontal } from 'lucide-react-native';
import { colors, spacing } from '../../src/theme';
import { useApprovalStore } from '../../src/store/useApprovalStore';
import { formatDate } from '../../src/utils/format';
import { FadeInStagger, PressableScale } from '../../src/components/motion';
import { AppText, Avatar, BottomSheet, Card, Chip, EmptyState, FilterChipRow, IconButton, ListRowSkeleton, ScreenHeader, SegmentedTabs, StatusChip, } from '../../src/components/ui';
export default function ApprovalsListScreen() {
    const { t } = useTranslation();
    const router = useRouter();
    const { approvals, loading, error, fetchApprovals } = useApprovalStore();
    const [statusTab, setStatusTab] = useState('pending');
    const [typeFilter, setTypeFilter] = useState('all');
    const [filterOpen, setFilterOpen] = useState(false);
    const [refreshing, setRefreshing] = useState(false);
    useEffect(() => {
        if (approvals.length === 0) {
            void fetchApprovals();
        }
    }, [approvals.length, fetchApprovals]);
    const onRefresh = async () => {
        setRefreshing(true);
        await fetchApprovals();
        setRefreshing(false);
    };
    const pendingCount = approvals.filter((a) => a.status === 'pending').length;
    const filtered = approvals.filter((a) => {
        if (a.status !== statusTab)
            return false;
        if (typeFilter !== 'all' && a.type !== typeFilter)
            return false;
        return true;
    });
    const renderItem = ({ item, index }) => (<FadeInStagger index={index}>
      <PressableScale onPress={() => router.push(`/(admin)/approval/${item.id}`)}>
        <Card>
          <View style={styles.row}>
            <Avatar name={item.requesterName} size={44}/>
            <View style={{ flex: 1 }}>
              <View style={styles.topRow}>
                <AppText variant="heading" numberOfLines={1} style={{ flex: 1 }}>
                  {item.requesterName}
                </AppText>
                <StatusChip status={item.status} label={t(`common.${item.status}`)}/>
              </View>
              <AppText variant="small" color={colors.textSecondary}>
                {item.propertyName} · {formatDate(item.createdAt)}
              </AppText>
              <View style={{ marginTop: 6 }}>
                <Chip label={item.type.replace('_', ' ').toUpperCase()} onPress={() => { }} style={{ alignSelf: 'flex-start', paddingVertical: 3 }}/>
              </View>
            </View>
          </View>
        </Card>
      </PressableScale>
    </FadeInStagger>);
    return (<SafeAreaView style={styles.root} edges={['top', 'bottom']}>
      <ScreenHeader title={t('admin.approvals')} onBack={() => router.back()} rightSlot={<IconButton icon={<SlidersHorizontal size={18} color={colors.primary}/>} backgroundColor={colors.primaryTint} onPress={() => setFilterOpen(true)}/>}/>

      <View style={{ paddingHorizontal: spacing.md }}>
        <SegmentedTabs tabs={[
            { key: 'pending', label: `${t('common.pending')} (${pendingCount})` },
            { key: 'approved', label: t('common.approved') },
            { key: 'rejected', label: t('common.rejected') },
        ]} activeKey={statusTab} onChange={(k) => setStatusTab(k)}/>
      </View>

      {error && approvals.length === 0 ? (<EmptyState title={t('common.errorTitle')} subtitle={error} ctaLabel={t('common.retry')} onCtaPress={() => void fetchApprovals()}/>) : loading && approvals.length === 0 ? (<View style={styles.listPad}>
          <ListRowSkeleton />
          <ListRowSkeleton />
        </View>) : (<FlatList data={filtered} keyExtractor={(item) => item.id} renderItem={renderItem} contentContainerStyle={styles.listPad} refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={colors.primary}/>} ListEmptyComponent={<EmptyState title={t('common.emptyTitle')} subtitle={t('common.emptySubtitle')}/>}/>)}

      <BottomSheet visible={filterOpen} onClose={() => setFilterOpen(false)}>
        <AppText variant="heading" style={{ marginBottom: spacing.sm }}>
          Filter by Request Type
        </AppText>
        <FilterChipRow options={[
            { key: 'all', label: t('common.all') },
            { key: 'edit_rent', label: 'Edit Rent' },
            { key: 'add_tenant', label: 'Add Tenant' },
            { key: 'remove_tenant', label: 'Remove Tenant' },
            { key: 'edit_details', label: 'Edit Details' },
        ]} selectedKey={typeFilter} onSelect={(k) => {
            setTypeFilter(k);
            setFilterOpen(false);
        }}/>
      </BottomSheet>
    </SafeAreaView>);
}
const styles = StyleSheet.create({
    root: { flex: 1, backgroundColor: colors.background },
    listPad: { padding: spacing.md, gap: spacing.sm, paddingBottom: 40 },
    row: { flexDirection: 'row', gap: spacing.sm, alignItems: 'flex-start' },
    topRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: spacing.xs },
});
