import React, { useState } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { colors, spacing } from '../../../src/theme';
import { useApprovalStore } from '../../../src/store/useApprovalStore';
import { AppText, Button, Card, Dialog, EmptyState, ScreenHeader, SectionHeader, StatusChip, Timeline, Toast, } from '../../../src/components/ui';
export default function ManagerRequestDetailScreen() {
    const { id } = useLocalSearchParams();
    const router = useRouter();
    const { t } = useTranslation();
    const { approvals, cancelRequest, resubmitRequest } = useApprovalStore();
    const request = approvals.find((a) => a.id === id);
    const [cancelOpen, setCancelOpen] = useState(false);
    const [toastOpen, setToastOpen] = useState(false);
    if (!request) {
        return (<SafeAreaView style={styles.root}>
        <EmptyState title={t('common.emptyTitle')} ctaLabel="Back" onCtaPress={() => router.back()}/>
      </SafeAreaView>);
    }
    const keys = Array.from(new Set([...Object.keys(request.beforePayload), ...Object.keys(request.afterPayload)]));
    return (<SafeAreaView style={styles.root} edges={['top', 'bottom']}>
      <Toast visible={toastOpen} message="Request updated!" type="success" onHide={() => setToastOpen(false)}/>

      <ScreenHeader title={request.type.replace('_', ' ').toUpperCase()} onBack={() => router.back()}/>

      <ScrollView contentContainerStyle={styles.scroll}>
        <Card style={styles.topCard}>
          <AppText variant="heading">{request.propertyName}</AppText>
          <StatusChip status={request.status} label={t(`common.${request.status}`)}/>
        </Card>

        <Card>
          <SectionHeader title="Status Timeline"/>
          <Timeline items={request.history.map((h) => ({
            id: h.id,
            title: h.action,
            subtitle: h.actor,
            time: h.timestamp,
            color: request.status === 'approved'
                ? colors.success
                : request.status === 'rejected'
                    ? colors.danger
                    : colors.primary,
        }))}/>
        </Card>

        <Card>
          <SectionHeader title={t('admin.beforeVsAfter')}/>
          <View style={{ gap: spacing.xs }}>
            {keys.map((k) => (<View key={k} style={styles.kv}>
                <AppText variant="caption" color={colors.textSecondary}>{k}</AppText>
                <AppText variant="small" weight="semibold">
                  {String(request.beforePayload[k] ?? '—')} → {String(request.afterPayload[k] ?? '—')}
                </AppText>
              </View>))}
          </View>
        </Card>

        {request.adminComment ? (<Card style={request.status === 'rejected' ? styles.rejectQuote : styles.quote}>
            <AppText variant="caption" weight="bold" color={colors.textSecondary}>
              {t('admin.adminComment')}
            </AppText>
            <AppText variant="body" style={{ marginTop: 4 }}>
              "{request.adminComment}"
            </AppText>
          </Card>) : null}

        {request.status === 'pending' ? (<Button title="Cancel Request" variant="danger" onPress={() => setCancelOpen(true)}/>) : null}

        {request.status === 'rejected' ? (<Button title="Resubmit Request" onPress={async () => {
                await resubmitRequest(request.id, `${request.reason} (Resubmitted)`);
                setToastOpen(true);
            }}/>) : null}
      </ScrollView>

      <Dialog visible={cancelOpen} title="Cancel Request" message="Withdraw this approval request?" destructive confirmLabel={t('common.confirm')} cancelLabel={t('common.cancel')} onCancel={() => setCancelOpen(false)} onConfirm={async () => {
            setCancelOpen(false);
            await cancelRequest(request.id);
            router.back();
        }}/>
    </SafeAreaView>);
}
const styles = StyleSheet.create({
    root: { flex: 1, backgroundColor: colors.background },
    scroll: { padding: spacing.md, gap: spacing.md, paddingBottom: 40 },
    topCard: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
    kv: { flexDirection: 'row', justifyContent: 'space-between' },
    quote: { borderLeftWidth: 3, borderLeftColor: colors.primary },
    rejectQuote: { borderLeftWidth: 3, borderLeftColor: colors.danger, backgroundColor: colors.dangerTint },
});
