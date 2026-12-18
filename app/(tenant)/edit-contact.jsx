import React, { useState } from 'react';
import { ScrollView, StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { colors, spacing } from '../../src/theme';
import { useAppStore } from '../../src/store/useAppStore';
import { useTenantStore } from '../../src/store/useTenantStore';
import { usePressHaptics } from '../../src/components/motion';
import { AppText, Button, Card, Input, ScreenHeader, Toast, } from '../../src/components/ui';
export default function TenantEditContactScreen() {
    const { t } = useTranslation();
    const router = useRouter();
    const user = useAppStore((s) => s.user);
    const { tenants, updateTenant } = useTenantStore();
    const { triggerSuccess, triggerError } = usePressHaptics();
    const tenant = tenants.find((ten) => ten.id === (user?.tenantId ?? 'ten-sbi')) ?? tenants[0];
    const [phone, setPhone] = useState(tenant?.phone ?? '');
    const [emergencyPhone, setEmergencyPhone] = useState(tenant?.emergencyContactPhone ?? '');
    const [otpStep, setOtpStep] = useState(false);
    const [otp, setOtp] = useState('');
    const [toast, setToast] = useState({
        visible: false,
        message: '',
        type: 'success',
    });
    const handleSave = async () => {
        if (!otpStep) {
            setOtpStep(true);
            return;
        }
        if (otp.trim() !== '123456') {
            triggerError();
            setToast({ visible: true, message: 'Invalid OTP. Use demo OTP 123456', type: 'error' });
            return;
        }
        if (tenant) {
            await updateTenant(tenant.id, { phone, emergencyContactPhone: emergencyPhone });
        }
        triggerSuccess();
        setToast({ visible: true, message: 'Contact details updated!', type: 'success' });
        setTimeout(() => router.back(), 700);
    };
    return (<SafeAreaView style={styles.root} edges={['top', 'bottom']}>
      <Toast visible={toast.visible} message={toast.message} type={toast.type} onHide={() => setToast((p) => ({ ...p, visible: false }))}/>

      <ScreenHeader title="Edit Contact Details" onBack={() => router.back()}/>

      <ScrollView contentContainerStyle={styles.scroll} keyboardShouldPersistTaps="handled">
        <Card>
          <Input label="Phone Number" value={phone} onChangeText={setPhone} keyboardType="phone-pad"/>
          <Input label="Emergency Contact Phone" value={emergencyPhone} onChangeText={setEmergencyPhone} keyboardType="phone-pad"/>

          {otpStep ? (<>
              <AppText variant="small" color={colors.primary} style={{ marginBottom: 6 }}>
                Enter 6-digit OTP (Demo: 123456)
              </AppText>
              <Input label="OTP Code" value={otp} onChangeText={setOtp} keyboardType="numeric" maxLength={6} placeholder="123456"/>
            </>) : null}
        </Card>

        <Button title={otpStep ? t('common.save') : 'Verify with OTP'} onPress={() => void handleSave()} style={{ minHeight: 54 }}/>
      </ScrollView>
    </SafeAreaView>);
}
const styles = StyleSheet.create({
    root: { flex: 1, backgroundColor: colors.background },
    scroll: { padding: spacing.md, gap: spacing.md },
});
