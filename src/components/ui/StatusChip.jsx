import React from 'react';
import { StyleSheet, View } from 'react-native';
import { colors, radius, spacing } from '../../theme';
import { AppText } from './AppText';
const STATUS_MAP = {
    paid: { bg: colors.successTint, text: colors.success, label: 'Paid' },
    occupied: { bg: colors.successTint, text: colors.success, label: 'Occupied' },
    approved: { bg: colors.successTint, text: colors.success, label: 'Approved' },
    active: { bg: colors.successTint, text: colors.success, label: 'Active' },
    done: { bg: colors.successTint, text: colors.success, label: 'Done' },
    pending: { bg: colors.warningTint, text: colors.warning, label: 'Pending' },
    expiring: { bg: colors.warningTint, text: colors.warning, label: 'Expiring' },
    'in-progress': { bg: colors.infoTint, text: colors.info, label: 'In Progress' },
    open: { bg: colors.primaryTint, text: colors.primary, label: 'Open' },
    overdue: { bg: colors.dangerTint, text: colors.danger, label: 'Overdue' },
    vacant: { bg: colors.dangerTint, text: colors.danger, label: 'Vacant' },
    rejected: { bg: colors.dangerTint, text: colors.danger, label: 'Rejected' },
    expired: { bg: colors.dangerTint, text: colors.danger, label: 'Expired' },
};
export function StatusChip({ status, label }) {
    const cfg = STATUS_MAP[status];
    return (<View style={[styles.chip, { backgroundColor: cfg.bg }]}>
      <View style={[styles.dot, { backgroundColor: cfg.text }]}/>
      <AppText variant="caption" weight="semibold" color={cfg.text}>
        {label ?? cfg.label}
      </AppText>
    </View>);
}
const styles = StyleSheet.create({
    chip: {
        flexDirection: 'row',
        alignItems: 'center',
        alignSelf: 'flex-start',
        paddingHorizontal: spacing.xs + 2,
        paddingVertical: 4,
        borderRadius: radius.full,
        gap: 6,
    },
    dot: {
        width: 6,
        height: 6,
        borderRadius: 3,
    },
});
