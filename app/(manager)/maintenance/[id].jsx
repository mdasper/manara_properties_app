import React, { useState } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useTranslation } from 'react-i18next';
import * as ImagePicker from 'expo-image-picker';
import { colors, spacing } from '../../../src/theme';
import { useOperationsStore } from '../../../src/store/useOperationsStore';
import { usePressHaptics } from '../../../src/components/motion';
import { AppText, Button, Card, EmptyState, Input, PhotoUploadTile, ScreenHeader, Select, StatusChip, Toast, } from '../../../src/components/ui';
export default function ManagerMaintenanceDetailScreen() {
    const { id } = useLocalSearchParams();
    const router = useRouter();
    const { t } = useTranslation();
    const { maintenance, updateMaintenance } = useOperationsStore();
    const { triggerSuccess } = usePressHaptics();
    const item = maintenance.find((m) => m.id === id);
    const [status, setStatus] = useState(item?.status ?? 'open');
    const [cost, setCost] = useState(String(item?.cost ?? 0));
    const [workPhoto, setWorkPhoto] = useState(undefined);
    const [notes, setNotes] = useState('');
    const [toastOpen, setToastOpen] = useState(false);
    if (!item) {
        return (<SafeAreaView style={styles.root}>
        <EmptyState title={t('common.emptyTitle')} ctaLabel="Back" onCtaPress={() => router.back()}/>
      </SafeAreaView>);
    }
    const handleMarkDone = async () => {
        await updateMaintenance(item.id, {
            status: 'done',
            cost: Number(cost) || item.cost,
            photos: workPhoto ? [...item.photos, workPhoto] : item.photos,
        });
        setStatus('done');
        triggerSuccess();
        setToastOpen(true);
    };
    return (<SafeAreaView style={styles.root} edges={['top', 'bottom']}>
      <Toast visible={toastOpen} message="Marked as Done · Awaiting Admin verification" type="success" onHide={() => setToastOpen(false)}/>

      <ScreenHeader title={item.title} onBack={() => router.back()}/>

      <ScrollView contentContainerStyle={styles.scroll}>
        <Card style={styles.kv}>
          <AppText variant="heading">Unit {item.unitNumber}</AppText>
          <StatusChip status={status}/>
        </Card>

        <Card>
          <Select label="Status" value={status} onChange={(v) => setStatus(v)} options={[
            { label: 'Open', value: 'open' },
            { label: 'In Progress', value: 'in-progress' },
            { label: 'Done', value: 'done' },
        ]}/>
          <Input label="Cost (₹)" value={cost} onChangeText={setCost} keyboardType="numeric"/>
          <Input label={t('admin.notes')} value={notes} onChangeText={setNotes}/>
          <PhotoUploadTile uri={workPhoto} label="Work Photo" onPress={async () => {
            const res = await ImagePicker.launchImageLibraryAsync({ mediaTypes: ['images'], quality: 0.7 });
            if (!res.canceled && res.assets[0])
                setWorkPhoto(res.assets[0].uri);
        }}/>
        </Card>

        <View>
          <Button title="Mark as Done" variant="success" onPress={() => void handleMarkDone()}/>
          <AppText variant="caption" color={colors.textSecondary} style={{ textAlign: 'center', marginTop: 6 }}>
            Admin will verify before closing
          </AppText>
        </View>
      </ScrollView>
    </SafeAreaView>);
}
const styles = StyleSheet.create({
    root: { flex: 1, backgroundColor: colors.background },
    scroll: { padding: spacing.md, gap: spacing.md, paddingBottom: 40 },
    kv: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
});
