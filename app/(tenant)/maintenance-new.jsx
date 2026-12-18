import React, { useState } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { useTranslation } from 'react-i18next';
import * as ImagePicker from 'expo-image-picker';
import { Image } from 'expo-image';
import { HelpCircle, Sparkles, Wrench, X, Zap } from 'lucide-react-native';
import { colors, radius, spacing } from '../../src/theme';
import { useAppStore } from '../../src/store/useAppStore';
import { useTenantStore } from '../../src/store/useTenantStore';
import { useOperationsStore } from '../../src/store/useOperationsStore';
import { AnimatedCheckmark, PressableScale, usePressHaptics } from '../../src/components/motion';
import { AppText, Button, Card, Chip, DatePickerField, Input, PhotoUploadTile, ScreenHeader, SegmentedTabs, Toast, } from '../../src/components/ui';
const CATEGORIES = [
    { key: 'Plumbing', label: 'Plumbing', Icon: Wrench },
    { key: 'Electrical', label: 'Electrical', Icon: Zap },
    { key: 'Cleaning', label: 'Cleaning', Icon: Sparkles },
    { key: 'Other', label: 'Other', Icon: HelpCircle },
];
const SLOTS = ['Morning', 'Afternoon', 'Evening'];
export default function TenantNewMaintenanceScreen() {
    const { t } = useTranslation();
    const router = useRouter();
    const user = useAppStore((s) => s.user);
    const { tenants } = useTenantStore();
    const { createMaintenance } = useOperationsStore();
    const { triggerSuccess } = usePressHaptics();
    const tenant = tenants.find((ten) => ten.id === (user?.tenantId ?? 'ten-sbi')) ?? tenants[0];
    const [category, setCategory] = useState('Plumbing');
    const [description, setDescription] = useState('');
    const [priority, setPriority] = useState('medium');
    const [slot, setSlot] = useState('Morning');
    const [visitDate, setVisitDate] = useState('2026-12-16');
    const [photos, setPhotos] = useState([]);
    const [submitting, setSubmitting] = useState(false);
    const [createdId, setCreatedId] = useState(null);
    const [toastOpen, setToastOpen] = useState(false);
    const handleSubmit = async () => {
        if (!description.trim())
            return;
        setSubmitting(true);
        const created = await createMaintenance({
            propertyId: tenant?.propertyId ?? 'prop-homes',
            unitNumber: tenant?.unitNumber ?? 'G01',
            tenantId: tenant?.id ?? 'ten-sbi',
            title: `${category}: ${description.trim().slice(0, 32)}`,
            category,
            priority,
            status: 'open',
            cost: 0,
            photos,
        });
        setSubmitting(false);
        setCreatedId(created.id);
        triggerSuccess();
        setToastOpen(true);
    };
    if (createdId) {
        return (<SafeAreaView style={styles.successRoot}>
        <Toast visible={toastOpen} message="Request submitted!" type="success" onHide={() => setToastOpen(false)}/>
        <AnimatedCheckmark size={76}/>
        <AppText variant="title" style={{ marginTop: spacing.md, textAlign: 'center' }}>
          We have received your request
        </AppText>
        <AppText variant="body" color={colors.textSecondary} style={{ marginTop: 6, textAlign: 'center' }}>
          Our maintenance team will visit during your {slot.toLowerCase()} slot.
        </AppText>
        <View style={{ width: '100%', gap: spacing.sm, marginTop: spacing.xl }}>
          <Button title="Track Request" onPress={() => router.replace(`/(tenant)/maintenance/${createdId}`)} style={{ minHeight: 54 }}/>
          <Button title="Back Home" variant="secondary" onPress={() => router.replace('/(tenant)')} style={{ minHeight: 54 }}/>
        </View>
      </SafeAreaView>);
    }
    return (<SafeAreaView style={styles.root} edges={['top', 'bottom']}>
      <ScreenHeader title={t('tenant.requestMaintenance')} onBack={() => router.back()}/>

      <ScrollView contentContainerStyle={styles.scroll} keyboardShouldPersistTaps="handled">
        <Card style={{ gap: spacing.sm }}>
          <AppText variant="heading">Category</AppText>
          <View style={styles.catGrid}>
            {CATEGORIES.map(({ key, label, Icon }) => {
            const active = category === key;
            return (<PressableScale key={key} onPress={() => setCategory(key)} style={[styles.catTile, active && styles.catTileActive]}>
                  <Icon size={20} color={active ? colors.primary : colors.textSecondary}/>
                  <AppText variant="small" weight="semibold" color={active ? colors.primary : colors.textSecondary}>
                    {label}
                  </AppText>
                </PressableScale>);
        })}
          </View>

          <Input label="Describe the issue *" placeholder="e.g. Kitchen tap is leaking" value={description} onChangeText={setDescription} multiline/>

          <AppText variant="heading">Priority</AppText>
          <SegmentedTabs tabs={[
            { key: 'low', label: 'Low' },
            { key: 'medium', label: 'Medium' },
            { key: 'high', label: 'High' },
        ]} activeKey={priority} onChange={(k) => setPriority(k)}/>

          <AppText variant="heading" style={{ marginTop: spacing.xs }}>Preferred Visit Time</AppText>
          <View style={styles.wrapRow}>
            {SLOTS.map((s) => (<Chip key={s} label={s} selected={slot === s} onPress={() => setSlot(s)}/>))}
          </View>
          <DatePickerField label="Visit Date" value={visitDate} onChange={setVisitDate}/>

          <AppText variant="heading">Photos</AppText>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 10 }}>
            {photos.map((uri) => (<View key={uri} style={styles.photoWrap}>
                <Image source={{ uri }} style={styles.photo} contentFit="cover"/>
                <PressableScale onPress={() => setPhotos((p) => p.filter((x) => x !== uri))} style={styles.removeBtn}>
                  <X size={12} color="#fff"/>
                </PressableScale>
              </View>))}
            <PhotoUploadTile label="Add Photo" onPress={async () => {
            const res = await ImagePicker.launchImageLibraryAsync({ mediaTypes: ['images'], quality: 0.7 });
            if (!res.canceled && res.assets[0])
                setPhotos((p) => [...p, res.assets[0].uri]);
        }}/>
          </ScrollView>
        </Card>

        <Button title="Submit Request" loading={submitting} disabled={!description.trim()} onPress={() => void handleSubmit()} style={{ minHeight: 54 }}/>
      </ScrollView>
    </SafeAreaView>);
}
const styles = StyleSheet.create({
    root: { flex: 1, backgroundColor: colors.background },
    scroll: { padding: spacing.md, gap: spacing.md, paddingBottom: 40 },
    successRoot: { flex: 1, backgroundColor: colors.background, justifyContent: 'center', alignItems: 'center', padding: spacing.xl },
    wrapRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
    photoWrap: { width: 96, height: 96, borderRadius: radius.md, overflow: 'hidden', position: 'relative' },
    photo: { width: '100%', height: '100%' },
    removeBtn: { position: 'absolute', top: 4, right: 4, width: 20, height: 20, borderRadius: 10, backgroundColor: 'rgba(15,23,42,0.75)', alignItems: 'center', justifyContent: 'center' },
});
