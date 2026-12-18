import { useColorScheme } from 'react-native';
import { darkPalette, lightPalette } from '../theme/colors';
import { useAppStore } from '../store/useAppStore';
export function useTheme() {
    const systemScheme = useColorScheme();
    const themeMode = useAppStore((s) => s.themeMode);
    const isDark = themeMode === 'dark' || (themeMode === 'system' && systemScheme === 'dark');
    return {
        colors: isDark ? darkPalette : lightPalette,
        isDark,
        themeMode,
    };
}
