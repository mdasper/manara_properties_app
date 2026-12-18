import React, { useEffect, useState } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { Controller, useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import * as ImagePicker from 'expo-image-picker';
import { Image } from 'expo-image';
import { X } from 'lucide-react-native';
import { colors, radius, spacing } from '../../src/theme';
import { usePropertyStore } from '../../src/store/usePropertyStore';
import { useTenantStore } from '../../src/store/useTenantStore';
import { AnimatedCheckmark, PressableScale } from '../../src/components/motion';
import { AppText, Button, Card, Dialog, Input, PhotoUploadTile, ScreenHeader, SegmentedTabs, Select, Toast, Toggle, } from '../../src/components/ui';
import { PROPERTY_UNIT_TEMPLATES } from '../../src/components/ui/PropertyUnitsSection';
const schema = z.object({
    name: z.string().trim().min(2, 'Property name is required'),
    address: z.string().trim().min(4, 'Address is required'),
    areaSqFt: z.string().refine((v) => Number(v) > 0, 'Enter valid area'),
    monthlyRevenue: z.string().refine((v) => Number(v) >= 0, 'Enter valid rent'),
    depositTotal: z.string().refine((v) => Number(v) >= 0, 'Enter valid deposit'),
});
export default function PropertyFormScreen() {
    const { id } = useLocalSearchParams();
    const router = useRouter();
    const { t } = useTranslation();
    const { properties, addProperty, updateProperty } = usePropertyStore();
    const { tenants, fetchTenants, updateTenant } = useTenantStore();
    const existing = id ? properties.find((p) => p.id === id) : undefined;
    const isEdit = Boolean(existing);
    const [unitRows, setUnitRows] = useState([]);
    useEffect(() => {
        if (isEdit && tenants.length === 0) {
            void fetchTenants();
        }
    }, [isEdit, tenants.length, fetchTenants]);
    useEffect(() => {
        if (isEdit && existing) {
            const propTenants = tenants.filter((ten) => ten.propertyId === existing.id);
            const template = PROPERTY_UNIT_TEMPLATES[existing.id];
            if (template) {
                const overrides = existing.unitOverrides ?? {};
                setUnitRows(template.map((tpl) => {
                    const match = propTenants.find((t) => t.unitNumber === tpl.unitNumber);
                    const ov = overrides[tpl.unitNumber];
                    return {
                        id: match?.id ?? `tpl-${tpl.unitNumber}`,
                        tenantId: match?.id ?? null,
                        unitNumber: tpl.unitNumber,
                        type: tpl.type,
                        areaSqFt: ov?.areaSqFt ? String(ov.areaSqFt) : (match?.areaSqFt ? String(match.areaSqFt) : ''),
                        rent: String(ov?.rent ?? match?.rent ?? tpl.defaultRent ?? 0),
                    };
                }));
            }
            else {
                setUnitRows(propTenants.map((u) => ({
                    id: u.id,
                    tenantId: u.id,
                    unitNumber: u.unitNumber || 'Unit',
                    type: 'Unit',
                    areaSqFt: u.areaSqFt ? String(u.areaSqFt) : '',
                    rent: u.rent ? String(u.rent) : '0',
                })));
            }
        }
    }, [isEdit, existing?.id, tenants.length]);
    const [category, setCategory] = useState(existing?.category ?? 'mixed');
    const [managerId, setManagerId] = useState(existing?.managerId ?? 'user-mgr-1');
    const [isAvailable, setIsAvailable] = useState(existing?.isAvailable ?? true);
    const [photos, setPhotos] = useState(existing?.photos ?? ['https://images.unsplash.com/photo-1564013799919-ab600027ffc6?w=800']);
    const [saving, setSaving] = useState(false);
    const [savedSuccess, setSavedSuccess] = useState(false);
    const [unsavedOpen, setUnsavedOpen] = useState(false);
    const [toastOpen, setToastOpen] = useState(false);
    const { control, handleSubmit, setValue, formState: { errors, isDirty }, } = useForm({
        resolver: zodResolver(schema),
        defaultValues: {
            name: existing?.name ?? '',
            address: existing?.address ?? '',
            areaSqFt: existing?.areaSqFt ? String(existing.areaSqFt) : '',
            monthlyRevenue: existing?.monthlyRevenue ? String(existing.monthlyRevenue) : '',
            depositTotal: existing?.depositTotal ? String(existing.depositTotal) : '',
        },
    });
    const pickPhoto = async () => {
        const result = await ImagePicker.launchImageLibraryAsync({
            mediaTypes: ['images'],
            allowsMultipleSelection: true,
            quality: 0.7,
        });
        if (!result.canceled && result.assets.length > 0) {
            setPhotos((prev) => [...prev, ...result.assets.map((a) => a.uri)]);
        }
    };
    const removePhoto = (uri) => {
        setPhotos((prev) => prev.filter((p) => p !== uri));
    };
    const handleBack = () => {
        if (isDirty) {
            setUnsavedOpen(true);
        }
        else {
            router.back();
        }
    };
    const updateUnitRow = (unitId, field, val) => {
        setUnitRows((prev) => {
            const next = prev.map((u) => (u.id === unitId ? { ...u, [field]: val } : u));
            if (field === 'rent') {
                const totalRent = next.reduce((s, u) => s + (Number(u.rent) || 0), 0);
                setValue('monthlyRevenue', String(totalRent), { shouldDirty: true });
            }
            if (field === 'areaSqFt') {
                const totalArea = next.reduce((s, u) => s + (Number(u.areaSqFt) || 0), 0);
                if (totalArea > 0)
                    setValue('areaSqFt', String(totalArea), { shouldDirty: true });
            }
            return next;
        });
    };
    const onSubmit = async (values) => {
        setSaving(true);
        const payload = {
            name: values.name,
            category,
            address: values.address,
            area: 'Chennai',
            areaSqFt: Number(values.areaSqFt),
            imageUrl: photos[0] ?? 'https://images.unsplash.com/photo-1564013799919-ab600027ffc6?w=800',
            photos,
            totalUnits: existing?.totalUnits ?? 1,
            occupiedUnits: existing?.occupiedUnits ?? (isAvailable ? 0 : 1),
            vacantUnits: existing?.vacantUnits ?? (isAvailable ? 1 : 0),
            monthlyRevenue: Number(values.monthlyRevenue),
            depositTotal: Number(values.depositTotal),
            status: 'active',
            isAvailable,
            vacantSince: isAvailable ? existing?.vacantSince ?? '2026-12-15' : undefined,
            managerId,
        };
        if (isEdit && existing) {
            const unitOverrides = {};
            for (const u of unitRows) {
                unitOverrides[u.unitNumber] = {
                    rent: Number(u.rent) || 0,
                    ...(u.areaSqFt ? { areaSqFt: Number(u.areaSqFt) || 0 } : {}),
                };
            }
            await updateProperty(existing.id, { ...payload, unitOverrides });
            for (const u of unitRows) {
                if (u.tenantId) {
                    await updateTenant(u.tenantId, {
                        rent: Number(u.rent) || 0,
                        ...(u.areaSqFt ? { areaSqFt: Number(u.areaSqFt) || 0 } : {}),
                    });
                }
            }
        }
        else {
            await addProperty(payload);
        }
        setSaving(false);
        setSavedSuccess(true);
        setToastOpen(true);
        setTimeout(() => router.back(), 800);
    };
    return (<SafeAreaView style={styles.root} edges={['top', 'bottom']}>
      <Toast visible={toastOpen} message={t('admin.propertySaved')} type="success" onHide={() => setToastOpen(false)}/>

      <ScreenHeader title={isEdit ? t('admin.editProperty') : t('admin.addProperty')} onBack={handleBack}/>

      <ScrollView contentContainerStyle={styles.scroll} keyboardShouldPersistTaps="handled">
        {/* Photos */}
        <Card>
          <AppText variant="caption" weight="semibold" color={colors.textSecondary} style={{ marginBottom: 8 }}>
            Photos
          </AppText>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 10 }}>
            {photos.map((uri) => (<View key={uri} style={styles.photoWrap}>
                <Image source={{ uri }} style={styles.photo} contentFit="cover"/>
                <PressableScale onPress={() => removePhoto(uri)} style={styles.removeBtn}>
                  <X size={12} color="#fff"/>
                </PressableScale>
              </View>))}
            <PhotoUploadTile label="Add" onPress={pickPhoto}/>
          </ScrollView>
        </Card>

        {/* Details */}
        <Card>
          <Controller control={control} name="name" render={({ field: { value, onChange } }) => (<Input label={t('admin.propertyName')} value={value} onChangeText={onChange} error={errors.name?.message}/>)}/>

          <AppText variant="caption" weight="semibold" color={colors.textSecondary} style={{ marginBottom: 6 }}>
            {t('admin.propertyType')}
          </AppText>
          <SegmentedTabs tabs={[
            { key: 'mixed', label: 'House / Mixed' },
            { key: 'commercial', label: 'Shop' },
            { key: 'apartment', label: 'Apartment' },
        ]} activeKey={category} onChange={(k) => setCategory(k)}/>

          <View style={{ height: spacing.md }}/>

          <Controller control={control} name="address" render={({ field: { value, onChange } }) => (<Input label={t('admin.address')} value={value} onChangeText={onChange} error={errors.address?.message}/>)}/>

          <Controller control={control} name="areaSqFt" render={({ field: { value, onChange } }) => (<Input label={t('admin.areaSqFt')} value={value} onChangeText={onChange} keyboardType="numeric" error={errors.areaSqFt?.message}/>)}/>

          <Controller control={control} name="monthlyRevenue" render={({ field: { value, onChange } }) => (<Input label={t('admin.monthlyRent')} value={value} onChangeText={onChange} keyboardType="numeric" error={errors.monthlyRevenue?.message}/>)}/>

          <Controller control={control} name="depositTotal" render={({ field: { value, onChange } }) => (<Input label={t('admin.deposit')} value={value} onChangeText={onChange} keyboardType="numeric" error={errors.depositTotal?.message}/>)}/>

          <Select label={t('admin.assignManager')} value={managerId} onChange={setManagerId} options={[
            { label: 'Imran Khan (Manager)', value: 'user-mgr-1', subtitle: 'MANARA HOMES & CENTER' },
            { label: 'Salman Farook (Manager)', value: 'user-mgr-2', subtitle: 'GRANDEUR GOLD' },
        ]}/>

          <View style={styles.toggleRow}>
            <AppText variant="body" weight="semibold">
              {t('admin.availability')}
            </AppText>
            <Toggle value={isAvailable} onValueChange={setIsAvailable}/>
          </View>
        </Card>

        {isEdit && unitRows.length > 0 ? (<Card>
            <AppText variant="heading" style={{ marginBottom: 4 }}>
              Units (Area & Rent)
            </AppText>
            <AppText variant="caption" color={colors.textSecondary} style={{ marginBottom: spacing.sm }}>
              Editing unit values automatically updates the property totals above.
            </AppText>
            {unitRows.map((u) => (<View key={u.id} style={{ paddingVertical: 8, borderTopWidth: 1, borderTopColor: colors.borderLight }}>
                <AppText variant="body" weight="semibold" style={{ marginBottom: 6 }}>
                  Unit {u.unitNumber}
                </AppText>
                <View style={{ flexDirection: 'row', gap: 10 }}>
                  <View style={{ flex: 1 }}>
                    <Input label="Area (sq.ft)" value={u.areaSqFt} onChangeText={(v) => updateUnitRow(u.id, 'areaSqFt', v)} keyboardType="numeric"/>
                  </View>
                  <View style={{ flex: 1 }}>
                    <Input label="Rent (₹)" value={u.rent} onChangeText={(v) => updateUnitRow(u.id, 'rent', v)} keyboardType="numeric"/>
                  </View>
                </View>
              </View>))}
          </Card>) : null}

        {savedSuccess ? (<View style={{ alignItems: 'center', paddingVertical: spacing.md }}>
            <AnimatedCheckmark size={52}/>
          </View>) : null}
      </ScrollView>

      {/* Sticky Bottom Bar */}
      <View style={styles.bottomBar}>
        <Button title={t('common.cancel')} variant="secondary" onPress={handleBack} style={{ flex: 1 }}/>
        <Button title={t('common.save')} variant="primary" loading={saving} onPress={handleSubmit(onSubmit)} style={{ flex: 1 }}/>
      </View>

      <Dialog visible={unsavedOpen} title={t('admin.unsavedTitle')} message={t('admin.unsavedMsg')} destructive confirmLabel={t('admin.discard')} cancelLabel={t('common.cancel')} onCancel={() => setUnsavedOpen(false)} onConfirm={() => {
            setUnsavedOpen(false);
            router.back();
        }}/>
    </SafeAreaView>);
}
const styles = StyleSheet.create({
    root: { flex: 1, backgroundColor: colors.background },
    scroll: { padding: spacing.md, gap: spacing.md, paddingBottom: 100 },
    photoWrap: { width: 104, height: 104, borderRadius: radius.lg, overflow: 'hidden', position: 'relative' },
    photo: { width: '100%', height: '100%' },
    removeBtn: {
        position: 'absolute',
        top: 6,
        right: 6,
        width: 22,
        height: 22,
        borderRadius: 11,
        backgroundColor: 'rgba(15,23,42,0.75)',
        alignItems: 'center',
        justifyContent: 'center',
    },
    toggleRow: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        marginTop: spacing.xs,
    },
    bottomBar: {
        flexDirection: 'row',
        gap: spacing.sm,
        padding: spacing.md,
        backgroundColor: colors.surface,
        borderTopWidth: 1,
        borderTopColor: colors.border,
    },
});
