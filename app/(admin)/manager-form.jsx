import React, { useState } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { Image } from 'expo-image';
import { Check, Lock } from 'lucide-react-native';
import Animated, { FadeIn, FadeOut, LinearTransition } from 'react-native-reanimated';
import { colors, radius, spacing } from '../../src/theme';
import { useManagerStore } from '../../src/store/useManagerStore';
import { usePropertyStore } from '../../src/store/usePropertyStore';
import { AnimatedCheckmark, PressableScale } from '../../src/components/motion';
import { AppText, Button, Card, Input, ScreenHeader, Toast, Toggle, } from '../../src/components/ui';
const DEFAULT_PERMS = {
    addTenant: { enabled: true, needsApproval: true },
    removeTenant: { enabled: true, needsApproval: true },
    recordPayment: { enabled: true, needsApproval: false },
    updateMaintenance: { enabled: true, needsApproval: false },
};
const PERM_GROUPS = [
    {
        title: 'Tenants & Leases',
        items: [
            { key: 'addTenant', label: 'Add tenant' },
            { key: 'removeTenant', label: 'Remove tenant' },
        ],
    },
    {
        title: 'Payments & Maintenance',
        items: [
            { key: 'recordPayment', label: 'Record payment' },
            { key: 'updateMaintenance', label: 'Update maintenance' },
        ],
    },
];
const LOCKED_PERMS = [
    { key: 'deleteProperty', label: 'Delete property', reason: 'Admin-only: prevents accidental property removal.' },
    { key: 'manageManagers', label: 'Manage other managers', reason: 'Admin-only: only admins can grant or revoke access.' },
];
export default function ManagerFormScreen() {
    const { id } = useLocalSearchParams();
    const router = useRouter();
    const { t } = useTranslation();
    const { managers, addManager, updateManager } = useManagerStore();
    const { properties } = usePropertyStore();
    const existing = id ? managers.find((m) => m.id === id) : undefined;
    const isEdit = Boolean(existing);
    const [name, setName] = useState(existing?.name ?? '');
    const [phone, setPhone] = useState(existing?.phone ?? '');
    const [email, setEmail] = useState(existing?.email ?? '');
    const [assignedIds, setAssignedIds] = useState(existing?.assignedPropertyIds ?? ['prop-homes']);
    const [perms, setPerms] = useState(existing?.permissions ?? DEFAULT_PERMS);
    const [saving, setSaving] = useState(false);
    const [savedSuccess, setSavedSuccess] = useState(false);
    const [toastOpen, setToastOpen] = useState(false);
    const toggleProperty = (pid) => {
        setAssignedIds((prev) => prev.includes(pid) ? prev.filter((x) => x !== pid) : [...prev, pid]);
    };
    const updatePerm = (key, patch) => {
        setPerms((prev) => ({
            ...prev,
            [key]: { ...prev[key], ...patch },
        }));
    };
    const handleSave = async () => {
        if (!name.trim() || !phone.trim() || !email.trim())
            return;
        setSaving(true);
        const payload = {
            name: name.trim(),
            phone: phone.trim(),
            email: email.trim(),
            assignedPropertyIds: assignedIds,
            active: existing?.active ?? true,
            permissions: perms,
        };
        if (isEdit && existing) {
            await updateManager(existing.id, payload);
        }
        else {
            await addManager(payload);
        }
        setSaving(false);
        setSavedSuccess(true);
        setToastOpen(true);
        setTimeout(() => router.back(), 750);
    };
    return (<SafeAreaView style={styles.root} edges={['top', 'bottom']}>
      <Toast visible={toastOpen} message={t('admin.managerSaved')} type="success" onHide={() => setToastOpen(false)}/>

      <ScreenHeader title={isEdit ? t('admin.editManager') : t('admin.addManager')} onBack={() => router.back()}/>

      <ScrollView contentContainerStyle={styles.scroll} keyboardShouldPersistTaps="handled">
        <Card>
          <Input label="Name" value={name} onChangeText={setName}/>
          <Input label="Phone" value={phone} onChangeText={setPhone} keyboardType="phone-pad"/>
          <Input label={t('auth.email')} value={email} onChangeText={setEmail} autoCapitalize="none"/>
        </Card>

        <Card>
          <AppText variant="heading" style={{ marginBottom: spacing.sm }}>
            {t('manager.assignedProperties')}
          </AppText>
          <View style={{ gap: spacing.xs }}>
            {properties.map((prop) => {
            const selected = assignedIds.includes(prop.id);
            return (<PressableScale key={prop.id} onPress={() => toggleProperty(prop.id)} style={[
                    styles.propCard,
                    selected ? { borderColor: colors.primary, backgroundColor: colors.primaryTint } : {},
                ]}>
                  <Image source={{ uri: prop.imageUrl }} style={styles.propThumb} contentFit="cover"/>
                  <AppText variant="body" weight="semibold" style={{ flex: 1 }}>
                    {prop.name}
                  </AppText>
                  <View style={[styles.tickBox, selected && styles.tickBoxActive]}>
                    {selected ? <Check size={14} color="#fff"/> : null}
                  </View>
                </PressableScale>);
        })}
          </View>
        </Card>

        <Card>
          <AppText variant="heading" style={{ marginBottom: spacing.sm }}>
            {t('admin.permissions')}
          </AppText>
          <View style={{ gap: spacing.lg }}>
            {PERM_GROUPS.map((group) => (<View key={group.title} style={{ gap: spacing.sm }}>
                <AppText variant="caption" weight="semibold" color={colors.textMuted} style={styles.groupLabel}>
                  {group.title.toUpperCase()}
                </AppText>
                {group.items.map(({ key, label }) => {
                    const rule = perms[key];
                    const summary = !rule.enabled
                        ? 'Blocked'
                        : rule.needsApproval
                            ? `${label} (${t('admin.needsApproval').toLowerCase()})`
                            : `${label} (allowed directly)`;
                    return (<Animated.View key={key} layout={LinearTransition.springify()} style={styles.permRow}>
                      <View style={styles.permTop}>
                        <View style={{ flex: 1 }}>
                          <AppText variant="body" weight="semibold">{label}</AppText>
                          <AppText variant="caption" color={colors.textSecondary}>
                            {summary}
                          </AppText>
                        </View>
                        <Toggle value={rule.enabled} onValueChange={(v) => updatePerm(key, { enabled: v })}/>
                      </View>
                      {rule.enabled ? (<Animated.View entering={FadeIn.duration(180)} exiting={FadeOut.duration(140)} style={styles.permSub}>
                          <AppText variant="small" color={colors.textSecondary}>
                            {t('admin.needsApproval')}
                          </AppText>
                          <Toggle value={rule.needsApproval} onValueChange={(v) => updatePerm(key, { needsApproval: v })}/>
                        </Animated.View>) : null}
                    </Animated.View>);
                })}
              </View>))}

            <View style={{ gap: spacing.sm }}>
              <AppText variant="caption" weight="semibold" color={colors.textMuted} style={styles.groupLabel}>
                ADMIN-ONLY (LOCKED)
              </AppText>
              {LOCKED_PERMS.map((item) => (<View key={item.key} style={[styles.permRow, styles.lockedRow]}>
                  <View style={styles.permTop}>
                    <View style={{ flex: 1, gap: 2 }}>
                      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
                        <Lock size={14} color={colors.textMuted}/>
                        <AppText variant="body" weight="semibold" color={colors.textSecondary}>
                          {item.label}
                        </AppText>
                      </View>
                      <AppText variant="caption" color={colors.textMuted}>
                        {item.reason}
                      </AppText>
                    </View>
                    <Toggle value={false} disabled onValueChange={() => { }}/>
                  </View>
                </View>))}
            </View>
          </View>
        </Card>

        {savedSuccess ? (<View style={{ alignItems: 'center', paddingVertical: spacing.sm }}>
            <AnimatedCheckmark size={48}/>
          </View>) : null}

        <Button title={t('common.save')} loading={saving} onPress={handleSave}/>
      </ScrollView>
    </SafeAreaView>);
}
const styles = StyleSheet.create({
    root: { flex: 1, backgroundColor: colors.background },
    scroll: { padding: spacing.md, gap: spacing.md, paddingBottom: 40 },
    propCard: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: spacing.sm,
        padding: spacing.xs,
        borderRadius: radius.md,
        borderWidth: 1.5,
        borderColor: colors.border,
    },
    propThumb: { width: 44, height: 44, borderRadius: radius.sm },
    tickBox: {
        width: 22,
        height: 22,
        borderRadius: 6,
        borderWidth: 1.5,
        borderColor: colors.border,
        alignItems: 'center',
        justifyContent: 'center',
    },
    tickBoxActive: { backgroundColor: colors.primary, borderColor: colors.primary },
    permRow: {
        paddingBottom: spacing.sm,
        borderBottomWidth: 1,
        borderBottomColor: colors.borderLight,
        gap: spacing.xs,
    },
    groupLabel: { letterSpacing: 0.6 },
    lockedRow: { opacity: 0.72 },
    permTop: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
    permSub: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingLeft: spacing.sm },
});
