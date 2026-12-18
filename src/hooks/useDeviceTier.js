import { Platform } from 'react-native';
export function useDeviceTier() {
    if (Platform.OS === 'android' && typeof Platform.Version === 'number' && Platform.Version < 29) {
        return 'low';
    }
    return 'high';
}
