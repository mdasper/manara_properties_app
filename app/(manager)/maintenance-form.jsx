import React, { useState } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { colors, spacing } from '../../src/theme';
import { useAppStore } from '../../src/store/useAppStore';
import { usePropertyStore } from '../../src/store/usePropertyStore';
import { AnimatedCheckmark, usePressHaptics } from '../../src/components/motion';
import { Button, Card, Input, ScreenHeader, Select, Toast, } from '../../src/components/ui';
export default function ManagerLogMaintenanceScreen() {
    const router = useRouter();
    const { t } = useTranslation();
    const user = useAppStore((s) => s.user);
    const { properties } = usePropertyStore();
    const { triggerSuccess } = usePressHaptics();
    const assignedIds = user?.assignedPropertyIds ?? ['prop-homes', 'prop-center'];
    const assignedProps = properties.filter((p) => assignedIds.includes(p.id));
    const [propertyId, setPropertyId] = useState(assignedProps[0]?.id ?? 'prop-homes');
    const [unitNumber, setUnitNumber] = useState('G01');
    const [title, setTitle] = useState('');
    const [priority, setPriority] = useState('medium');
    const [saved, setSaved] = useState(false);
    const [toastOpen, setToastOpen] = useState(false);
    const handleSave = () => {
        if (!title.trim())
            return;
        setSaved(true);
        triggerSuccess();
        setToastOpen(true);
        setTimeout(() => router.back(), 700);
    };
    return (<SafeAreaView style={styles.root} edges={['top', 'bottom']}>
      <Toast visible={toastOpen} message="Maintenance logged!" type="success" onHide={() => setToastOpen(false)}/>
      <ScreenHeader title={t('admin.logMaintenance')} onBack={() => router.back()}/>

      <ScrollView contentContainerStyle={styles.scroll}>
        <Card>
          <Select label={t('manager.assignedProperties')} value={propertyId} onChange={setPropertyId} options={assignedProps.map((p) => ({ label: p.name, value: p.id }))}/>
          <Input label="Unit Number" value={unitNumber} onChangeText={setUnitNumber}/>
          <Input label="Issue Title" value={title} onChangeText={setTitle} placeholder="e.g. Water leak in kitchen"/>
          <Select label="Priority" value={priority} onChange={(v) => setPriority(v)} options={[
            { label: 'Low', value: 'low' },
            { label: 'Medium', value: 'medium' },
            { label: 'High', value: 'high' },
            { label: 'Emergency', value: 'emergency' },
        ]}/>
        </Card>

        {saved ? <View style={{ alignItems: 'center' }}><AnimatedCheckmark size={48}/></View> : null}

        <Button title={t('common.save')} onPress={handleSave}/>
      </ScrollView>
    </SafeAreaView>);
}
const styles = StyleSheet.create({
    root: { flex: 1, backgroundColor: colors.background },
    scroll: { padding: spacing.md, gap: spacing.md },
});
