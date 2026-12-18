import React, { useEffect, useState } from 'react';
import { FlatList, RefreshControl, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { Check, SlidersHorizontal, X } from 'lucide-react-native';
import { Gesture, GestureDetector } from 'react-native-gesture-handler';
import Animated, { FadeIn, LinearTransition, runOnJS, useAnimatedStyle, useSharedValue, withSpring } from 'react-native-reanimated';
import { colors, radius, spacing } from '../../src/theme';
import { useApprovalStore } from '../../src/store/useApprovalStore';
import { formatDate } from '../../src/utils/format';
import { FadeInStagger, PressableScale, usePressHaptics } from '../../src/components/motion';
import { AppText, Avatar, BottomSheet, Card, Chip, EmptyState, FilterChipRow, IconButton, ListRowSkeleton, ScreenHeader, SegmentedTabs, StatusChip, Toast, } from '../../src/components/ui';

const SWIPE_THRESHOLD = 84;

function SwipeableApprovalRow({ item, index, onPress, onApprove, onReject, t }) {
    const translateX = useSharedValue(0);
    const crossedThreshold = useSharedValue(false);
    const { triggerSelection } = usePressHaptics();

    const pan = Gesture.Pan()
        .activeOffsetX([-14, 14])
        .failOffsetY([-10, 10])
        .onUpdate((e) => {
            if (item.status !== 'pending')
                return;
            translateX.value = Math.max(-130, Math.min(130, e.translationX));
            const over = Math.abs(translateX.value) >= SWIPE_THRESHOLD;
            if (over && !crossedThreshold.value) {
                crossedThreshold.value = true;
                runOnJS(triggerSelection)();
            }
            else if (!over && crossedThreshold.value) {
                crossedThreshold.value = false;
            }
        })
        .onEnd(() => {
            if (item.status !== 'pending') {
                translateX.value = withSpring(0);
                return;
            }
            if (translateX.value >= SWIPE_THRESHOLD) {
                translateX.value = withSpring(0);
                runOnJS(onApprove)(item);
            }
            else if (translateX.value <= -SWIPE_THRESHOLD) {
                translateX.value = withSpring(0);
                runOnJS(onReject)(item);
            }
            else {
                translateX.value = withSpring(0);
            }
            crossedThreshold.value = false;
        });

    const cardStyle = useAnimatedStyle(() => ({
        transform: [{ translateX: translateX.value }],
    }));

    const isUnread = item.status === 'pending';
    return (<FadeInStagger index={index}>
      <Animated.View layout={LinearTransition.springify()} style={styles.swipeWrap}>
        {item.status === 'pending' ? (<View style={styles.swipeBg}>
            <View style={[styles.swipeAction, { backgroundColor: colors.successTint }]}>
              <Check size={18} color={colors.success}/>
              <AppText variant="caption" weight="semibold" color={colors.success}>
                {t('admin.approve')}
              </AppText>
            </View>
            <View style={[styles.swipeAction, { backgroundColor: colors.dangerTint, justifyContent: 'flex-end' }]}>
              <AppText variant="caption" weight="semibold" color={colors.danger}>
                {t('admin.reject')}
              </AppText>
              <X size={18} color={colors.danger}/>
            </View>
          </View>) : null}

        <GestureDetector gesture={pan}>
          <Animated.View style={cardStyle}>
            <PressableScale onPress={onPress}>
              <Card>
                <View style={styles.row}>
                  <View style={styles.avatarWrap}>
                    <Avatar name={item.requesterName} size={44}/>
                    {isUnread ? <View style={styles.unreadDot}/> : null}
                  </View>
                  <View style={{ flex: 1 }}>
                    <View style={styles.topRow}>
                      <AppText variant="heading" numberOfLines={1} style={{ flex: 1 }}>
                        {item.requesterName}
                      </AppText>
                      <AppText variant="caption" color={colors.textMuted}>
                        {formatDate(item.createdAt)}
                      </AppText>
                    </View>
                    <AppText variant="small" color={colors.textSecondary} numberOfLines={1} style={{ marginTop: 2 }}>
                      {item.reason || item.propertyName}
                    </AppText>
                    <View style={styles.metaRow}>
                      <Chip label={item.type.replace('_', ' ').toUpperCase()} onPress={() => { }} style={{ paddingVertical: 3 }}/>
                      <StatusChip status={item.status} label={t(`common.${item.status}`)}/>
                    </View>
                  </View>
                </View>
              </Card>
            </PressableScale>
          </Animated.View>
        </GestureDetector>
      </Animated.View>
    </FadeInStagger>);
}
export default function ApprovalsListScreen() {
    const { t } = useTranslation();
    const router = useRouter();
    const { approvals, loading, error, fetchApprovals, approveRequest, rejectRequest } = useApprovalStore();
    const { triggerSuccess, triggerError } = usePressHaptics();
    const [statusTab, setStatusTab] = useState('pending');
    const [typeFilter, setTypeFilter] = useState('all');
    const [filterOpen, setFilterOpen] = useState(false);
    const [refreshing, setRefreshing] = useState(false);
    const [toast, setToast] = useState({ visible: false, message: '', type: 'success' });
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
    const handleSwipeApprove = async (item) => {
        await approveRequest(item.id);
        triggerSuccess();
        setToast({ visible: true, message: t('admin.requestApproved'), type: 'success' });
    };
    const handleSwipeReject = async (item) => {
        await rejectRequest(item.id, 'Rejected from inbox');
        triggerError();
        setToast({ visible: true, message: t('admin.requestRejected'), type: 'error' });
    };
    const renderItem = ({ item, index }) => (<SwipeableApprovalRow item={item} index={index} onPress={() => router.push(`/(admin)/approval/${item.id}`)} onApprove={handleSwipeApprove} onReject={handleSwipeReject} t={t}/>);
    return (<SafeAreaView style={styles.root} edges={['top', 'bottom']}>
      <Toast visible={toast.visible} message={toast.message} type={toast.type} onHide={() => setToast((prev) => ({ ...prev, visible: false }))}/>
      <ScreenHeader title={t('admin.approvals')} onBack={() => router.back()} rightSlot={<View style={styles.headerRight}>
            {pendingCount > 0 ? (<Animated.View key={pendingCount} entering={FadeIn.duration(200)} style={styles.badge}>
                <AppText variant="caption" weight="bold" color="#fff">
                  {pendingCount}
                </AppText>
              </Animated.View>) : null}
            <IconButton icon={<SlidersHorizontal size={18} color={colors.primary}/>} backgroundColor={colors.primaryTint} onPress={() => setFilterOpen(true)}/>
          </View>}/>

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
    metaRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginTop: 8 },
    avatarWrap: { position: 'relative' },
    unreadDot: {
        position: 'absolute',
        top: 0,
        right: 0,
        width: 10,
        height: 10,
        borderRadius: 5,
        backgroundColor: colors.primary,
        borderWidth: 2,
        borderColor: colors.surface,
    },
    swipeWrap: { position: 'relative', overflow: 'hidden', borderRadius: radius.lg },
    swipeBg: {
        ...StyleSheet.absoluteFillObject,
        flexDirection: 'row',
    },
    swipeAction: {
        flex: 1,
        flexDirection: 'row',
        alignItems: 'center',
        gap: 6,
        paddingHorizontal: spacing.md,
    },
    headerRight: { flexDirection: 'row', alignItems: 'center', gap: spacing.xs },
    badge: {
        minWidth: 22,
        height: 22,
        borderRadius: 11,
        backgroundColor: colors.primary,
        alignItems: 'center',
        justifyContent: 'center',
        paddingHorizontal: 6,
    },
});
