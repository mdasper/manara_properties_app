import React, { useEffect, useState } from 'react';
import { FlatList, RefreshControl, StyleSheet, View } from 'react-native';
import { useRouter } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { colors, spacing } from '../../theme';
import { useApprovalStore } from '../../store/useApprovalStore';
import { formatDate } from '../../utils/format';
import { FadeInStagger, PressableScale } from '../../components/motion';
import { AppText, Card, Chip, EmptyState, ListRowSkeleton, SegmentedTabs, StatusChip, } from '../../components/ui';
export function ManagerRequestsView() {
    const { t } = useTranslation();
    const router = useRouter();
    const { approvals, loading, error, fetchApprovals } = useApprovalStore();
    const [tab, setTab] = useState('pending');
    const [refreshing, setRefreshing] = useState(false);
    useEffect(() => {
        if (approvals.length === 0)
            void fetchApprovals();
    }, [approvals.length, fetchApprovals]);
    const filtered = approvals.filter((a) => a.status === tab);
    const renderItem = ({ item, index }) => (<FadeInStagger index={index}>
      <PressableScale onPress={() => router.push(`/(manager)/request/${item.id}`)}>
        <Card>
          <View style={styles.topRow}>
            <Chip label={item.type.replace('_', ' ').toUpperCase()} onPress={() => { }} style={{ paddingVertical: 3 }}/>
            <StatusChip status={item.status} label={t(`common.${item.status}`)}/>
          </View>
          <AppText variant="heading" style={{ marginTop: 6 }}>{item.propertyName}</AppText>
          <AppText variant="small" color={colors.textSecondary} numberOfLines={1}>
            {item.reason}
          </AppText>
          <AppText variant="caption" color={colors.textMuted} style={{ marginTop: 4 }}>
            {formatDate(item.createdAt)}
          </AppText>
        </Card>
      </PressableScale>
    </FadeInStagger>);
    if (error && approvals.length === 0) {
        return <EmptyState title={t('common.errorTitle')} subtitle={error} ctaLabel={t('common.retry')} onCtaPress={() => void fetchApprovals()}/>;
    }
    return (<View style={styles.root}>
      <View style={{ paddingHorizontal: spacing.md }}>
        <SegmentedTabs tabs={[
            { key: 'pending', label: t('common.pending') },
            { key: 'approved', label: t('common.approved') },
            { key: 'rejected', label: t('common.rejected') },
        ]} activeKey={tab} onChange={(k) => setTab(k)}/>
      </View>

      {loading && approvals.length === 0 ? (<View style={styles.listPad}>
          <ListRowSkeleton />
          <ListRowSkeleton />
        </View>) : (<FlatList data={filtered} keyExtractor={(item) => item.id} renderItem={renderItem} contentContainerStyle={styles.listPad} refreshControl={<RefreshControl refreshing={refreshing} onRefresh={async () => {
                    setRefreshing(true);
                    await fetchApprovals();
                    setRefreshing(false);
                }} tintColor={colors.primary}/>} ListEmptyComponent={<EmptyState title={t('common.emptyTitle')}/>}/>)}
    </View>);
}
const styles = StyleSheet.create({
    root: { flex: 1 },
    listPad: { padding: spacing.md, gap: spacing.sm, paddingBottom: 100 },
    topRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
});
