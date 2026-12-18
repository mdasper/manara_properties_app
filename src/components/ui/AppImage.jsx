import React, { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { Image } from 'expo-image';
import { LinearGradient } from 'expo-linear-gradient';
import { AppText } from './AppText';

/**
 * AppImage: expo-image wrapper with memory+disk cache, 200ms cross-fade,
 * and a designed blue+gold gradient monogram fallback when uri is missing or fails.
 */
export function AppImage({
    uri,
    monogram = 'M',
    style,
    contentFit = 'cover',
    recyclingKey,
    accessibilityLabel,
}) {
    const [failed, setFailed] = useState(false);

    if (!uri || failed) {
        return (
            <LinearGradient
                colors={['#1E3A8A', '#2B4FC4', '#0D1B4C']}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 1 }}
                style={[styles.fallback, style]}
                accessibilityLabel={accessibilityLabel ?? `${monogram} placeholder`}
            >
                <View style={styles.ring}>
                    <AppText variant="title" weight="bold" color="#E6C068">
                        {String(monogram).slice(0, 2).toUpperCase()}
                    </AppText>
                </View>
            </LinearGradient>
        );
    }

    return (
        <Image
            source={{ uri }}
            style={style}
            contentFit={contentFit}
            transition={200}
            cachePolicy="memory-disk"
            recyclingKey={recyclingKey}
            accessibilityLabel={accessibilityLabel}
            onError={() => setFailed(true)}
        />
    );
}

const styles = StyleSheet.create({
    fallback: {
        alignItems: 'center',
        justifyContent: 'center',
        overflow: 'hidden',
    },
    ring: {
        width: 56,
        height: 56,
        borderRadius: 28,
        borderWidth: 1.5,
        borderColor: 'rgba(230, 192, 104, 0.75)',
        backgroundColor: 'rgba(255, 255, 255, 0.08)',
        alignItems: 'center',
        justifyContent: 'center',
    },
});
