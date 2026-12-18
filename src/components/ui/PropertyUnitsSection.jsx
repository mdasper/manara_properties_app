import React, { useMemo, useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { colors, radius, spacing } from '../../theme';
import { formatINR } from '../../utils/format';
import { usePropertyStore } from '../../store/usePropertyStore';
import { AppText } from './AppText';
import { Card } from './Card';
import { Chip } from './Chip';
import { StatusChip } from './StatusChip';
import { Toggle } from './Toggle';

export const PROPERTY_UNIT_TEMPLATES = {
    'prop-homes': [
        { unitNumber: 'G01', type: 'Commercial', defaultRent: 37400 },
        { unitNumber: 'G02', type: 'Commercial', defaultRent: 23000 },
        ...['F1', 'F2', 'F3', 'F4', 'F5', 'F6'].map((u) => ({ unitNumber: u, type: '1BHK', defaultRent: 6000 })),
        ...['S1', 'S2', 'S3'].map((u) => ({ unitNumber: u, type: '1BHK', defaultRent: 6000 })),
        ...['S4', 'S5'].map((u) => ({ unitNumber: u, type: '2BHK', defaultRent: 8000 })),
    ],
    'prop-center': [
        { unitNumber: 'G01', type: 'Commercial', defaultRent: 4000 },
        { unitNumber: 'G02', type: 'Commercial', defaultRent: 30000 },
        { unitNumber: 'G03', type: 'Commercial', defaultRent: 45000 },
        { unitNumber: 'FS01', type: 'Commercial', defaultRent: 8000 },
        { unitNumber: 'FS02', type: 'Commercial', defaultRent: 7000 },
        ...['F1', 'F2', 'F3', 'F4', 'F5', 'F6', 'F7', 'F8'].map((u) => ({ unitNumber: u, type: 'Studio', defaultRent: 5000 })),
        ...['S01', 'S02', 'S03', 'S04', 'S05', 'S06', 'S07', 'S08', 'S09', 'S10'].map((u) => ({ unitNumber: u, type: 'Studio', defaultRent: 5000 })),
    ],
    'prop-grandeur': [
        { unitNumber: 'G01', type: '3BHK', defaultRent: 25000 },
        { unitNumber: 'G02', type: '3BHK', defaultRent: 25000 },
        { unitNumber: '101', type: '3BHK', defaultRent: 25000 },
        { unitNumber: '102', type: '3BHK', defaultRent: 25000 },
    ],
};

export function PropertyUnitsSection({ propertyId, tenants = [], showLeaseToggle = false }) {
    const [filter, setFilter] = useState('all');
    const unitHoldMap = usePropertyStore((s) => s.unitHoldMap) || {};
    const toggleUnitHold = usePropertyStore((s) => s.toggleUnitHold);
    const property = usePropertyStore((s) => s.properties.find((p) => p.id === propertyId));
    const unitOverrides = property?.unitOverrides || {};

    const units = useMemo(() => {
        const template = PROPERTY_UNIT_TEMPLATES[propertyId];
        if (!template) {
            return tenants.map((ten) => ({
                unitNumber: ten.unitNumber,
                type: 'Unit',
                rent: ten.rent,
                tenantName: ten.name,
                isOccupied: true,
            }));
        }
        return template.map((tpl) => {
            const match = tenants.find((ten) => ten.unitNumber === tpl.unitNumber);
            const isOnHold = Boolean(unitHoldMap[`${propertyId}:${tpl.unitNumber}`]);
            return {
                unitNumber: tpl.unitNumber,
                type: tpl.type,
                rent: unitOverrides[tpl.unitNumber]?.rent ?? (match ? match.rent : tpl.defaultRent),
                tenantName: match ? match.name : null,
                isOccupied: Boolean(match),
                isOnHold: !match && isOnHold,
            };
        });
    }, [propertyId, tenants, unitHoldMap, unitOverrides]);

    const occupiedCount = units.filter((u) => u.isOccupied).length;
    const onHoldCount = units.filter((u) => u.isOnHold).length;
    const availableCount = units.length - occupiedCount - onHoldCount;

    const filteredUnits = useMemo(() => {
        if (filter === 'available') return units.filter((u) => !u.isOccupied && !u.isOnHold);
        if (filter === 'occupied') return units.filter((u) => u.isOccupied);
        if (filter === 'onHold') return units.filter((u) => u.isOnHold);
        return units;
    }, [units, filter]);

    return (
        <View style={styles.container}>
            <View style={styles.filterRow}>
                {[
                    { key: 'all', label: `All (${units.length})` },
                    { key: 'available', label: `Available (${availableCount})` },
                    { key: 'occupied', label: `Occupied (${occupiedCount})` },
                    ...(showLeaseToggle ? [{ key: 'onHold', label: `On Hold (${onHoldCount})` }] : []),
                ].map((item) => {
                    const active = filter === item.key;
                    return (
                        <Pressable
                            key={item.key}
                            onPress={() => setFilter(item.key)}
                            style={[styles.compactChip, active && styles.compactChipActive]}
                        >
                            <AppText
                                variant="caption"
                                weight="semibold"
                                color={active ? '#FFFFFF' : colors.textSecondary}
                                numberOfLines={1}
                            >
                                {item.label}
                            </AppText>
                        </Pressable>
                    );
                })}
            </View>

            <View style={styles.list}>
                {filteredUnits.map((unit) => (
                    <Card key={unit.unitNumber} style={styles.unitCard}>
                        <View style={styles.unitBadge}>
                            <AppText variant="small" weight="bold" color={colors.primary} numberOfLines={1}>
                                {unit.unitNumber}
                            </AppText>
                        </View>

                        <View style={styles.unitMiddle}>
                            <AppText
                                variant="body"
                                weight="semibold"
                                color={unit.isOccupied ? colors.textPrimary : colors.textSecondary}
                                numberOfLines={1}
                                ellipsizeMode="tail"
                            >
                                {unit.isOccupied ? unit.tenantName : 'Available / Free'}
                            </AppText>
                            <AppText variant="caption" color={colors.textMuted} numberOfLines={1}>
                                {unit.type} · {formatINR(unit.rent)}/mo
                            </AppText>
                        </View>

                        <View style={styles.unitRight}>
                            {showLeaseToggle ? (
                                <View style={styles.toggleWrap}>
                                    <StatusChip
                                        status={unit.isOccupied ? 'occupied' : unit.isOnHold ? 'pending' : 'vacant'}
                                        label={unit.isOccupied ? 'Occupied' : unit.isOnHold ? 'On Hold' : 'Available'}
                                    />
                                    <Toggle
                                        value={!unit.isOccupied && !unit.isOnHold}
                                        disabled={unit.isOccupied}
                                        onValueChange={() => toggleUnitHold(propertyId, unit.unitNumber)}
                                    />
                                </View>
                            ) : (
                                <StatusChip status={unit.isOccupied ? 'occupied' : 'vacant'} />
                            )}
                        </View>
                    </Card>
                ))}
            </View>
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        gap: spacing.sm,
    },
    filterRow: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 6,
    },
    compactChip: {
        paddingHorizontal: 10,
        paddingVertical: 6,
        borderRadius: 999,
        backgroundColor: colors.surface,
        borderWidth: 1,
        borderColor: colors.border,
    },
    compactChipActive: {
        backgroundColor: colors.primary,
        borderColor: colors.primary,
    },
    list: {
        gap: spacing.xs,
    },
    unitCard: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: spacing.sm,
        paddingVertical: spacing.sm,
        paddingHorizontal: spacing.md,
    },
    unitBadge: {
        minWidth: 52,
        paddingHorizontal: spacing.xs,
        paddingVertical: 6,
        borderRadius: radius.sm,
        backgroundColor: colors.primarySoft,
        alignItems: 'center',
        justifyContent: 'center',
    },
    unitMiddle: {
        flex: 1,
        flexShrink: 1,
        gap: 2,
    },
    unitRight: {
        flexShrink: 0,
        alignItems: 'flex-end',
    },
    summaryStrip: {
        paddingVertical: spacing.xs,
        paddingHorizontal: spacing.md,
    },
    toggleWrap: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: spacing.xs,
    },
});
