import React, { createContext, useContext, useMemo } from 'react';
import { StyleSheet } from 'react-native';
import { radius, spacing } from './spacing';
import { shadows } from './shadows';

export const LIGHT_COLORS = {
    background: '#E8EEFF',
    bg: '#E8EEFF',
    bgGradient: ['#E8EEFF', '#F6F2FF'],
    bgSubtle: '#EEF2FF',
    surface: '#DCE6FF',
    surface2: '#E4ECFF',
    elevated: '#DCE6FF',
    glassFill: 'rgba(218, 228, 255, 0.85)',
    glassBorder: 'rgba(255, 255, 255, 0.95)',
    border: '#E3E8F2',
    borderStrong: '#CBD5E1',
    text: '#0B1330',
    textPrimary: '#0B1330',
    text2: '#4B587C',
    textSecondary: '#4B587C',
    text3: '#94A3B8',
    textMuted: '#94A3B8',
    primary: '#1E3A8A',
    primaryPress: '#172E6E',
    primarySoft: 'rgba(30, 58, 138, 0.09)',
    primaryTint: 'rgba(30, 58, 138, 0.09)',
    onPrimary: '#FFFFFF',
    accent: '#D4A84B',
    goldRing: 'rgba(212, 168, 75, 0.75)',
    amberTint: 'rgba(245, 158, 11, 0.20)',
    amberText: '#7A4A06',
    success: '#0F7A3A',
    successSoft: 'rgba(15, 122, 58, 0.12)',
    danger: '#B91C1C',
    dangerSoft: 'rgba(185, 28, 28, 0.12)',
    badgeRed: '#DC2626',
    warning: '#F59E0B',
    warningSoft: 'rgba(245, 158, 11, 0.20)',
    info: '#2563EB',
    infoSoft: 'rgba(37, 99, 235, 0.12)',
    scrim: 'rgba(11, 19, 48, 0.45)',
    overlay: 'rgba(11, 19, 48, 0.45)',
    skeletonBase: '#E2E8F0',
    skeletonHighlight: '#F1F5F9',
    innerHighlight: 'rgba(255, 255, 255, 0.95)',
};

const ThemeContext = createContext({
    mode: 'light',
    isDark: false,
    colors: LIGHT_COLORS,
    gradients: {
        hero: ['#1E3A8A', '#2B4FC4', '#5B7CFA'],
        background: ['#E8EEFF', '#F6F2FF'],
    },
    shadows,
    radius,
    spacing,
});

export function ThemeProvider({ children }) {
    const value = useMemo(() => ({
        mode: 'light',
        isDark: false,
        colors: LIGHT_COLORS,
        gradients: {
            hero: ['#1E3A8A', '#2B4FC4', '#5B7CFA'],
            background: ['#E8EEFF', '#F6F2FF'],
        },
        shadows,
        radius,
        spacing,
    }), []);

    return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}

export function useTheme() {
    return useContext(ThemeContext);
}

export function useThemedStyles(createStyles) {
    const { colors, isDark } = useTheme();
    return useMemo(() => StyleSheet.create(createStyles(colors, isDark)), [colors, isDark, createStyles]);
}
