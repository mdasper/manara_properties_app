import React, { useState } from 'react';
import { Linking, ScrollView, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useTranslation } from 'react-i18next';
import * as ImagePicker from 'expo-image-picker';
import * as Print from 'expo-print';
import * as Sharing from 'expo-sharing';
import { Share2 } from 'lucide-react-native';
import { colors, spacing } from '../../src/theme';
import { useAppStore } from '../../src/store/useAppStore';
import { useTenantStore } from '../../src/store/useTenantStore';
import { usePaymentStore } from '../../src/store/usePaymentStore';
import { useApprovalStore } from '../../src/store/useApprovalStore';
import { usePermissions } from '../../src/hooks/usePermissions';
import { formatINR } from '../../src/utils/format';
import { AnimatedCheckmark, usePressHaptics } from '../../src/components/motion';
import { AppText, Banner, Button, Card, DatePickerField, Input, PhotoUploadTile, ScreenHeader, SegmentedTabs, Select, Toast, } from '../../src/components/ui';
export default function ManagerRecordPaymentScreen() {
    const { tenantId: paramTenantId } = useLocalSearchParams();
    const router = useRouter();
    const { t } = useTranslation();
    const user = useAppStore((s) => s.user);
    const { tenants } = useTenantStore();
    const { addPayment } = usePaymentStore();
    const { createRequest } = useApprovalStore();
    const perms = usePermissions();
    const { triggerSuccess } = usePressHaptics();
    const assignedIds = user?.assignedPropertyIds ?? ['prop-homes', 'prop-center'];
    const assignedTenants = tenants.filter((ten) => assignedIds.includes(ten.propertyId));
    const initialTenant = assignedTenants.find((ten) => ten.id === paramTenantId) ?? assignedTenants[0];
    const [tenantId, setTenantId] = useState(initialTenant?.id ?? '');
    const selectedTenant = assignedTenants.find((ten) => ten.id === tenantId) ?? initialTenant;
    const [amount, setAmount] = useState(String(selectedTenant?.rent ?? 6000));
    const [paidDate, setPaidDate] = useState('2026-12-15');
    const [mode, setMode] = useState('UPI');
    const [receiptPhoto, setReceiptPhoto] = useState(undefined);
    const [notes, setNotes] = useState('');
    const [saving, setSaving] = useState(false);
    const [done, setDone] = useState(false);
    const [toastOpen, setToastOpen] = useState(false);
    const needsApproval = perms.recordPayment === 'needsApproval';
    const handleSave = async () => {
        if (!selectedTenant)
            return;
        setSaving(true);
        if (needsApproval) {
            await createRequest({
                type: 'edit_rent',
                requesterId: user?.id ?? 'user-mgr-1',
                requesterName: user?.name ?? 'Imran Khan (Manager)',
                propertyId: selectedTenant.propertyId,
                propertyName: selectedTenant.propertyName,
                tenantId: selectedTenant.id,
                beforePayload: { status: 'pending' },
                afterPayload: { status: 'paid', amount: Number(amount), mode },
                reason: notes || 'Manager recorded payment',
            });
        }
        else {
            await addPayment({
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
        }
        setSaving(false);
        setDone(true);
        triggerSuccess();
        setToastOpen(true);
    };
    const handleShareReceipt = async () => {
        if (!selectedTenant)
            return;
        const html = `<html><body style="font-family:sans-serif;padding:24px;"><h2>MANARA PROPERTIES Receipt</h2><p>Tenant: ${selectedTenant.name}</p><p>Amount: ${formatINR(Number(amount))}</p><p>Status: PAID</p></body></html>`;
        const { uri } = await Print.printToFileAsync({ html });
        if (await Sharing.isAvailableAsync()) {
            await Sharing.shareAsync(uri);
        }
        else {
            void Linking.openURL(`https://wa.me/?text=MANARA%20PROPERTIES%20Receipt%20${formatINR(Number(amount))}`);
        }
    };
    if (done) {
        return (<SafeAreaView style={styles.successRoot}>
        <Toast visible={toastOpen} message={needsApproval ? t('manager.requestSent') : t('admin.paymentSaved')} type="success" onHide={() => setToastOpen(false)}/>
        <AnimatedCheckmark size={72}/>
        <AppText variant="title" style={{ marginTop: spacing.md }}>
          {needsApproval ? t('manager.requestSent') : t('admin.paymentSaved')}
        </AppText>
        <View style={{ width: '100%', gap: spacing.sm, marginTop: spacing.lg }}>
          {!needsApproval ? (<Button title="Share Receipt" variant="success" leftIcon={<Share2 size={18} color="#fff"/>} onPress={() => void handleShareReceipt()}/>) : null}
          <Button title="Done" variant="secondary" onPress={() => router.back()}/>
        </View>
      </SafeAreaView>);
    }
    return (<SafeAreaView style={styles.root} edges={['top', 'bottom']}>
      <ScreenHeader title={t('admin.recordPayment')} onBack={() => router.back()}/>
      <ScrollView contentContainerStyle={styles.scroll} keyboardShouldPersistTaps="handled">
        {needsApproval ? <Banner message={t('common.approvalBanner')} variant="warning"/> : null}
        <Card>
          <Select label={t('nav.tenants')} value={tenantId} onChange={(id) => {
            setTenantId(id);
            const found = assignedTenants.find((x) => x.id === id);
            if (found)
                setAmount(String(found.rent));
        }} options={assignedTenants.map((ten) => ({
            label: ten.name,
            value: ten.id,
            subtitle: `${ten.propertyName} · Unit ${ten.unitNumber}`,
        }))}/>
          <Input label={t('admin.monthlyRent')} value={amount} onChangeText={setAmount} keyboardType="numeric"/>
          <DatePickerField label="Payment Date" value={paidDate} onChange={setPaidDate}/>
          <SegmentedTabs tabs={[
            { key: 'Cash', label: 'Cash' },
            { key: 'UPI', label: 'UPI' },
            { key: 'NEFT', label: 'Bank' },
        ]} activeKey={mode} onChange={(k) => setMode(k)}/>
          <View style={{ height: spacing.md }}/>
          <PhotoUploadTile uri={receiptPhoto} label="Receipt Photo" onPress={async () => {
            const res = await ImagePicker.launchImageLibraryAsync({ mediaTypes: ['images'], quality: 0.7 });
            if (!res.canceled && res.assets[0])
                setReceiptPhoto(res.assets[0].uri);
        }}/>
          <View style={{ height: spacing.sm }}/>
          <Input label={t('admin.notes')} value={notes} onChangeText={setNotes}/>
        </Card>
        <Button title={needsApproval ? t('common.sendForApproval') : t('common.save')} loading={saving} onPress={() => void handleSave()}/>
      </ScrollView>
    </SafeAreaView>);
}
const styles = StyleSheet.create({
    root: { flex: 1, backgroundColor: colors.background },
    scroll: { padding: spacing.md, gap: spacing.md, paddingBottom: 40 },
    successRoot: { flex: 1, backgroundColor: colors.background, justifyContent: 'center', alignItems: 'center', padding: spacing.xl },
});
