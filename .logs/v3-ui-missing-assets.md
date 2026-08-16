# Cowboy Simulator V3.2 UI Missing Assets

Generated: 2026-08-16T04:29:30.381Z

This targeted report excludes worker, cattle, vehicle, and environment animation gaps. The approved ranch crest and primary overlay frame are integrated and therefore omitted.

All 58 listed slots have dimension-compatible local fallbacks and remain missing as approved user artwork. Fallbacks do not block local gameplay and are not approved final assets.

## desktop HUD

- `hud.frame.identity`
  - Target component: RanchIdentity
  - Source recommendation: approved user-authored transparent PNG, WebP, or SVG matching the V3 art bible
  - Runtime size: 370x64
  - Nine-slice metadata: required: 20/20/20/20
  - Shared across breakpoints: yes
  - Phone-specific variant required: no
  - Current fallback: `css-nine-slice-compatible` (not approved final art)
- `hud.frame.resource-ribbon`
  - Target component: ResourceRibbon
  - Source recommendation: approved user-authored transparent PNG, WebP, or SVG matching the V3 art bible
  - Runtime size: 690x64
  - Nine-slice metadata: required: 20/20/20/20
  - Shared across breakpoints: yes
  - Phone-specific variant required: no
  - Current fallback: `css-nine-slice-compatible` (not approved final art)
- `hud.frame.system-controls`
  - Target component: SystemControls
  - Source recommendation: approved user-authored transparent PNG, WebP, or SVG matching the V3 art bible
  - Runtime size: 190x52
  - Nine-slice metadata: required: 16/16/16/16
  - Shared across breakpoints: yes
  - Phone-specific variant required: no
  - Current fallback: `css-nine-slice-compatible` (not approved final art)
- `hud.frame.time-controls`
  - Target component: TimeControls
  - Source recommendation: approved user-authored transparent PNG, WebP, or SVG matching the V3 art bible
  - Runtime size: 170x52
  - Nine-slice metadata: required: 16/16/16/16
  - Shared across breakpoints: yes
  - Phone-specific variant required: no
  - Current fallback: `css-nine-slice-compatible` (not approved final art)

## phone-landscape HUD

- `hud.frame.phone-resource-summary`
  - Target component: ResourceRibbon compact
  - Source recommendation: approved user-authored transparent PNG, WebP, or SVG matching the V3 art bible
  - Runtime size: 326x52
  - Nine-slice metadata: required: 14/14/14/14
  - Shared across breakpoints: no
  - Phone-specific variant required: yes
  - Current fallback: `css-nine-slice-compatible` (not approved final art)
- `hud.frame.phone-system-menu`
  - Target component: SystemMenu
  - Source recommendation: approved user-authored transparent PNG, WebP, or SVG matching the V3 art bible
  - Runtime size: 184x146
  - Nine-slice metadata: required: 14/14/14/14
  - Shared across breakpoints: no
  - Phone-specific variant required: yes
  - Current fallback: `css-nine-slice-compatible` (not approved final art)

## tablet HUD

- `hud.frame.tablet-cluster`
  - Target component: Tablet HUD clusters
  - Source recommendation: approved user-authored transparent PNG, WebP, or SVG matching the V3 art bible
  - Runtime size: 400x54
  - Nine-slice metadata: required: 16/16/16/16
  - Shared across breakpoints: yes
  - Phone-specific variant required: no
  - Current fallback: `css-nine-slice-compatible` (not approved final art)

## overlay windows

- `hud.frame.inspector`
  - Target component: Inspector
  - Source recommendation: approved user-authored transparent PNG, WebP, or SVG matching the V3 art bible
  - Runtime size: 330x600
  - Nine-slice metadata: required: 28/28/28/28
  - Shared across breakpoints: yes
  - Phone-specific variant required: no
  - Current fallback: `css-nine-slice-compatible` (not approved final art)
- `ui.frame.filter-popover`
  - Target component: GameFilterPopover
  - Source recommendation: approved user-authored transparent PNG, WebP, or SVG matching the V3 art bible
  - Runtime size: 520x190
  - Nine-slice metadata: required: 12/16/12/16
  - Shared across breakpoints: yes
  - Phone-specific variant required: no
  - Current fallback: `css-nine-slice-compatible` (not approved final art)
- `ui.frame.game-section`
  - Target component: GameSection
  - Source recommendation: approved user-authored transparent PNG, WebP, or SVG matching the V3 art bible
  - Runtime size: 520x180
  - Nine-slice metadata: required: 12/16/12/16
  - Shared across breakpoints: yes
  - Phone-specific variant required: no
  - Current fallback: `css-nine-slice-compatible` (not approved final art)
- `ui.frame.game-toolbar`
  - Target component: GameToolbar
  - Source recommendation: approved user-authored transparent PNG, WebP, or SVG matching the V3 art bible
  - Runtime size: 520x52
  - Nine-slice metadata: required: 12/16/12/16
  - Shared across breakpoints: yes
  - Phone-specific variant required: no
  - Current fallback: `css-nine-slice-compatible` (not approved final art)
- `ui.frame.list-row`
  - Target component: GameListRow
  - Source recommendation: approved user-authored transparent PNG, WebP, or SVG matching the V3 art bible
  - Runtime size: 520x56
  - Nine-slice metadata: required: 12/16/12/16
  - Shared across breakpoints: yes
  - Phone-specific variant required: no
  - Current fallback: `css-nine-slice-compatible` (not approved final art)
- `ui.frame.modal-actions`
  - Target component: GameModalActions
  - Source recommendation: approved user-authored transparent PNG, WebP, or SVG matching the V3 art bible
  - Runtime size: 360x52
  - Nine-slice metadata: required: 12/16/12/16
  - Shared across breakpoints: yes
  - Phone-specific variant required: no
  - Current fallback: `css-nine-slice-compatible` (not approved final art)
- `ui.frame.secondary-overlay`
  - Target component: GameWindow secondary
  - Source recommendation: approved user-authored transparent PNG, WebP, or SVG matching the V3 art bible
  - Runtime size: 1140x760
  - Nine-slice metadata: required: 32/36/30/36
  - Shared across breakpoints: yes
  - Phone-specific variant required: no
  - Current fallback: `css-nine-slice-compatible` (not approved final art)
- `ui.frame.select`
  - Target component: GameSelect
  - Source recommendation: approved user-authored transparent PNG, WebP, or SVG matching the V3 art bible
  - Runtime size: 180x44
  - Nine-slice metadata: required: 12/16/12/16
  - Shared across breakpoints: yes
  - Phone-specific variant required: no
  - Current fallback: `css-nine-slice-compatible` (not approved final art)
- `ui.frame.window-header`
  - Target component: GameWindowHeader
  - Source recommendation: approved user-authored transparent PNG, WebP, or SVG matching the V3 art bible
  - Runtime size: 520x52
  - Nine-slice metadata: required: 12/16/12/16
  - Shared across breakpoints: yes
  - Phone-specific variant required: no
  - Current fallback: `css-nine-slice-compatible` (not approved final art)

## modal frames

- `ui.frame.confirmation-modal`
  - Target component: GameModal confirmation
  - Source recommendation: approved user-authored transparent PNG, WebP, or SVG matching the V3 art bible
  - Runtime size: 520x300
  - Nine-slice metadata: required: 30/34/28/34
  - Shared across breakpoints: yes
  - Phone-specific variant required: no
  - Current fallback: `css-nine-slice-compatible` (not approved final art)

## buttons

- `ui.button.danger.normal`
  - Target component: GameDangerButton
  - Source recommendation: approved user-authored transparent PNG, WebP, or SVG matching the V3 art bible
  - Runtime size: 160x44
  - Nine-slice metadata: required: 12/18/12/18
  - Shared across breakpoints: yes
  - Phone-specific variant required: no
  - Current fallback: `css-live-control` (not approved final art)
- `ui.button.icon.normal`
  - Target component: GameIconButton
  - Source recommendation: approved user-authored transparent PNG, WebP, or SVG matching the V3 art bible
  - Runtime size: 44x44
  - Nine-slice metadata: required: 10/12/10/12
  - Shared across breakpoints: yes
  - Phone-specific variant required: no
  - Current fallback: `css-live-control` (not approved final art)
- `ui.button.primary.disabled`
  - Target component: GamePrimaryButton disabled
  - Source recommendation: approved user-authored transparent PNG, WebP, or SVG matching the V3 art bible
  - Runtime size: 160x44
  - Nine-slice metadata: required: 12/18/12/18
  - Shared across breakpoints: yes
  - Phone-specific variant required: no
  - Current fallback: `css-live-control` (not approved final art)
- `ui.button.primary.hover`
  - Target component: GamePrimaryButton hover
  - Source recommendation: approved user-authored transparent PNG, WebP, or SVG matching the V3 art bible
  - Runtime size: 160x44
  - Nine-slice metadata: required: 12/18/12/18
  - Shared across breakpoints: yes
  - Phone-specific variant required: no
  - Current fallback: `css-live-control` (not approved final art)
- `ui.button.primary.normal`
  - Target component: GamePrimaryButton normal
  - Source recommendation: approved user-authored transparent PNG, WebP, or SVG matching the V3 art bible
  - Runtime size: 160x44
  - Nine-slice metadata: required: 12/18/12/18
  - Shared across breakpoints: yes
  - Phone-specific variant required: no
  - Current fallback: `css-live-control` (not approved final art)
- `ui.button.secondary.normal`
  - Target component: GameSecondaryButton
  - Source recommendation: approved user-authored transparent PNG, WebP, or SVG matching the V3 art bible
  - Runtime size: 160x44
  - Nine-slice metadata: required: 12/18/12/18
  - Shared across breakpoints: yes
  - Phone-specific variant required: no
  - Current fallback: `css-live-control` (not approved final art)

## tabs

- `ui.tab.active`
  - Target component: GameTab selected
  - Source recommendation: approved user-authored transparent PNG, WebP, or SVG matching the V3 art bible
  - Runtime size: 132x44
  - Nine-slice metadata: required: 12/16/12/16
  - Shared across breakpoints: yes
  - Phone-specific variant required: no
  - Current fallback: `css-live-control` (not approved final art)
- `ui.tab.normal`
  - Target component: GameTab normal
  - Source recommendation: approved user-authored transparent PNG, WebP, or SVG matching the V3 art bible
  - Runtime size: 132x44
  - Nine-slice metadata: required: 12/16/12/16
  - Shared across breakpoints: yes
  - Phone-specific variant required: no
  - Current fallback: `css-live-control` (not approved final art)

## badges/chips

- `ui.badge.resource`
  - Target component: ResourceBadge
  - Source recommendation: approved user-authored transparent PNG, WebP, or SVG matching the V3 art bible
  - Runtime size: 96x58
  - Nine-slice metadata: required: 12/14/12/14
  - Shared across breakpoints: yes
  - Phone-specific variant required: no
  - Current fallback: `css-live-control` (not approved final art)
- `ui.badge.status`
  - Target component: StatusChip
  - Source recommendation: approved user-authored transparent PNG, WebP, or SVG matching the V3 art bible
  - Runtime size: 88x24
  - Nine-slice metadata: required: 10/12/10/12
  - Shared across breakpoints: yes
  - Phone-specific variant required: no
  - Current fallback: `css-live-control` (not approved final art)
- `ui.notification.info`
  - Target component: NotificationFrame info
  - Source recommendation: approved user-authored transparent PNG, WebP, or SVG matching the V3 art bible
  - Runtime size: 360x56
  - Nine-slice metadata: required: 14/18/14/18
  - Shared across breakpoints: yes
  - Phone-specific variant required: no
  - Current fallback: `css-live-control` (not approved final art)
- `ui.notification.success`
  - Target component: NotificationFrame success
  - Source recommendation: approved user-authored transparent PNG, WebP, or SVG matching the V3 art bible
  - Runtime size: 360x56
  - Nine-slice metadata: required: 14/18/14/18
  - Shared across breakpoints: yes
  - Phone-specific variant required: no
  - Current fallback: `css-live-control` (not approved final art)
- `ui.notification.warning`
  - Target component: NotificationFrame warning
  - Source recommendation: approved user-authored transparent PNG, WebP, or SVG matching the V3 art bible
  - Runtime size: 360x56
  - Nine-slice metadata: required: 14/18/14/18
  - Shared across breakpoints: yes
  - Phone-specific variant required: no
  - Current fallback: `css-live-control` (not approved final art)

## progress bars

- `ui.progress.standard`
  - Target component: GameProgress
  - Source recommendation: approved user-authored transparent PNG, WebP, or SVG matching the V3 art bible
  - Runtime size: 180x10
  - Nine-slice metadata: required: 4/6/4/6
  - Shared across breakpoints: yes
  - Phone-specific variant required: no
  - Current fallback: `css-live-control` (not approved final art)

## resource icons

- `icon.resource.cash`
  - Target component: ResourceBadge cash
  - Source recommendation: approved user-authored transparent PNG, WebP, or SVG matching the V3 art bible
  - Runtime size: 24x24
  - Nine-slice metadata: not required
  - Shared across breakpoints: yes
  - Phone-specific variant required: no
  - Current fallback: `lucide-dom-icon` (not approved final art)
- `icon.resource.cattle`
  - Target component: ResourceBadge cattle
  - Source recommendation: approved user-authored transparent PNG, WebP, or SVG matching the V3 art bible
  - Runtime size: 24x24
  - Nine-slice metadata: not required
  - Shared across breakpoints: yes
  - Phone-specific variant required: no
  - Current fallback: `lucide-dom-icon` (not approved final art)
- `icon.resource.diesel`
  - Target component: ResourceBadge diesel
  - Source recommendation: approved user-authored transparent PNG, WebP, or SVG matching the V3 art bible
  - Runtime size: 24x24
  - Nine-slice metadata: not required
  - Shared across breakpoints: yes
  - Phone-specific variant required: no
  - Current fallback: `lucide-dom-icon` (not approved final art)
- `icon.resource.feed`
  - Target component: ResourceBadge feed
  - Source recommendation: approved user-authored transparent PNG, WebP, or SVG matching the V3 art bible
  - Runtime size: 24x24
  - Nine-slice metadata: not required
  - Shared across breakpoints: yes
  - Phone-specific variant required: no
  - Current fallback: `lucide-dom-icon` (not approved final art)
- `icon.resource.gasoline`
  - Target component: ResourceBadge gasoline
  - Source recommendation: approved user-authored transparent PNG, WebP, or SVG matching the V3 art bible
  - Runtime size: 24x24
  - Nine-slice metadata: not required
  - Shared across breakpoints: yes
  - Phone-specific variant required: no
  - Current fallback: `lucide-dom-icon` (not approved final art)
- `icon.resource.water`
  - Target component: ResourceBadge water
  - Source recommendation: approved user-authored transparent PNG, WebP, or SVG matching the V3 art bible
  - Runtime size: 24x24
  - Nine-slice metadata: not required
  - Shared across breakpoints: yes
  - Phone-specific variant required: no
  - Current fallback: `lucide-dom-icon` (not approved final art)

## launcher icons

- `hud.frame.management-launcher`
  - Target component: ManagementLauncher
  - Source recommendation: approved user-authored transparent PNG, WebP, or SVG matching the V3 art bible
  - Runtime size: 52x52
  - Nine-slice metadata: required: 14/14/14/14
  - Shared across breakpoints: yes
  - Phone-specific variant required: no
  - Current fallback: `css-nine-slice-compatible` (not approved final art)
- `icon.ui.build`
  - Target component: ManagementLauncher build
  - Source recommendation: approved user-authored transparent PNG, WebP, or SVG matching the V3 art bible
  - Runtime size: 24x24
  - Nine-slice metadata: not required
  - Shared across breakpoints: yes
  - Phone-specific variant required: no
  - Current fallback: `lucide-dom-icon` (not approved final art)
- `icon.ui.management`
  - Target component: ManagementLauncher management
  - Source recommendation: approved user-authored transparent PNG, WebP, or SVG matching the V3 art bible
  - Runtime size: 24x24
  - Nine-slice metadata: not required
  - Shared across breakpoints: yes
  - Phone-specific variant required: no
  - Current fallback: `lucide-dom-icon` (not approved final art)

## action icons

- `hud.frame.contextual-dock`
  - Target component: ContextualDock
  - Source recommendation: approved user-authored transparent PNG, WebP, or SVG matching the V3 art bible
  - Runtime size: 320x52
  - Nine-slice metadata: required: 16/16/16/16
  - Shared across breakpoints: yes
  - Phone-specific variant required: no
  - Current fallback: `css-nine-slice-compatible` (not approved final art)
- `icon.action.buy`
  - Target component: ContextActionButton buy
  - Source recommendation: approved user-authored transparent PNG, WebP, or SVG matching the V3 art bible
  - Runtime size: 22x22
  - Nine-slice metadata: not required
  - Shared across breakpoints: yes
  - Phone-specific variant required: no
  - Current fallback: `lucide-dom-icon` (not approved final art)
- `icon.action.maintain`
  - Target component: ContextActionButton maintain
  - Source recommendation: approved user-authored transparent PNG, WebP, or SVG matching the V3 art bible
  - Runtime size: 22x22
  - Nine-slice metadata: not required
  - Shared across breakpoints: yes
  - Phone-specific variant required: no
  - Current fallback: `lucide-dom-icon` (not approved final art)
- `icon.action.move`
  - Target component: ContextActionButton move
  - Source recommendation: approved user-authored transparent PNG, WebP, or SVG matching the V3 art bible
  - Runtime size: 22x22
  - Nine-slice metadata: not required
  - Shared across breakpoints: yes
  - Phone-specific variant required: no
  - Current fallback: `lucide-dom-icon` (not approved final art)
- `icon.action.refill`
  - Target component: ContextActionButton refill
  - Source recommendation: approved user-authored transparent PNG, WebP, or SVG matching the V3 art bible
  - Runtime size: 22x22
  - Nine-slice metadata: not required
  - Shared across breakpoints: yes
  - Phone-specific variant required: no
  - Current fallback: `lucide-dom-icon` (not approved final art)
- `icon.action.repair`
  - Target component: ContextActionButton repair
  - Source recommendation: approved user-authored transparent PNG, WebP, or SVG matching the V3 art bible
  - Runtime size: 22x22
  - Nine-slice metadata: not required
  - Shared across breakpoints: yes
  - Phone-specific variant required: no
  - Current fallback: `lucide-dom-icon` (not approved final art)
- `icon.action.sell`
  - Target component: ContextActionButton sell
  - Source recommendation: approved user-authored transparent PNG, WebP, or SVG matching the V3 art bible
  - Runtime size: 22x22
  - Nine-slice metadata: not required
  - Shared across breakpoints: yes
  - Phone-specific variant required: no
  - Current fallback: `lucide-dom-icon` (not approved final art)

## system icons

- `icon.ui.alert`
  - Target component: SystemControls alert
  - Source recommendation: approved user-authored transparent PNG, WebP, or SVG matching the V3 art bible
  - Runtime size: 22x22
  - Nine-slice metadata: not required
  - Shared across breakpoints: yes
  - Phone-specific variant required: no
  - Current fallback: `lucide-dom-icon` (not approved final art)
- `icon.ui.quality`
  - Target component: SystemControls quality
  - Source recommendation: approved user-authored transparent PNG, WebP, or SVG matching the V3 art bible
  - Runtime size: 22x22
  - Nine-slice metadata: not required
  - Shared across breakpoints: yes
  - Phone-specific variant required: no
  - Current fallback: `lucide-dom-icon` (not approved final art)
- `icon.ui.settings`
  - Target component: SystemControls settings
  - Source recommendation: approved user-authored transparent PNG, WebP, or SVG matching the V3 art bible
  - Runtime size: 22x22
  - Nine-slice metadata: not required
  - Shared across breakpoints: yes
  - Phone-specific variant required: no
  - Current fallback: `lucide-dom-icon` (not approved final art)
- `icon.ui.sound`
  - Target component: SystemControls sound
  - Source recommendation: approved user-authored transparent PNG, WebP, or SVG matching the V3 art bible
  - Runtime size: 22x22
  - Nine-slice metadata: not required
  - Shared across breakpoints: yes
  - Phone-specific variant required: no
  - Current fallback: `lucide-dom-icon` (not approved final art)

## responsive variants

- `icon.ui.rotate-device`
  - Target component: OrientationGate guidance
  - Source recommendation: approved user-authored transparent PNG, WebP, or SVG matching the V3 art bible
  - Runtime size: 64x64
  - Nine-slice metadata: not required
  - Shared across breakpoints: no
  - Phone-specific variant required: yes
  - Current fallback: `lucide-dom-icon` (not approved final art)
- `ui.frame.mobile-landscape-overlay`
  - Target component: GameWindow phone compact
  - Source recommendation: approved user-authored transparent PNG, WebP, or SVG matching the V3 art bible
  - Runtime size: 388x360
  - Nine-slice metadata: required: 22/24/22/24
  - Shared across breakpoints: no
  - Phone-specific variant required: yes
  - Current fallback: `css-nine-slice-compatible` (not approved final art)
- `ui.frame.rotate-device-gate`
  - Target component: OrientationGate
  - Source recommendation: approved user-authored transparent PNG, WebP, or SVG matching the V3 art bible
  - Runtime size: 390x844
  - Nine-slice metadata: not required
  - Shared across breakpoints: no
  - Phone-specific variant required: yes
  - Current fallback: `css-illustrated-fallback` (not approved final art)

## Runtime integrity

- Broken runtime paths: 0
- Missing required source files: 0
- Functional text: live DOM
- Gameplay mutation authority: none
