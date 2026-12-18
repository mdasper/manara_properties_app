import * as Haptics from 'expo-haptics';
import { Platform } from 'react-native';
import { useCallback } from 'react';
export function usePressHaptics() {
    const triggerLight = useCallback(() => {
        if (Platform.OS !== 'web') {
            void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
        }
    }, []);
    const triggerSuccess = useCallback(() => {
        if (Platform.OS !== 'web') {
            void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
        }
    }, []);
    const triggerError = useCallback(() => {
        if (Platform.OS !== 'web') {
            void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
        }
    }, []);
    return { triggerLight, triggerSuccess, triggerError };
}
