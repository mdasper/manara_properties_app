import React, { useEffect, useState } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { XCircle } from 'lucide-react-native';
import Animated, { useAnimatedStyle, useSharedValue, withRepeat, withSequence, withTiming } from 'react-native-reanimated';
import { colors, radius, spacing } from '../../../src/theme';
import { useApprovalStore } from '../../../src/store/useApprovalStore';
import { formatDate } from '../../../src/utils/format';
import { AnimatedCheckmark, FadeInStagger, usePressHaptics } from '../../../src/components/motion';
import { AppText, Avatar, BottomSheet, Button, Card, EmptyState, Input, ScreenHeader, SectionHeader, StatusChip, Timeline, Toast, } from '../../../src/components/ui';
export default function ApprovalDetailScreen() {
    const { id } = useLocalSearchParams();
    const router = useRouter();
    const { t } = useTranslation();
    const { approvals, approveRequest, rejectRequest } = useApprovalStore();
    const { triggerSuccess, triggerError } = usePressHaptics();
    const request = approvals.find((a) => a.id === id);
    const [comment, setComment] = useState('');
    const [sheetMode, setSheetMode] = useState(null);
    const [resultState, setResultState] = useState(null);
    const pulseScale = useSharedValue(1);
    useEffect(() => {
        pulseScale.value = withRepeat(withSequence(withTiming(1.025, { duration: 380 }), withTiming(1, { duration: 380 })), 2, false);
    }, [pulseScale]);
    const pulseStyle = useAnimatedStyle(() => ({
        transform: [{ scale: pulseScale.value }],
    }));
    const [toast, setToast] = useState({
        visible: false,
        message: '',
        type: 'success',
    });
    if (!request) {
        return (<SafeAreaView style={styles.root}>
        <EmptyState title={t('common.emptyTitle')} ctaLabel="Back" onCtaPress={() => router.back()}/>
      </SafeAreaView>);
    }
    const keys = Array.from(new Set([
        ...Object.keys(request.beforePayload),
        ...Object.keys(request.afterPayload),
    ]));
    const handleConfirm = async () => {
        if (sheetMode === 'reject' && !comment.trim()) {
            triggerError();
            setToast({ visible: true, message: t('admin.commentRequired'), type: 'error' });
            return;
        }
        const mode = sheetMode;
        setSheetMode(null);
        if (mode === 'approve') {
            await approveRequest(request.id, comment.trim() || undefined);
            triggerSuccess();
            setResultState('approved');
            setToast({ visible: true, message: t('admin.requestApproved'), type: 'success' });
        }
        else if (mode === 'reject') {
            await rejectRequest(request.id, comment.trim());
            triggerError();
            setResultState('rejected');
            setToast({ visible: true, message: t('admin.requestRejected'), type: 'error' });
        }
        setTimeout(() => router.back(), 850);
    };
    return (<SafeAreaView style={styles.root} edges={['top', 'bottom']}>
      <Toast visible={toast.visible} message={toast.message} type={toast.type} onHide={() => setToast((prev) => ({ ...prev, visible: false }))}/>

      <ScreenHeader title={request.type.replace('_', ' ').toUpperCase()} onBack={() => router.back()}/>

      <ScrollView contentContainerStyle={styles.scroll}>
        <FadeInStagger index={0}>
          <Card style={styles.reqCard}>
            <Avatar name={request.requesterName} size={46}/>
            <View style={{ flex: 1 }}>
              <AppText variant="heading">{request.requesterName}</AppText>
              <AppText variant="small" color={colors.textSecondary}>
                {request.propertyName} · {formatDate(request.createdAt)}
              </AppText>
            </View>
            <StatusChip status={request.status} label={t(`common.${request.status}`)}/>
          </Card>
        </FadeInStagger>

        <FadeInStagger index={1}>
          <Card>
            <AppText variant="caption" color={colors.textMuted}>Reason</AppText>
            <AppText variant="body" style={{ marginTop: 4 }}>{request.reason}</AppText>
          </Card>
        </FadeInStagger>

        {/* Before vs After Table */}
        <FadeInStagger index={2}>
          <Card>
            <SectionHeader title={t('admin.beforeVsAfter')}/>
            <View style={{ gap: spacing.xs }}>
              {keys.map((k) => {
            const oldVal = String(request.beforePayload[k] ?? '—');
            const newVal = String(request.afterPayload[k] ?? '—');
            const changed = oldVal !== newVal;
            return (<Animated.View key={k} style={[styles.diffRow, changed ? pulseStyle : undefined]}>
                    <AppText variant="caption" weight="semibold" color={colors.textSecondary} style={{ width: 80 }}>
                      {k}
                    </AppText>
                    <View style={[styles.diffCell, changed && { backgroundColor: colors.dangerTint }]}>
                      <AppText variant="small" color={changed ? colors.danger : colors.textSecondary} style={changed ? { textDecorationLine: 'line-through' } : undefined}>
                        {oldVal}
                      </AppText>
                    </View>
                    <View style={[styles.diffCell, changed && { backgroundColor: colors.successTint }]}>
                      <AppText variant="small" weight="semibold" color={changed ? colors.success : colors.textPrimary}>
                        {newVal}
                      </AppText>
                    </View>
                  </Animated.View>);
        })}
            </View>
          </Card>
        </FadeInStagger>

      </ScrollView>

      {request.status === 'pending' ? (<View style={styles.bottomBar}>
          <Button title={t('admin.reject')} variant="danger" onPress={() => setSheetMode('reject')} style={{ flex: 1 }}/>
          <Button title={t('admin.approve')} variant="success" onPress={() => setSheetMode('approve')} style={{ flex: 1 }}/>
        </View>) : null}

      <BottomSheet visible={Boolean(sheetMode)} onClose={() => setSheetMode(null)}>
        <AppText variant="heading" style={{ marginBottom: spacing.xs }}>
          {sheetMode === 'approve' ? t('admin.approve') : t('admin.reject')}
        </AppText>
        <AppText variant="small" color={colors.textSecondary} style={{ marginBottom: spacing.sm }}>
          {sheetMode === 'approve'
            ? 'Apply this change to live property/tenant data?'
            : 'Provide a reason for rejecting this manager request.'}
        </AppText>
        <Input label={t('admin.adminComment')} placeholder={sheetMode === 'approve' ? 'Optional comment' : 'Required reason for rejection'} value={comment} onChangeText={setComment}/>
        <View style={{ flexDirection: 'row', gap: spacing.sm, marginTop: spacing.md }}>
          <Button title={t('common.cancel')} variant="secondary" onPress={() => setSheetMode(null)} style={{ flex: 1 }}/>
          <Button title={t('common.confirm')} variant={sheetMode === 'reject' ? 'danger' : 'success'} onPress={() => void handleConfirm()} style={{ flex: 1 }}/>
        </View>
      </BottomSheet>
    </SafeAreaView>);
}
const styles = StyleSheet.create({
    root: { flex: 1, backgroundColor: colors.background },
    scroll: { padding: spacing.md, gap: spacing.md, paddingBottom: 100 },
    reqCard: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
    diffRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.xs },
    diffCell: { flex: 1, padding: 8, borderRadius: radius.sm, backgroundColor: colors.surfaceMuted },
    bottomBar: {
        flexDirection: 'row',
        gap: spacing.sm,
        padding: spacing.md,
        backgroundColor: colors.surface,
        borderTopWidth: 1,
        borderTopColor: colors.border,
    },
});
