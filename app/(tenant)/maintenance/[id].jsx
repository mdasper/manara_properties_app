import React, { useState } from 'react';
import { Linking, ScrollView, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { Phone, Star } from 'lucide-react-native';
import { colors, spacing } from '../../../src/theme';
import { useOperationsStore } from '../../../src/store/useOperationsStore';
import { formatDate } from '../../../src/utils/format';
import { AnimatedCheckmark, PressableScale, usePressHaptics } from '../../../src/components/motion';
import { AppText, Avatar, Button, Card, Dialog, EmptyState, IconButton, Input, ListItem, ScreenHeader, SectionHeader, StatusChip, Timeline, Toast, } from '../../../src/components/ui';
export default function TenantMaintenanceDetailScreen() {
    const { id } = useLocalSearchParams();
    const router = useRouter();
    const { t } = useTranslation();
    const { maintenance, updateMaintenance } = useOperationsStore();
    const { triggerLight, triggerSuccess } = usePressHaptics();
    const item = maintenance.find((m) => m.id === id);
    const [rating, setRating] = useState(5);
    const [feedback, setFeedback] = useState('');
    const [feedbackSent, setFeedbackSent] = useState(false);
    const [cancelOpen, setCancelOpen] = useState(false);
    const [toastOpen, setToastOpen] = useState(false);
    if (!item) {
        return (<SafeAreaView style={styles.root}>
        <EmptyState title={t('common.emptyTitle')} ctaLabel="Back" onCtaPress={() => router.back()}/>
      </SafeAreaView>);
    }
    const isResolved = item.status === 'done';
    const timelineItems = [
        { id: '1', title: 'Submitted', time: formatDate(item.createdAt), color: colors.success },
        { id: '2', title: 'Assigned to Imran Khan (Manager)', time: 'Same day', color: colors.success },
        {
            id: '3',
            title: 'In Progress',
            time: item.status === 'open' ? 'Pending' : 'Active',
            color: item.status === 'open' ? colors.textMuted : colors.primary,
        },
        {
            id: '4',
            title: 'Resolved',
            time: isResolved ? 'Completed' : 'Awaiting',
            color: isResolved ? colors.success : colors.textMuted,
        },
    ];
    return (<SafeAreaView style={styles.root} edges={['top', 'bottom']}>
      <Toast visible={toastOpen} message="Thank you for your feedback!" type="success" onHide={() => setToastOpen(false)}/>
      <ScreenHeader title={item.title} onBack={() => router.back()}/>

      <ScrollView contentContainerStyle={styles.scroll}>
        <Card style={styles.kv}>
          <AppText variant="heading">Unit {item.unitNumber}</AppText>
          <StatusChip status={item.status}/>
        </Card>

        <Card>
          <SectionHeader title="Tracking Timeline"/>
          <Timeline items={timelineItems}/>
        </Card>

        <Card padded={false}>
          <ListItem title="Imran Khan (Assigned Manager)" subtitle="Tap to call" left={<Avatar name="Imran Khan"/>} right={<IconButton icon={<Phone size={18} color={colors.primary}/>} backgroundColor={colors.primaryTint} onPress={() => void Linking.openURL('tel:9840000002')}/>}/>
        </Card>

        {/* T10 Feedback when Resolved */}
        {isResolved ? (feedbackSent ? (<Card style={{ alignItems: 'center', padding: spacing.lg }}>
              <AnimatedCheckmark size={56}/>
              <AppText variant="heading" style={{ marginTop: spacing.sm }}>
                Thank you for rating!
              </AppText>
            </Card>) : (<Card style={{ gap: spacing.sm }}>
              <SectionHeader title="Rate our service"/>
              <View style={styles.starsRow}>
                {[1, 2, 3, 4, 5].map((star) => (<PressableScale key={star} onPress={() => {
                    triggerLight();
                    setRating(star);
                }}>
                    <Star size={32} color={star <= rating ? colors.warning : colors.border} fill={star <= rating ? colors.warning : 'transparent'}/>
                  </PressableScale>))}
              </View>
              <Input label="Feedback" placeholder="How was the repair?" value={feedback} onChangeText={setFeedback}/>
              <View style={styles.btnRow}>
                <Button title="Reopen Issue" variant="outline" onPress={() => void updateMaintenance(item.id, { status: 'open' })} style={{ flex: 1, minHeight: 52 }}/>
                <Button title="Submit" onPress={() => {
                triggerSuccess();
                setFeedbackSent(true);
                setToastOpen(true);
            }} style={{ flex: 1, minHeight: 52 }}/>
              </View>
            </Card>)) : (<Button title="Cancel Request" variant="danger" onPress={() => setCancelOpen(true)} style={{ minHeight: 52 }}/>)}
      </ScrollView>

      <Dialog visible={cancelOpen} title="Cancel Request" message="Are you sure you want to cancel this maintenance request?" destructive confirmLabel={t('common.confirm')} cancelLabel={t('common.cancel')} onCancel={() => setCancelOpen(false)} onConfirm={() => {
            setCancelOpen(false);
            router.back();
        }}/>
    </SafeAreaView>);
}
const styles = StyleSheet.create({
    root: { flex: 1, backgroundColor: colors.background },
    scroll: { padding: spacing.md, gap: spacing.md, paddingBottom: 40 },
    kv: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
    starsRow: { flexDirection: 'row', justifyContent: 'center', gap: spacing.sm, paddingVertical: spacing.xs },
    btnRow: { flexDirection: 'row', gap: spacing.sm },
});
