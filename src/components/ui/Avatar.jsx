import React from 'react';
import { StyleSheet, View } from 'react-native';
import { Image } from 'expo-image';
import { User } from 'lucide-react-native';
import { colors, radius } from '../../theme';
const AVATAR_PALETTE = [
    { bg: '#DBEAFE', fg: '#1E40AF' },
    { bg: '#DCFCE7', fg: '#15803D' },
    { bg: '#FEF3C7', fg: '#B45309' },
    { bg: '#FCE7F3', fg: '#BE185D' },
    { bg: '#EDE9FE', fg: '#6D28D9' },
    { bg: '#CCFBF1', fg: '#0F766E' },
    { bg: '#FFEDD5', fg: '#C2410C' },
];
function pickPalette(name = '') {
    let hash = 0;
    for (let i = 0; i < name.length; i++)
        hash = (hash * 31 + name.charCodeAt(i)) | 0;
    return AVATAR_PALETTE[Math.abs(hash) % AVATAR_PALETTE.length];
}
export function Avatar({ name, uri, size = 44, backgroundColor, }) {
    if (uri) {
        return (<Image source={{ uri }} style={{ width: size, height: size, borderRadius: radius.full }} contentFit="cover"/>);
    }
    const pal = pickPalette(name);
    return (<View style={[
            styles.fallback,
            { width: size, height: size, borderRadius: radius.full, backgroundColor: backgroundColor ?? pal.bg },
        ]}>
      <User size={Math.round(size * 0.52)} color={pal.fg}/>
    </View>);
}
const styles = StyleSheet.create({
    fallback: {
        alignItems: 'center',
        justifyContent: 'center',
    },
});
