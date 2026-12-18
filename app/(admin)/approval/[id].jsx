import React, { useState } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { XCircle } from 'lucide-react-native';
import { colors, radius, spacing } from '../../../src/theme';
import { useApprovalStore } from '../../../src/store/useApprovalStore';
import { formatDate } from '../../../src/utils/format';
import { AnimatedCheckmark, FadeInStagger, usePressHaptics } from '../../../src/components/motion';
import { AppText, Avatar, Button, Card, Dialog, EmptyState, Input, ScreenHeader, SectionHeader, StatusChip, Timeline, Toast, } from '../../../src/components/ui';
export default function ApprovalDetailScreen() {
    const { id } = useLocalSearchParams();
    const router = useRouter();
    const { t } = useTranslation();
    const { approvals, approveRequest, rejectRequest } = useApprovalStore();
    const { triggerSuccess, triggerError } = usePressHaptics();
    const request = approvals.find((a) => a.id === id);
    const [comment, setComment] = useState('');
    const [confirmMode, setConfirmMode] = useState(null);
    const [resultState, setResultState] = useState(null);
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
        if (confirmMode === 'reject' && !comment.trim()) {
            triggerError();
            setToast({ visible: true, message: t('admin.commentRequired'), type: 'error' });
            return;
        }
        const mode = confirmMode;
        setConfirmMode(null);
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
            return (<View key={k} style={styles.diffRow}>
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
                  </View>);
        })}
            </View>
          </Card>
        </FadeInStagger>

        {request.status === 'pending' ? (<FadeInStagger index={3}>
            <Card>
              <Input label={t('admin.adminComment')} placeholder="Optional for approve, required for reject" value={comment} onChangeText={setComment}/>
            </Card>
          </FadeInStagger>) : null}

        <FadeInStagger index={4}>
          <Card>
            <SectionHeader title="History"/>
            <Timeline items={request.history.map((h) => ({
            id: h.id,
            title: h.action,
            subtitle: h.actor,
            time: h.timestamp,
        }))}/>
          </Card>
        </FadeInStagger>

        {resultState === 'approved' ? (<View style={{ alignItems: 'center' }}><AnimatedCheckmark size={52}/></View>) : resultState === 'rejected' ? (<View style={{ alignItems: 'center' }}><XCircle size={52} color={colors.danger}/></View>) : null}
      </ScrollView>

      {request.status === 'pending' ? (<View style={styles.bottomBar}>
          <Button title={t('admin.reject')} variant="danger" onPress={() => setConfirmMode('reject')} style={{ flex: 1 }}/>
          <Button title={t('admin.approve')} variant="success" onPress={() => setConfirmMode('approve')} style={{ flex: 1 }}/>
        </View>) : null}

      <Dialog visible={Boolean(confirmMode)} title={confirmMode === 'approve' ? t('admin.approve') : t('admin.reject')} message={confirmMode === 'approve'
            ? 'Apply this change to live property/tenant data?'
            : 'Reject this manager request?'} destructive={confirmMode === 'reject'} confirmLabel={t('common.confirm')} cancelLabel={t('common.cancel')} onCancel={() => setConfirmMode(null)} onConfirm={() => void handleConfirm()}/>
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
