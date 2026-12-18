# Phase 1 UI & Motion Audit — 20 Worst Inconsistencies

1. **Inconsistent Card Surfaces**: `Card`, `StatCard`, and `GlassCard` mix solid `#FFFFFF`, `#DCE6FF`, and `rgba(218,228,255,0.85)` across screens.
2. **Hardcoded Hex Colors**: Several screens (`welcome.jsx`, `login.jsx`, `AdminDashboardView.jsx`, `AppDrawer.jsx`) use inline hex literals (`#0B1330`, `#0D1B4C`, `#E0E7FF`) instead of theme tokens.
3. **Raw `Image` vs `AppImage`**: Some screens use `expo-image` directly without a unified monogram/gradient fallback when `uri` is empty or offline.
4. **Inconsistent Motion Durations**: Mix of `150ms`, `280ms`, `380ms`, and `680ms` across transitions instead of unified `micro (120ms)`, `standard (240ms)`, `screen (320ms)`, `hero (450ms)`.
5. **List Stagger Re-Animation**: `FadeInStagger` can re-trigger on filter/tab re-renders instead of running once on first mount.
6. **Scroll-Linked Tab Bar**: Bottom navigation bar stays fixed on scroll instead of hiding on scroll-down / showing on scroll-up.
7. **Detail Screen Hero Parallax**: `property/[id].jsx` and `tenant/[id].jsx` lack unified scroll-linked hero parallax + collapsing header.
8. **Touch Target Sizes**: Some secondary icon buttons and filter chips are under `44x44pt` (`36px`–`38px`).
9. **Missing Accessibility Labels**: Several `PressableScale` cards and icon-only buttons lack `accessibilityLabel` and `accessibilityRole`.
10. **Status Indicators**: A few status chips rely on color + dot without a semantic icon for color-blind accessibility.
11. **Empty State Consistency**: Some list screens use plain text instead of the illustrated `EmptyState` component.
12. **Skeleton Shimmer**: Loading states use static placeholders or spinners instead of a unified shimmer sweep matching final card geometry.
13. **Bottom Sheet Gestures**: `BottomSheet` lacks velocity-based drag-to-dismiss and snap points.
14. **Swipe Actions**: Approval, notification, and maintenance rows lack gesture-driven swipe-to-act with haptic threshold ticks.
15. **Pull-to-Refresh**: Uses default OS `RefreshControl` rather than a branded gold-ring indicator.
16. **Form Keyboard Handling**: Some forms lack sticky primary action bars above the keyboard.
17. **Destructive Confirmations**: A few delete/relieve actions need unified sheet-based confirmation.
18. **Tamil Text Line-Heights**: Long Tamil labels in tight chips/tabs risk clipping without explicit `lineHeight` tokens.
19. **Web/Desktop Framing**: Wide viewports stretch 390px mobile-first layouts without a max-width container.
20. **Reduced Motion**: Some custom Reanimated loops (`welcome.jsx`, `AdminDashboardView.jsx`) do not check `useReducedMotion()`.
