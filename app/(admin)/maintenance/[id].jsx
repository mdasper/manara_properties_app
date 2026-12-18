import React, { useState } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { colors, spacing } from '../../../src/theme';
import { useOperationsStore } from '../../../src/store/useOperationsStore';
import { formatDate } from '../../../src/utils/format';
import { usePressHaptics } from '../../../src/components/motion';
import { AppText, Button, Card, EmptyState, Input, ScreenHeader, SectionHeader, Select, StatusChip, Timeline, Toast, } from '../../../src/components/ui';
export default function MaintenanceDetailScreen() {
    const { id } = useLocalSearchParams();
    const router = useRouter();
    const { t } = useTranslation();
    const { maintenance, updateMaintenance } = useOperationsStore();
    const { triggerSuccess } = usePressHaptics();
    const item = maintenance.find((m) => m.id === id);
    const [status, setStatus] = useState(item?.status ?? 'open');
    const [managerId, setManagerId] = useState('user-mgr-1');
    const [cost, setCost] = useState(String(item?.cost ?? 0));
    const [toastOpen, setToastOpen] = useState(false);
    if (!item) {
        return (<SafeAreaView style={styles.root}>
        <EmptyState title={t('common.emptyTitle')} ctaLabel="Back" onCtaPress={() => router.back()}/>
      </SafeAreaView>);
    }
    const handleSave = async () => {
        await updateMaintenance(item.id, {
            status,
            cost: Number(cost) || 0,
        });
        triggerSuccess();
        setToastOpen(true);
    };
    return (<SafeAreaView style={styles.root} edges={['top', 'bottom']}>
      <Toast visible={toastOpen} message="Maintenance ticket updated!" type="success" onHide={() => setToastOpen(false)}/>

      <ScreenHeader title={item.title} onBack={() => router.back()}/>

      <ScrollView contentContainerStyle={styles.scroll}>
        <Card style={{ gap: spacing.xs }}>
          <View style={styles.kv}>
            <AppText variant="heading">Unit {item.unitNumber}</AppText>
            <StatusChip status={status}/>
          </View>
          <AppText variant="small" color={colors.textSecondary}>
            Category: {item.category} · Priority: {item.priority.toUpperCase()} · {formatDate(item.createdAt)}
          </AppText>
        </Card>

        <Card>
          <Select label={t('admin.assignManager')} value={managerId} onChange={setManagerId} options={[
            { label: 'Imran Khan (Manager)', value: 'user-mgr-1' },
            { label: 'Salman Farook (Manager)', value: 'user-mgr-2' },
        ]}/>

          <Select label="Status" value={status} onChange={(v) => setStatus(v)} options={[
            { label: 'Open', value: 'open' },
            { label: 'In Progress', value: 'in-progress' },
            { label: 'Done', value: 'done' },
        ]}/>

          <Input label="Estimated / Final Cost (₹)" value={cost} onChangeText={setCost} keyboardType="numeric"/>

          <Button title={t('common.save')} onPress={() => void handleSave()}/>
        </Card>

        <Card>
          <SectionHeader title="Timeline"/>
          <Timeline items={[
            { id: '1', title: 'Ticket Created', time: formatDate(item.createdAt), color: colors.primary },
            { id: '2', title: `Current Status: ${status.toUpperCase()}`, time: 'Today', color: colors.success },
        ]}/>
        </Card>

        <Button title="Verify and Close" variant="success" disabled={status !== 'done'} onPress={() => {
            void handleSave();
            setTimeout(() => router.back(), 600);
        }}/>
      </ScrollView>
    </SafeAreaView>);
}
const styles = StyleSheet.create({
    root: { flex: 1, backgroundColor: colors.background },
    scroll: { padding: spacing.md, gap: spacing.md, paddingBottom: 40 },
    kv: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
});
