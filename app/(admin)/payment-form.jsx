import React, { useState } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { colors, spacing } from '../../src/theme';
import { useTenantStore } from '../../src/store/useTenantStore';
import { usePaymentStore } from '../../src/store/usePaymentStore';
import { AnimatedCheckmark, usePressHaptics } from '../../src/components/motion';
import { AppText, Button, Card, DatePickerField, Input, ScreenHeader, SegmentedTabs, Select, Toast, } from '../../src/components/ui';
export default function PaymentFormScreen() {
    const router = useRouter();
    const { t } = useTranslation();
    const { tenants } = useTenantStore();
    const { addPayment } = usePaymentStore();
    const { triggerSuccess } = usePressHaptics();
    const firstTenant = tenants[0];
    const [tenantId, setTenantId] = useState(firstTenant?.id ?? 'ten-sbi');
    const selectedTenant = tenants.find((ten) => ten.id === tenantId) ?? firstTenant;
    const [amount, setAmount] = useState(String(selectedTenant?.rent ?? 37400));
    const [paidDate, setPaidDate] = useState('2026-12-15');
    const [mode, setMode] = useState('UPI');
    const [notes, setNotes] = useState('');
    const [saving, setSaving] = useState(false);
    const [savedSuccess, setSavedSuccess] = useState(false);
    const [toastOpen, setToastOpen] = useState(false);
    const handleTenantChange = (nextId) => {
        setTenantId(nextId);
        const found = tenants.find((ten) => ten.id === nextId);
        if (found)
            setAmount(String(found.rent));
    };
    const handleSave = async () => {
        if (!selectedTenant)
            return;
        setSaving(true);
        const created = await addPayment({
            tenantId: selectedTenant.id,
            tenantName: selectedTenant.name,
            propertyId: selectedTenant.propertyId,
            unitNumber: selectedTenant.unitNumber,
            month: paidDate.slice(0, 7),
            amount: Number(amount) || selectedTenant.rent,
            dueDate: `${paidDate.slice(0, 7)}-05`,
            paidDate,
            status: 'paid',
            mode,
        });
        setSaving(false);
        setSavedSuccess(true);
        triggerSuccess();
        setToastOpen(true);
        setTimeout(() => router.replace(`/(admin)/receipt/${created.id}`), 700);
    };
    return (<SafeAreaView style={styles.root} edges={['top', 'bottom']}>
      <Toast visible={toastOpen} message={t('admin.paymentSaved')} type="success" onHide={() => setToastOpen(false)}/>

      <ScreenHeader title={t('admin.recordPayment')} onBack={() => router.back()}/>

      <ScrollView contentContainerStyle={styles.scroll} keyboardShouldPersistTaps="handled">
        <Card>
          <Select label={t('nav.tenants')} value={tenantId} onChange={handleTenantChange} options={tenants.map((ten) => ({
            label: ten.name,
            value: ten.id,
            subtitle: `${ten.propertyName} · Unit ${ten.unitNumber}`,
        }))}/>

          <Input label={t('admin.properties')} value={selectedTenant ? `${selectedTenant.propertyName} · Unit ${selectedTenant.unitNumber}` : ''} editable={false}/>

          <Input label={t('admin.monthlyRent')} value={amount} onChangeText={setAmount} keyboardType="numeric"/>

          <DatePickerField label="Payment Date" value={paidDate} onChange={setPaidDate}/>

          <AppText variant="caption" weight="semibold" color={colors.textSecondary} style={{ marginBottom: 6 }}>
            Payment Mode
          </AppText>
          <SegmentedTabs tabs={[
            { key: 'Cash', label: 'Cash' },
            { key: 'UPI', label: 'UPI' },
            { key: 'NEFT', label: 'Bank' },
        ]} activeKey={mode} onChange={(k) => setMode(k)}/>

          <View style={{ height: spacing.md }}/>

          <Input label={t('admin.notes')} value={notes} onChangeText={setNotes} placeholder="Optional notes"/>
        </Card>

        {savedSuccess ? (<View style={{ alignItems: 'center' }}><AnimatedCheckmark size={48}/></View>) : null}

        <Button title={t('common.save')} loading={saving} onPress={() => void handleSave()}/>
      </ScrollView>
    </SafeAreaView>);
}
const styles = StyleSheet.create({
    root: { flex: 1, backgroundColor: colors.background },
    scroll: { padding: spacing.md, gap: spacing.md, paddingBottom: 40 },
});
