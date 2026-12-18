import * as Haptics from 'expo-haptics';
import { Platform } from 'react-native';
import { useAppStore } from '../store/useAppStore';
const canHaptic = () => Platform.OS !== 'web' && useAppStore.getState().hapticsEnabled;
export const haptics = {
    tap: () => {
        if (canHaptic())
            void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    },
    select: () => {
        if (canHaptic())
            void Haptics.selectionAsync();
    },
    success: () => {
        if (canHaptic())
            void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    },
    warning: () => {
        if (canHaptic())
            void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning);
    },
    error: () => {
        if (canHaptic())
            void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
    },
    heavyConfirm: () => {
        if (canHaptic())
            void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy);
    },
};
