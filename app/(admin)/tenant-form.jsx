import React, { useState } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { Controller, useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import * as ImagePicker from 'expo-image-picker';
import * as DocumentPicker from 'expo-document-picker';
import Animated, { useAnimatedStyle, withTiming } from 'react-native-reanimated';
import { colors, radius, spacing } from '../../src/theme';
import { useTenantStore } from '../../src/store/useTenantStore';
import { usePropertyStore } from '../../src/store/usePropertyStore';
import { AnimatedCheckmark } from '../../src/components/motion';
import { AppText, Button, Card, DatePickerField, Input, PhotoUploadTile, ScreenHeader, Select, Toast, } from '../../src/components/ui';
const schema = z.object({
    name: z.string().trim().min(2, 'Name is required'),
    phone: z.string().trim().min(8, 'Phone is required'),
    email: z.string().trim().email('Valid email required'),
    emergencyContactName: z.string().optional(),
    emergencyContactPhone: z.string().optional(),
    unitNumber: z.string().trim().min(1, 'Unit is required'),
    rent: z.string().refine((v) => Number(v) > 0, 'Valid rent required'),
    deposit: z.string().refine((v) => Number(v) >= 0, 'Valid deposit required'),
});
export default function TenantFormScreen() {
    const { id } = useLocalSearchParams();
    const router = useRouter();
    const { t } = useTranslation();
    const { tenants, addTenant, updateTenant } = useTenantStore();
    const { properties } = usePropertyStore();
    const existing = id ? tenants.find((ten) => ten.id === id) : undefined;
    const isEdit = Boolean(existing);
    const [photoUrl, setPhotoUrl] = useState(existing?.photoUrl);
    const [idProofUri, setIdProofUri] = useState(existing?.idProofUri);
    const [propertyId, setPropertyId] = useState(existing?.propertyId ?? 'prop-homes');
    const [moveInDate, setMoveInDate] = useState(existing?.moveInDate ?? '2026-12-05');
    const [saving, setSaving] = useState(false);
    const [savedSuccess, setSavedSuccess] = useState(false);
    const [toastOpen, setToastOpen] = useState(false);
    const { control, watch, handleSubmit, formState: { errors }, } = useForm({
        resolver: zodResolver(schema),
        defaultValues: {
            name: existing?.name ?? '',
            phone: existing?.phone ?? '',
            email: existing?.email ?? '',
            emergencyContactName: existing?.emergencyContactName ?? '',
            emergencyContactPhone: existing?.emergencyContactPhone ?? '',
            unitNumber: existing?.unitNumber ?? 'F1',
            rent: String(existing?.rent ?? 6000),
            deposit: String(existing?.deposit ?? 12000),
        },
    });
    const watched = watch();
    const filledCount = [
        watched.name,
        watched.phone,
        watched.email,
        watched.unitNumber,
        watched.rent,
    ].filter((v) => String(v ?? '').trim().length > 0).length;
    const progressRatio = filledCount / 5;
    const progressStyle = useAnimatedStyle(() => ({
        width: `${withTiming(progressRatio * 100, { duration: 250 })}%`,
    }));
    const pickPhoto = async () => {
        const res = await ImagePicker.launchImageLibraryAsync({
            mediaTypes: ['images'],
            quality: 0.7,
        });
        if (!res.canceled && res.assets[0]) {
            setPhotoUrl(res.assets[0].uri);
        }
    };
    const pickIdProof = async () => {
        const res = await DocumentPicker.getDocumentAsync({
            type: ['image/*', 'application/pdf'],
        });
        if (!res.canceled && res.assets[0]) {
            setIdProofUri(res.assets[0].uri);
        }
    };
    const onSubmit = async (values) => {
        setSaving(true);
        const prop = properties.find((p) => p.id === propertyId);
        const payload = {
            name: values.name,
            phone: values.phone,
            email: values.email,
            photoUrl,
            idProofUri,
            emergencyContactName: values.emergencyContactName,
            emergencyContactPhone: values.emergencyContactPhone,
            moveInDate,
            propertyId,
            propertyName: prop?.name ?? 'MANARA HOMES',
            unitId: existing?.unitId ?? `unit-${Date.now()}`,
            unitNumber: values.unitNumber,
            rent: Number(values.rent),
            deposit: Number(values.deposit),
            status: 'active',
        };
        if (isEdit && existing) {
            await updateTenant(existing.id, payload);
        }
        else {
            await addTenant(payload);
        }
        setSaving(false);
        setSavedSuccess(true);
        setToastOpen(true);
        setTimeout(() => router.back(), 750);
    };
    return (<SafeAreaView style={styles.root} edges={['top', 'bottom']}>
      <Toast visible={toastOpen} message={t('admin.tenantSaved')} type="success" onHide={() => setToastOpen(false)}/>

      <ScreenHeader title={isEdit ? t('admin.editTenant') : t('admin.addTenant')} onBack={() => router.back()}/>

      {/* Sticky Progress Indicator */}
      <View style={styles.progressTrack}>
        <Animated.View style={[styles.progressFill, progressStyle]}/>
      </View>

      <ScrollView contentContainerStyle={styles.scroll} keyboardShouldPersistTaps="handled">
        <Card style={{ gap: spacing.xs }}>
          <View style={styles.uploadsRow}>
            <PhotoUploadTile uri={photoUrl} label="Photo" onPress={pickPhoto}/>
            <PhotoUploadTile uri={idProofUri} label={t('admin.idProof')} onPress={pickIdProof}/>
          </View>

          <Controller control={control} name="name" render={({ field: { value, onChange } }) => (<Input label="Full Name" value={value} onChangeText={onChange} error={errors.name?.message}/>)}/>
          <Controller control={control} name="phone" render={({ field: { value, onChange } }) => (<Input label="Phone" value={value} onChangeText={onChange} keyboardType="phone-pad" error={errors.phone?.message}/>)}/>
          <Controller control={control} name="email" render={({ field: { value, onChange } }) => (<Input label={t('auth.email')} value={value} onChangeText={onChange} autoCapitalize="none" error={errors.email?.message}/>)}/>
        </Card>

        <Card>
          <AppText variant="heading" style={{ marginBottom: spacing.sm }}>
            {t('admin.emergencyContact')}
          </AppText>
          <Controller control={control} name="emergencyContactName" render={({ field: { value, onChange } }) => (<Input label="Contact Name" value={value ?? ''} onChangeText={onChange}/>)}/>
          <Controller control={control} name="emergencyContactPhone" render={({ field: { value, onChange } }) => (<Input label="Contact Phone" value={value ?? ''} onChangeText={onChange} keyboardType="phone-pad"/>)}/>
        </Card>

        <Card>
          <Select label={t('admin.properties')} value={propertyId} onChange={setPropertyId} options={properties.map((p) => ({
            label: p.name,
            value: p.id,
            subtitle: `${p.vacantUnits} ${t('common.vacant')}`,
        }))}/>
          <Controller control={control} name="unitNumber" render={({ field: { value, onChange } }) => (<Input label="Unit Number" value={value} onChangeText={onChange} error={errors.unitNumber?.message}/>)}/>
          <DatePickerField label={t('admin.moveInDate')} value={moveInDate} onChange={setMoveInDate}/>
          <Controller control={control} name="rent" render={({ field: { value, onChange } }) => (<Input label={t('admin.monthlyRent')} value={value} onChangeText={onChange} keyboardType="numeric" error={errors.rent?.message}/>)}/>
          <Controller control={control} name="deposit" render={({ field: { value, onChange } }) => (<Input label={t('admin.deposit')} value={value} onChangeText={onChange} keyboardType="numeric" error={errors.deposit?.message}/>)}/>
        </Card>

        {savedSuccess ? (<View style={{ alignItems: 'center', paddingVertical: spacing.sm }}>
            <AnimatedCheckmark size={48}/>
          </View>) : null}

        <Button title={t('common.save')} loading={saving} onPress={handleSubmit(onSubmit)}/>
      </ScrollView>
    </SafeAreaView>);
}
const styles = StyleSheet.create({
    root: { flex: 1, backgroundColor: colors.background },
    progressTrack: { height: 4, backgroundColor: colors.borderLight, width: '100%' },
    progressFill: { height: 4, backgroundColor: colors.primary, borderRadius: radius.full },
    scroll: { padding: spacing.md, gap: spacing.md, paddingBottom: 40 },
    uploadsRow: { flexDirection: 'row', gap: spacing.md, marginBottom: spacing.sm },
});
