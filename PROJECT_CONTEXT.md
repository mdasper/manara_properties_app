# PROJECT_CONTEXT.md

PRODUCT: RentEase manages 3 rental properties for one owner (MANARA HOMES, MANARA CENTER, GRANDEUR GOLD). Currency is ₹ (Indian format, e.g. ₹12,000). Languages: English and Tamil, toggle anywhere.

ROLES
- Admin: full access (add/edit/delete everything, approves requests).
- Manager: assigned properties only. Restricted actions (add tenant, remove tenant, edit rent, edit details) create an Approval Request instead of applying directly. Restricted buttons show a lock icon + "Approval required" tooltip. Approval forms show an amber banner "This action needs Admin approval" and a "Send for Approval" button.
- Tenant: own data only. Friendlier UI, larger text (base 16-18px), simpler layouts.

DESIGN SYSTEM
Primary deep blue #1E3A8A. Success/Paid/Occupied/Approved green #16A34A. Danger/Overdue/Vacant/Rejected red #DC2626. Warning/Pending amber #F59E0B. Background #F8FAFC. Cards white, 16px radius, soft layered shadow. Text slate-900/600/400. Light mode only. Inter font (Noto Sans Tamil automatically when language is Tamil). 8px spacing grid. Status chips: tinted background (10-12% of colour) + solid text + small dot.

MOTION RULES (premium feel is a hard requirement)
- Animate only transform and opacity (native thread, 60fps). Use Reanimated; use Moti for declarative cases.
- Spring presets: gentle {damping 20, stiffness 180}, snappy {damping 18, stiffness 300}, bouncy {damping 12, stiffness 220}. Durations: micro 150ms, standard 280ms, large 450ms. Easing: cubic-bezier(0.22, 1, 0.36, 1).
- Every screen: staggered entrance (FadeInDown, translateY 16 to 0, 60ms stagger per item, max 8 items).
- Every pressable: scale to 0.97 on press with spring + light haptic.
- Numbers (₹ amounts, counts) count up on first appearance.
- Loading = shimmer skeletons, never spinners on full screens.
- Lists: items animate in; swipe/long-press where relevant.
- Success moments (payment saved, approved, request sent): animated SVG checkmark draw + toast.
- Dialogs/sheets: spring scale/slide with blurred backdrop.
- Tab changes: cross-fade; stack navigation: native slide; shared active-pill animation in bottom nav.
- Respect "Reduce Motion": fall back to simple fades.
- Never block interaction during an animation.

ARCHITECTURE RULES
- TypeScript strict. No `any`.
- All data access via repository interfaces in src/data/repositories (mock implementation with real MANARA data now, Supabase later). Screens never import mock data directly.
- Zustand stores per domain, persisted with AsyncStorage.
- Role route groups in Expo Router with guards. Shared UI components, no duplicated screens across roles unless the behaviour differs.
- All strings via i18n keys (en.json, ta.json). No hard-coded UI text.
- Every list/screen needs: loading skeleton, empty state, error state.
- Small files, named exports, reusable hooks.
