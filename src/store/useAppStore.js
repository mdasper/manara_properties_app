import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import AsyncStorage from '@react-native-async-storage/async-storage';
import i18n from '../i18n';
const DEMO_ACCOUNTS = {
    'admin@manaraproperties.in': {
        id: 'user-admin',
        name: 'Zahir Hussain',
        email: 'admin@manaraproperties.in',
        role: 'admin',
        assignedPropertyIds: ['prop-homes', 'prop-center', 'prop-grandeur'],
    },
    'manager@manaraproperties.in': {
        id: 'user-mgr-1',
        name: 'Imran Khan (Manager)',
        email: 'manager@manaraproperties.in',
        role: 'manager',
        assignedPropertyIds: ['prop-homes', 'prop-center'],
    },
    'tenant@manaraproperties.in': {
        id: 'ten-sbi',
        name: 'STATE BANK OF INDIA',
        email: 'tenant@manaraproperties.in',
        role: 'tenant',
        tenantId: 'ten-sbi',
    },
};
export const useAppStore = create()(persist((set, get) => ({
    language: 'en',
    themeMode: 'light',
    motionMode: 'full',
    hapticsEnabled: true,
    accentPreset: 'royal',
    effectsMode: 'auto',
    textScale: 'default',
    soundsEnabled: false,
    hasSeenOnboarding: false,
    hasSeenWelcome: false,
    lastSelectedRole: 'tenant',
    failedAttempts: 0,
    lockoutUntil: null,
    hasSeenCoachMarks: false,
    biometricEnabled: false,
    user: null,
    drawerOpen: false,
    setDrawerOpen: (v) => set({ drawerOpen: v }),
    token: null,
    isHydrated: false,
    setLanguage: (lang) => {
        void i18n.changeLanguage(lang);
        set({ language: lang });
    },
    toggleLanguage: () => {
        const next = get().language === 'en' ? 'ta' : 'en';
        void i18n.changeLanguage(next);
        set({ language: next });
    },
    setThemeMode: (mode) => set({ themeMode: mode }),
    toggleTheme: () => {
        const next = get().themeMode === 'dark' ? 'light' : 'dark';
        set({ themeMode: next });
    },
    setMotionMode: (mode) => set({ motionMode: mode }),
    setHapticsEnabled: (enabled) => set({ hapticsEnabled: enabled }),
    setAccentPreset: (preset) => set({ accentPreset: preset }),
    setEffectsMode: (mode) => set({ effectsMode: mode }),
    setTextScale: (scale) => set({ textScale: scale }),
    setSoundsEnabled: (enabled) => set({ soundsEnabled: enabled }),
    setHasSeenOnboarding: (seen) => set({ hasSeenOnboarding: seen }),
    setHasSeenWelcome: (seen) => set({ hasSeenWelcome: seen }),
    setLastSelectedRole: (role) => set({ lastSelectedRole: role }),
    recordFailedAttempt: () => {
        const next = get().failedAttempts + 1;
        set({
            failedAttempts: next,
            lockoutUntil: next >= 5 ? Date.now() + 60_000 : get().lockoutUntil,
        });
    },
    resetLockout: () => set({ failedAttempts: 0, lockoutUntil: null }),
    setHasSeenCoachMarks: (seen) => set({ hasSeenCoachMarks: seen }),
    setBiometricEnabled: (enabled) => set({ biometricEnabled: enabled }),
    setUser: (user) => set({ user }),
    loginWithCredentials: async (identifier, password) => {
        await new Promise((r) => setTimeout(r, 450));
        const key = identifier.trim().toLowerCase();
        const found = DEMO_ACCOUNTS[key];
        if (!found || password !== 'demo123') {
            return { ok: false };
        }
        const token = `mock-jwt-${found.role}-${Date.now()}`;
        set({ user: found, token });
        return { ok: true, user: found };
    },
    quickDemoLogin: (role) => {
        const emailMap = {
            admin: 'admin@manaraproperties.in',
            manager: 'manager@manaraproperties.in',
            tenant: 'tenant@manaraproperties.in',
        };
        const found = DEMO_ACCOUNTS[emailMap[role]];
        const token = `mock-jwt-${role}-${Date.now()}`;
        set({ user: found, token });
        return found;
    },
    logout: () => set({ user: null, token: null }),
    setHydrated: (hydrated) => set({ isHydrated: hydrated }),
}), {
    name: 'rentease-app-store',
    storage: createJSONStorage(() => AsyncStorage),
    onRehydrateStorage: () => (state) => {
        if (state?.language) {
            void i18n.changeLanguage(state.language);
        }
        state?.setHydrated(true);
    },
}));
