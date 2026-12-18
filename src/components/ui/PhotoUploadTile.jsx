import React from 'react';
import { StyleSheet, View } from 'react-native';
import { Image } from 'expo-image';
import { Camera } from 'lucide-react-native';
import { colors, radius, spacing } from '../../theme';
import { PressableScale } from '../motion/PressableScale';
import { AppText } from './AppText';
export function PhotoUploadTile({ uri, label = 'Add Photo', onPress, }) {
    return (<PressableScale onPress={onPress} style={styles.tile}>
      {uri ? (<Image source={{ uri }} style={styles.img} contentFit="cover"/>) : (<View style={styles.placeholder}>
          <Camera size={24} color={colors.primary}/>
          <AppText variant="caption" color={colors.textSecondary}>
            {label}
          </AppText>
        </View>)}
    </PressableScale>);
}
const styles = StyleSheet.create({
    tile: {
        width: 104,
        height: 104,
        borderRadius: radius.lg,
        borderWidth: 1.5,
        borderStyle: 'dashed',
        borderColor: colors.border,
        backgroundColor: colors.surfaceMuted,
        overflow: 'hidden',
    },
    img: {
        width: '100%',
        height: '100%',
    },
    placeholder: {
        flex: 1,
        alignItems: 'center',
        justifyContent: 'center',
        gap: spacing.xxs,
        padding: spacing.xs,
    },
});
