import React, { useState } from 'react';
import { ActivityIndicator, KeyboardAvoidingView, Platform, Pressable, ScrollView, StyleSheet, View, } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { z } from 'zod';
import Animated, { useAnimatedStyle, useSharedValue, withSequence, withSpring, withTiming, } from 'react-native-reanimated';
import { BlurView } from 'expo-blur';
import { LinearGradient } from 'expo-linear-gradient';
import { Image } from 'expo-image';
import { ArrowRight, Building2, Mail, ShieldCheck } from 'lucide-react-native';
import { brand } from '../../src/config/brand';
import { normalizeIdentifier, verifyRoleMatch } from '../../src/utils/authHelpers';
import { colors, radius, shadows, spacing } from '../../src/theme';
import { useAppStore } from '../../src/store/useAppStore';
import { SegmentedTabs } from '../../src/components/ui';
import { AnimatedCheckmark, FadeInStagger, PressableScale, usePressHaptics, useReducedMotion, } from '../../src/components/motion';
import { AppText, BottomSheet, Button, Card, Chip, GlassCard, Input, PasswordInput, Toast, } from '../../src/components/ui';
export default function LoginScreen() {
    const router = useRouter();
    const { t } = useTranslation();
    const language = useAppStore((s) => s.language);
    const toggleLanguage = useAppStore((s) => s.toggleLanguage);
    const loginWithCredentials = useAppStore((s) => s.loginWithCredentials);
    const quickDemoLogin = useAppStore((s) => s.quickDemoLogin);
    const logout = useAppStore((s) => s.logout);
    const lastSelectedRole = useAppStore((s) => s.lastSelectedRole);
    const setLastSelectedRole = useAppStore((s) => s.setLastSelectedRole);
    const lockoutUntil = useAppStore((s) => s.lockoutUntil);
    const recordFailedAttempt = useAppStore((s) => s.recordFailedAttempt);
    const resetLockout = useAppStore((s) => s.resetLockout);
    const [selectedRole, setSelectedRole] = useState(lastSelectedRole ?? 'tenant');
    const { triggerLight, triggerSuccess, triggerError } = usePressHaptics();
    const reduced = useReducedMotion();
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('demo123');
    const [errors, setErrors] = useState({});
    const [btnState, setBtnState] = useState('idle');
    const [forgotOpen, setForgotOpen] = useState(false);
    const [forgotInput, setForgotInput] = useState('');
    const [toast, setToast] = useState({
        visible: false,
        message: '',
        type: 'success',
    });
    const shakeX = useSharedValue(0);
    const [tabWidth, setTabWidth] = useState(0);
    const pillX = useSharedValue(selectedRole === 'admin' ? 0 : selectedRole === 'manager' ? 1 : 2);
    const pillStyle = useAnimatedStyle(() => ({
        transform: [{ translateX: pillX.value * (tabWidth || 90) }],
    }));
    const handleRoleChange = (role) => {
        triggerLight();
        setSelectedRole(role);
        pillX.value = withSpring(role === 'admin' ? 0 : role === 'manager' ? 1 : 2, { damping: 16, stiffness: 180 });
    };
    const triggerShake = () => {
        triggerError();
        if (reduced)
            return;
        shakeX.value = withSequence(withTiming(-8, { duration: 55 }), withTiming(8, { duration: 55 }), withTiming(-6, { duration: 55 }), withTiming(6, { duration: 55 }), withTiming(0, { duration: 55 }));
    };
    const shakeStyle = useAnimatedStyle(() => ({
        transform: [{ translateX: shakeX.value }],
    }));
    const navigateByRole = (role) => {
        if (role === 'admin')
            router.replace('/(admin)');
        else if (role === 'manager')
            router.replace('/(manager)');
        else
            router.replace('/(tenant)');
    };
    const handleLogin = async () => {
        if (lockoutUntil && Date.now() < lockoutUntil) {
            const secs = Math.ceil((lockoutUntil - Date.now()) / 1000);
            setToast({ visible: true, message: `Too many attempts. Try again in ${secs}s.`, type: 'error' });
            return;
        }
        const normalized = normalizeIdentifier(email);
        const schema = z.object({
            email: z.string().trim().min(3, t('auth.emailRequired')),
            password: z.string().min(6, t('auth.passwordRequired')),
        });
        const parsed = schema.safeParse({ email: normalized, password });
        if (!parsed.success) {
            const fieldErrors = {};
            for (const issue of parsed.error.issues) {
                if (issue.path[0] === 'email')
                    fieldErrors.email = issue.message;
                if (issue.path[0] === 'password')
                    fieldErrors.password = issue.message;
            }
            setErrors(fieldErrors);
            triggerShake();
            return;
        }
        setErrors({});
        setBtnState('loading');
        triggerLight();
        const res = await loginWithCredentials(normalized, password);
        if (!res.ok || !res.user) {
            setBtnState('idle');
            recordFailedAttempt();
            triggerShake();
            setToast({ visible: true, message: t('auth.invalidCredentials'), type: 'error' });
            return;
        }
        const roleCheck = verifyRoleMatch(res.user.role, selectedRole);
        if (!roleCheck.ok) {
            logout();
            setBtnState('idle');
            recordFailedAttempt();
            triggerShake();
            setToast({ visible: true, message: roleCheck.message ?? 'Role mismatch', type: 'error' });
            return;
        }
        resetLockout();
        setLastSelectedRole(selectedRole);
        setBtnState('success');
        triggerSuccess();
        setTimeout(() => {
            navigateByRole(res.user.role);
        }, 650);
    };
    const handleQuickDemo = (role) => {
        triggerSuccess();
        const user = quickDemoLogin(role);
        navigateByRole(user.role);
    };
    const handleSendReset = () => {
        if (!forgotInput.trim())
            return;
        setForgotOpen(false);
        setForgotInput('');
        triggerSuccess();
        setToast({ visible: true, message: t('auth.resetLinkSent'), type: 'success' });
    };
    return (<SafeAreaView style={styles.root}>
      <Image source={{ uri: 'https://images.unsplash.com/photo-1545324418-cc1a3fa10c00?w=1920&q=95' }} style={StyleSheet.absoluteFill} contentFit="cover" transition={250}/>
      <LinearGradient colors={['rgba(11,19,48,0.18)', 'rgba(11,19,48,0.32)', 'rgba(246,248,252,0.55)']} locations={[0, 0.45, 1]} style={StyleSheet.absoluteFill} pointerEvents="none"/>
      <Toast visible={toast.visible} message={toast.message} type={toast.type} onHide={() => setToast((prev) => ({ ...prev, visible: false }))}/>

      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : 'height'} style={{ flex: 1 }}>
        <ScrollView contentContainerStyle={styles.scroll} keyboardShouldPersistTaps="handled">
          {/* Top Bar: EN/TA Pill Switch */}
          <View style={[styles.topBar, { justifyContent: 'flex-end' }]}>

            <PressableScale onPress={toggleLanguage} style={styles.langSwitch}>
              <View style={[styles.langOption, language === 'en' && styles.langActive]}>
                <AppText variant="caption" weight="bold" color={language === 'en' ? '#fff' : colors.textSecondary}>
                  EN
                </AppText>
              </View>
              <View style={[styles.langOption, language === 'ta' && styles.langActive]}>
                <AppText variant="caption" weight="bold" color={language === 'ta' ? '#fff' : colors.textSecondary}>
                  தமிழ்
                </AppText>
              </View>
            </PressableScale>
          </View>

          <FadeInStagger index={0}>
            <View style={{ marginTop: 18, marginBottom: 26 }}>
              <AppText variant="display" color="#FFFFFF" style={{ fontSize: 40, fontWeight: '800', textShadowColor: 'rgba(0,0,0,0.65)', textShadowOffset: { width: 0, height: 2 }, textShadowRadius: 10 }}>
                Welcome
              </AppText>
              <AppText variant="caption" weight="bold" color="#FFD97D" style={{ letterSpacing: 2.8, fontSize: 13, marginTop: 4, textShadowColor: 'rgba(0,0,0,0.65)', textShadowOffset: { width: 0, height: 1 }, textShadowRadius: 6 }}>
                {brand.orgName}
              </AppText>
            </View>
          </FadeInStagger>

          <FadeInStagger index={1}>
            <Animated.View style={shakeStyle}>
              <View style={[styles.formCard, { backgroundColor: '#FBF7F0', borderColor: '#E8DFD1', borderWidth: 1, borderRadius: 28, padding: 20, shadowColor: '#0D1B4C', shadowOpacity: 0.14, shadowRadius: 24, shadowOffset: { width: 0, height: 12 }, elevation: 6 }]}>
                <View onLayout={(e) => setTabWidth((e.nativeEvent.layout.width - 8) / 3)} style={{ flexDirection: 'row', backgroundColor: '#EFE9DF', padding: 4, borderRadius: 16, position: 'relative' }}>
                  {tabWidth > 0 ? (<Animated.View style={[{ position: 'absolute', top: 4, left: 4, bottom: 4, width: tabWidth, backgroundColor: '#0F172A', borderRadius: 12 }, pillStyle]}/>) : null}
                  {[
            { key: 'admin', label: 'Admin' },
            { key: 'manager', label: 'Manager' },
            { key: 'tenant', label: 'Tenant' },
        ].map((tab) => {
            const active = selectedRole === tab.key;
            return (<PressableScale key={tab.key} onPress={() => handleRoleChange(tab.key)} style={{ flex: 1, paddingVertical: 10, borderRadius: 12, alignItems: 'center', zIndex: 1 }}>
                        <AppText variant="small" weight="bold" color={active ? '#FFFFFF' : '#0D1B4C'}>
                          {tab.label}
                        </AppText>
                      </PressableScale>);
        })}
                </View>
                <View style={{ height: spacing.md }}/>
                <Input label={t('auth.email')} placeholder={t('auth.emailPlaceholder')} value={email} onChangeText={setEmail} autoCapitalize="none" keyboardType="email-address" leftIcon={<Mail size={18} color={colors.textMuted}/>} error={errors.email}/>

                <PasswordInput label={t('auth.password')} placeholder={t('auth.passwordPlaceholder')} value={password} onChangeText={setPassword} error={errors.password}/>

                <Pressable onPress={() => setForgotOpen(true)} style={styles.forgotLink} hitSlop={8}>
                  <AppText variant="small" weight="semibold" color="#8C6229">
                    {t('auth.forgotPassword')}
                  </AppText>
                </Pressable>

                {/* Morphing Login Button */}
                <PressableScale onPress={handleLogin} disabled={btnState !== 'idle'}>
                  <LinearGradient colors={btnState === 'success' ? ['#0F7A3A', '#16A34A'] : ['#F5DDA9', '#E6C27A', '#D9AA57']} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }} style={[styles.loginBtn, { borderRadius: 16 }]}>
                    {btnState === 'idle' && (<View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
                        <AppText variant="body" weight="bold" color="#1E1B16">
                          {t('auth.signIn')}
                        </AppText>
                        <ArrowRight size={18} color="#1E1B16"/>
                      </View>)}
                    {btnState === 'loading' && <ActivityIndicator color="#1E1B16"/>}
                    {btnState === 'success' && <AnimatedCheckmark size={32} color="#fff"/>}
                  </LinearGradient>
                </PressableScale>
              </View>
            </Animated.View>
          </FadeInStagger>

          {/* Quick Demo Login */}
          <FadeInStagger index={2}>
            <View style={styles.demoSection}>
              <View style={styles.demoHeader}>
                <ShieldCheck size={16} color={colors.textSecondary}/>
                <AppText variant="caption" color={colors.textSecondary}>
                  {t('auth.quickDemo')} (demo123)
                </AppText>
              </View>
              <View style={styles.demoChips}>
                <Chip label="Admin" onPress={() => handleQuickDemo('admin')}/>
                <Chip label="Manager" onPress={() => handleQuickDemo('manager')}/>
                <Chip label="Tenant" onPress={() => handleQuickDemo('tenant')}/>
              </View>
            </View>
          </FadeInStagger>
        </ScrollView>
      </KeyboardAvoidingView>

      {/* Forgot Password Sheet */}
      <BottomSheet visible={forgotOpen} onClose={() => setForgotOpen(false)}>
        <AppText variant="heading">{t('auth.forgotTitle')}</AppText>
        <AppText variant="small" color={colors.textSecondary} style={{ marginVertical: spacing.xs }}>
          {t('auth.forgotSubtitle')}
        </AppText>
        <Input label={t('auth.email')} placeholder="admin@manaraproperties.in" value={forgotInput} onChangeText={setForgotInput} autoCapitalize="none"/>
        <Button title={t('auth.sendResetLink')} onPress={handleSendReset}/>
      </BottomSheet>
    </SafeAreaView>);
}
const styles = StyleSheet.create({
    root: { flex: 1, backgroundColor: colors.background },
    scroll: { flexGrow: 1, padding: spacing.lg, justifyContent: 'center' },
    topBar: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: spacing.lg,
    },
    smallLogo: {
        width: 40,
        height: 40,
        borderRadius: radius.md,
        backgroundColor: colors.primary,
        alignItems: 'center',
        justifyContent: 'center',
    },
    langSwitch: {
        flexDirection: 'row',
        backgroundColor: colors.surface,
        borderRadius: radius.full,
        padding: 3,
        borderWidth: 1,
        borderColor: colors.border,
        ...shadows.sm,
    },
    langOption: {
        paddingHorizontal: 10,
        paddingVertical: 5,
        borderRadius: radius.full,
    },
    langActive: {
        backgroundColor: colors.primary,
    },
    heading: { marginBottom: 4 },
    subtitle: { marginBottom: spacing.lg },
    formCard: { padding: spacing.lg },
    forgotLink: {
        alignSelf: 'flex-end',
        marginBottom: spacing.md,
        marginTop: -4,
    },
    loginBtn: {
        height: 52,
        borderRadius: radius.md,
        backgroundColor: colors.primary,
        alignItems: 'center',
        justifyContent: 'center',
    },
    demoSection: {
        marginTop: spacing.lg,
        alignItems: 'center',
        gap: spacing.xs,
    },
    demoHeader: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 6,
    },
    demoChips: {
        flexDirection: 'row',
        gap: spacing.xs,
        marginTop: 4,
    },
});
