import React, { useCallback, useEffect, useRef, useState } from 'react';
import { ActivityIndicator, Modal, StyleSheet, View } from 'react-native';
import Animated, { FadeIn, FadeOut, useAnimatedStyle, useSharedValue, withRepeat, withTiming } from 'react-native-reanimated';
import { RefreshCw } from 'lucide-react-native';
import { radius, spacing, useTheme } from '../../theme';
import { AppText } from './AppText';
import { Button } from './Button';
import { Card } from './Card';
import { EmptyState } from './EmptyState';

export function TopProgressBar({ visible }) {
    const { colors } = useTheme();
    const translateX = useSharedValue(-120);

    useEffect(() => {
        if (visible) {
            translateX.value = -120;
            translateX.value = withRepeat(withTiming(320, { duration: 1100 }), -1, false);
        }
    }, [visible, translateX]);

    const barStyle = useAnimatedStyle(() => ({
        transform: [{ translateX: translateX.value }],
    }));

    if (!visible) return null;

    return (
        <View style={[styles.topBarTrack, { backgroundColor: colors.primarySoft }]}>
            <Animated.View style={[styles.topBarFill, { backgroundColor: colors.primary }, barStyle]} />
        </View>
    );
}

export function PageLoader({ visible, message = 'Processing...', progress = null, onCancel }) {
    const { colors } = useTheme();
    if (!visible) return null;

    return (
        <Modal visible={visible} transparent animationType="fade">
            <View style={[styles.loaderOverlay, { backgroundColor: colors.scrim }]}>
                <Card style={styles.loaderCard}>
                    <ActivityIndicator size="large" color={colors.primary} />
                    <AppText variant="body" weight="semibold" style={{ textAlign: 'center' }}>
                        {message}
                    </AppText>
                    {typeof progress === 'number' ? (
                        <View style={[styles.progressTrack, { backgroundColor: colors.primarySoft }]}>
                            <View style={[styles.progressFill, { backgroundColor: colors.primary, width: `${Math.min(100, Math.max(0, progress))}%` }]} />
                        </View>
                    ) : null}
                    {onCancel ? (
                        <Button title="Cancel" variant="ghost" onPress={onCancel} />
                    ) : null}
                </Card>
            </View>
        </Modal>
    );
}

export function SectionBoundary({
    loading,
    error,
    isEmpty = false,
    skeleton,
    emptyTitle = 'Nothing here yet',
    emptyActionLabel,
    onEmptyAction,
    onRetry,
    children,
}) {
    const { colors } = useTheme();
    const [takingLong, setTakingLong] = useState(false);

    useEffect(() => {
        if (!loading) {
            setTakingLong(false);
            return;
        }
        const timer = setTimeout(() => setTakingLong(true), 8000);
        return () => clearTimeout(timer);
    }, [loading]);

    if (error) {
        return (
            <Card style={styles.errorCard}>
                <AppText variant="body" weight="semibold" color={colors.danger}>
                    Something went wrong
                </AppText>
                <AppText variant="small" color={colors.textSecondary}>
                    {typeof error === 'string' ? error : 'Unable to load this section.'}
                </AppText>
                {onRetry ? (
                    <Button
                        title="Retry"
                        variant="outline"
                        leftIcon={<RefreshCw size={16} color={colors.primary} />}
                        onPress={onRetry}
                    />
                ) : null}
            </Card>
        );
    }

    if (loading) {
        return (
            <Animated.View entering={FadeIn.duration(200)} exiting={FadeOut.duration(200)}>
                {skeleton}
                {takingLong && onRetry ? (
                    <View style={styles.slowHint}>
                        <AppText variant="caption" color={colors.textSecondary}>
                            Taking longer than usual...
                        </AppText>
                        <Button title="Retry" variant="ghost" onPress={onRetry} />
                    </View>
                ) : null}
            </Animated.View>
        );
    }

    if (isEmpty) {
        return (
            <EmptyState
                title={emptyTitle}
                ctaLabel={emptyActionLabel}
                onCtaPress={onEmptyAction}
            />
        );
    }

    return (
        <Animated.View entering={FadeIn.duration(200)}>
            {children}
        </Animated.View>
    );
}

export function useProgressiveSection({ queryFn, initialData = null, enabled = true }) {
    const [data, setData] = useState(initialData);
    const [loading, setLoading] = useState(enabled && !initialData);
    const [isRefreshing, setIsRefreshing] = useState(false);
    const [error, setError] = useState(null);
    const mounted = useRef(true);

    useEffect(() => {
        mounted.current = true;
        return () => {
            mounted.current = false;
        };
    }, []);

    const run = useCallback(async () => {
        if (!enabled) return;
        const hasCache = Boolean(data);
        if (hasCache) {
            setIsRefreshing(true);
        } else {
            setLoading(true);
        }
        setError(null);
        try {
            const res = await queryFn();
            if (mounted.current) {
                setData(res);
                setLoading(false);
                setIsRefreshing(false);
            }
        } catch (err) {
            if (mounted.current) {
                setError(err instanceof Error ? err.message : 'Failed to load');
                setLoading(false);
                setIsRefreshing(false);
            }
        }
    }, [enabled, queryFn, data]);

    useEffect(() => {
        void run();
    }, [enabled]);

    return { data, loading, isRefreshing, error, retry: run };
}

const styles = StyleSheet.create({
    topBarTrack: {
        height: 2,
        width: '100%',
        overflow: 'hidden',
    },
    topBarFill: {
        height: 2,
        width: 120,
    },
    loaderOverlay: {
        flex: 1,
        alignItems: 'center',
        justifyContent: 'center',
        padding: spacing.lg,
    },
    loaderCard: {
        width: '100%',
        maxWidth: 300,
        alignItems: 'center',
        gap: spacing.sm,
        padding: spacing.lg,
        borderRadius: radius.lg,
    },
    progressTrack: {
        width: '100%',
        height: 6,
        borderRadius: 999,
        overflow: 'hidden',
    },
    progressFill: {
        height: 6,
        borderRadius: 999,
    },
    errorCard: {
        gap: spacing.xs,
        alignItems: 'flex-start',
    },
    slowHint: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        marginTop: spacing.xs,
    },
});
