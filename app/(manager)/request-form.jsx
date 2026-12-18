import React, { useState } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useTranslation } from 'react-i18next';
import * as DocumentPicker from 'expo-document-picker';
import { colors, radius, spacing } from '../../src/theme';
import { useAppStore } from '../../src/store/useAppStore';
import { useApprovalStore } from '../../src/store/useApprovalStore';
import { usePropertyStore } from '../../src/store/usePropertyStore';
import { useTenantStore } from '../../src/store/useTenantStore';
import { AnimatedCheckmark, usePressHaptics } from '../../src/components/motion';
import { AppText, Banner, Button, Card, DatePickerField, Input, PhotoUploadTile, ScreenHeader, Select, Toast, } from '../../src/components/ui';
export default function ManagerRequestFormScreen() {
    const { type = 'add_tenant', tenantId, propertyId: paramPropId } = useLocalSearchParams();
    const router = useRouter();
    const { t } = useTranslation();
    const user = useAppStore((s) => s.user);
    const { createRequest } = useApprovalStore();
    const { properties } = usePropertyStore();
    const { tenants } = useTenantStore();
    const { triggerSuccess } = usePressHaptics();
    const assignedIds = user?.assignedPropertyIds ?? ['prop-homes', 'prop-center'];
    const assignedProps = properties.filter((p) => assignedIds.includes(p.id));
    const targetTenant = tenants.find((ten) => ten.id === tenantId);
    const targetProp = properties.find((p) => p.id === (paramPropId ?? targetTenant?.propertyId ?? assignedProps[0]?.id));
    // M6 Add Tenant state
    const [name, setName] = useState('');
    const [phone, setPhone] = useState('');
    const [email, setEmail] = useState('');
    const [idProof, setIdProof] = useState(undefined);
    const [selectedPropId, setSelectedPropId] = useState(targetProp?.id ?? 'prop-homes');
    const [moveDate, setMoveDate] = useState('2026-12-15');
    const [rent, setRent] = useState(String(targetTenant?.rent ?? 6000));
    const [deposit, setDeposit] = useState(String(targetTenant?.deposit ?? 12000));
    // M7 Remove Tenant state
    const [removeReason, setRemoveReason] = useState('Lease ended');
    const [notes, setNotes] = useState('');
    // M8 Edit Details state
    const [editAddress, setEditAddress] = useState(targetProp?.address ?? '');
    const [reason, setReason] = useState('');
    const [submitting, setSubmitting] = useState(false);
    const [sent, setSent] = useState(false);
    const [toastOpen, setToastOpen] = useState(false);
    const rentChanged = type === 'edit_rent' && Number(rent) !== (targetTenant?.rent ?? 0);
    const addressChanged = type === 'edit_details' && editAddress.trim() !== (targetProp?.address ?? '');
    const hasChanges = type === 'add_tenant' || type === 'remove_tenant' || rentChanged || addressChanged;
    const canSubmit = reason.trim().length >= 3 && hasChanges && !submitting;
    const handleSend = async () => {
        if (!canSubmit)
            return;
        setSubmitting(true);
        const prop = properties.find((p) => p.id === selectedPropId) ?? targetProp;
        let beforePayload = {};
        let afterPayload = {};
        if (type === 'add_tenant') {
            beforePayload = { status: 'vacant' };
            afterPayload = { name, phone, email, rent: Number(rent), deposit: Number(deposit), moveInDate: moveDate };
        }
        else if (type === 'remove_tenant' && targetTenant) {
            beforePayload = { tenant: targetTenant.name, unit: targetTenant.unitNumber, status: 'occupied' };
            afterPayload = { tenant: 'VACANT', unit: targetTenant.unitNumber, moveOutDate: moveDate, reason: removeReason };
        }
        else if (type === 'edit_rent' && targetTenant) {
            beforePayload = { tenant: targetTenant.name, rent: targetTenant.rent };
            afterPayload = { tenant: targetTenant.name, rent: Number(rent) };
        }
        else if (type === 'edit_details' && targetProp) {
            beforePayload = { address: targetProp.address };
            afterPayload = { address: editAddress.trim() };
        }
        await createRequest({
            type,
            requesterId: user?.id ?? 'user-mgr-1',
            requesterName: user?.name ?? 'Imran Khan (Manager)',
            propertyId: prop?.id ?? 'prop-homes',
            propertyName: prop?.name ?? 'MANARA HOMES',
            tenantId: targetTenant?.id,
            beforePayload,
            afterPayload,
            reason: type === 'remove_tenant' ? `${removeReason}${notes ? ` - ${notes}` : ''}` : reason.trim(),
        });
        setSubmitting(false);
        setSent(true);
        triggerSuccess();
        setToastOpen(true);
    };
    if (sent) {
        return (<SafeAreaView style={styles.successRoot}>
        <Toast visible={toastOpen} message={t('manager.requestSent')} type="success" onHide={() => setToastOpen(false)}/>
        <AnimatedCheckmark size={72}/>
        <AppText variant="title" style={{ marginTop: spacing.md, textAlign: 'center' }}>
          {t('manager.requestSent')}
        </AppText>
        <AppText variant="small" color={colors.textSecondary} style={{ marginTop: 6, textAlign: 'center' }}>
          Admin will review your request shortly.
        </AppText>
        <View style={{ width: '100%', gap: spacing.sm, marginTop: spacing.xl }}>
          <Button title="View My Requests" onPress={() => router.replace('/(manager)')}/>
          <Button title="Back Home" variant="secondary" onPress={() => router.replace('/(manager)')}/>
        </View>
      </SafeAreaView>);
    }
    const titleMap = {
        add_tenant: 'Request Add Tenant',
        remove_tenant: 'Request Remove Tenant',
        edit_rent: 'Request Edit Rent',
        edit_details: 'Request Edit Details',
    };
    return (<SafeAreaView style={styles.root} edges={['top', 'bottom']}>
      <ScreenHeader title={titleMap[type]} onBack={() => router.back()}/>

      <ScrollView contentContainerStyle={styles.scroll} keyboardShouldPersistTaps="handled">
        <Banner message={t('common.approvalBanner')} variant="warning"/>

        {type === 'add_tenant' && (<Card>
            <Input label="Full Name" value={name} onChangeText={setName}/>
            <Input label="Phone" value={phone} onChangeText={setPhone} keyboardType="phone-pad"/>
            <Input label={t('auth.email')} value={email} onChangeText={setEmail} autoCapitalize="none"/>
            <PhotoUploadTile uri={idProof} label={t('admin.idProof')} onPress={async () => {
                const res = await DocumentPicker.getDocumentAsync({ type: ['image/*', 'application/pdf'] });
                if (!res.canceled && res.assets[0])
                    setIdProof(res.assets[0].uri);
            }}/>
            <View style={{ height: spacing.sm }}/>
            <Select label={t('manager.assignedProperties')} value={selectedPropId} onChange={setSelectedPropId} options={assignedProps.map((p) => ({ label: p.name, value: p.id }))}/>
            <DatePickerField label={t('admin.moveInDate')} value={moveDate} onChange={setMoveDate}/>
            <Input label={t('admin.monthlyRent')} value={rent} onChangeText={setRent} keyboardType="numeric"/>
            <Input label={t('admin.deposit')} value={deposit} onChangeText={setDeposit} keyboardType="numeric"/>
          </Card>)}

        {type === 'remove_tenant' && targetTenant && (<>
            <Card>
              <AppText variant="heading">{targetTenant.name}</AppText>
              <AppText variant="small" color={colors.textSecondary}>
                {targetTenant.propertyName} · Unit {targetTenant.unitNumber}
              </AppText>
            </Card>
            <View style={styles.dangerBanner}>
              <AppText variant="small" weight="semibold" color={colors.danger}>
                ⚠️ Removing a tenant will vacate the unit
              </AppText>
            </View>
            <Card>
              <Select label="Removal Reason" value={removeReason} onChange={setRemoveReason} options={[
                { label: 'Lease ended', value: 'Lease ended' },
                { label: 'Non-payment', value: 'Non-payment' },
                { label: 'Tenant request', value: 'Tenant request' },
                { label: 'Other', value: 'Other' },
            ]}/>
              <DatePickerField label="Move-out Date" value={moveDate} onChange={setMoveDate}/>
              <Input label={t('admin.notes')} value={notes} onChangeText={setNotes}/>
            </Card>
          </>)}

        {(type === 'edit_rent' || type === 'edit_details') && (<>
            <Card>
              {type === 'edit_rent' ? (<View style={rentChanged ? styles.changedField : undefined}>
                  {rentChanged ? <AppText variant="caption" weight="bold" color={colors.warning}>CHANGED</AppText> : null}
                  <Input label={t('admin.monthlyRent')} value={rent} onChangeText={setRent} keyboardType="numeric"/>
                </View>) : (<View style={addressChanged ? styles.changedField : undefined}>
                  {addressChanged ? <AppText variant="caption" weight="bold" color={colors.warning}>CHANGED</AppText> : null}
                  <Input label={t('admin.address')} value={editAddress} onChangeText={setEditAddress}/>
                </View>)}
            </Card>

            {hasChanges ? (<Card>
                <AppText variant="caption" weight="bold" color={colors.textSecondary} style={{ marginBottom: 6 }}>
                  LIVE BEFORE VS AFTER PREVIEW
                </AppText>
                <AppText variant="small" color={colors.danger} style={{ textDecorationLine: 'line-through' }}>
                  Before: {type === 'edit_rent' ? targetTenant?.rent : targetProp?.address}
                </AppText>
                <AppText variant="small" weight="bold" color={colors.success}>
                  After: {type === 'edit_rent' ? rent : editAddress}
                </AppText>
              </Card>) : null}
          </>)}

        <Card>
          <Input label="Reason for Admin *" placeholder="Explain why this change is needed" value={reason} onChangeText={setReason}/>
        </Card>

        <Button title={t('common.sendForApproval')} loading={submitting} disabled={!canSubmit} onPress={() => void handleSend()}/>
      </ScrollView>
    </SafeAreaView>);
}
const styles = StyleSheet.create({
    root: { flex: 1, backgroundColor: colors.background },
    scroll: { padding: spacing.md, gap: spacing.md, paddingBottom: 40 },
    successRoot: { flex: 1, backgroundColor: colors.background, justifyContent: 'center', alignItems: 'center', padding: spacing.xl },
    dangerBanner: { padding: spacing.sm, borderRadius: radius.md, backgroundColor: colors.dangerTint, borderWidth: 1, borderColor: colors.danger },
    changedField: { borderLeftWidth: 3, borderLeftColor: colors.warning, paddingLeft: spacing.xs },
});
