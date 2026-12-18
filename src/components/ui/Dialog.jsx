import React from 'react';
import { Modal, Pressable, StyleSheet, View } from 'react-native';
import Animated, { FadeIn, FadeOut, ZoomIn, ZoomOut } from 'react-native-reanimated';
import { BlurView } from 'expo-blur';
import { colors, radius, shadows, spacing } from '../../theme';
import { durations } from '../../theme/motion';
import { AppText } from './AppText';
import { Button } from './Button';
export function Dialog({ visible, title, message, confirmLabel = 'Confirm', cancelLabel = 'Cancel', destructive = false, onConfirm, onCancel, }) {
    return (<Modal visible={visible} transparent animationType="none" onRequestClose={onCancel}>
      <View style={styles.root}>
        <Animated.View entering={FadeIn.duration(durations.micro)} exiting={FadeOut.duration(durations.micro)} style={StyleSheet.absoluteFill}>
          <BlurView intensity={16} tint="dark" style={StyleSheet.absoluteFill}/>
          <Pressable style={[StyleSheet.absoluteFill, { backgroundColor: colors.overlay }]} onPress={onCancel}/>
        </Animated.View>

        <Animated.View entering={ZoomIn.duration(durations.standard)} exiting={ZoomOut.duration(durations.micro)} style={styles.card}>
          <AppText variant="heading">{title}</AppText>
          <AppText variant="body" color={colors.textSecondary} style={styles.msg}>
            {message}
          </AppText>
          <View style={styles.actions}>
            <Button title={cancelLabel} variant="secondary" onPress={onCancel} style={{ flex: 1 }}/>
            <Button title={confirmLabel} variant={destructive ? 'danger' : 'primary'} onPress={onConfirm} style={{ flex: 1 }}/>
          </View>
        </Animated.View>
      </View>
    </Modal>);
}
const styles = StyleSheet.create({
    root: {
        flex: 1,
        justifyContent: 'center',
        padding: spacing.lg,
    },
    card: {
        backgroundColor: colors.surface,
        borderRadius: radius.lg,
        padding: spacing.lg,
        ...shadows.lg,
    },
    msg: {
        marginTop: spacing.xs,
        marginBottom: spacing.lg,
    },
    actions: {
        flexDirection: 'row',
        gap: spacing.sm,
    },
});
