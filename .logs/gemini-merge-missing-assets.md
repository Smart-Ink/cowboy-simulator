# Gemini Merge Missing Assets

These are presentation-only slots introduced or dimensionally changed by the
merged HUD. All have local CSS fallbacks, live DOM text, and semantic icons.
They remain missing as approved user artwork and do not block local play.

## Recommended next production batch

1. `hud.frame.identity`
   - Desktop: 330 × 54 px.
   - Desktop compact/tablet: 220 × 52 px.
   - Phone landscape: 174 × 50 px.
   - Nine-slice: 18/22/18/22; transparent or low-opacity center.

2. `hud.frame.resource-ribbon`
   - Desktop: up to 640 × 48 px.
   - Tablet: up to 430 × 46 px.
   - Phone landscape: 294 × 46 px wide; 258 × 46 px compact.
   - Frame must allow independent live resource capsules.

3. `ui.badge.resource`
   - Desktop capsule: 92 × 48 px.
   - Phone capsule: 64 × 46 px; compact target may use 56 × 46 px.
   - Nine-slice: 12/14/12/14; no baked label, value, or icon.

4. `hud.frame.time-controls`
   - Desktop: 146 × 42 px.
   - Phone compact: 86 × 42 px.
   - Nine-slice: 14/16/14/16; selected speed remains a live control layer.

5. `hud.frame.system-controls`
   - Desktop: up to 190 × 46 px.
   - Phone: 88 × 46 px persistent plus existing disclosure menu.
   - Nine-slice: 14/16/14/16.

6. `hud.frame.command-dock`
   - Closed launcher: 104 × 50 px desktop; 92 × 46 px phone.
   - Expanded desktop: 620 × 134 px.
   - Expanded phone: 330 × 286 px maximum.
   - Nine-slice: 18/22/18/22; command buttons remain separate live controls.

7. `hud.frame.objective-panel`
   - Desktop: 292 × 190 px.
   - Phone expanded: 250 × 260 px maximum.
   - Nine-slice: 18/22/18/22; illustrated header may include decoration only.

8. `hud.frame.objective-chip`
   - Desktop: 292 × 76 px.
   - Phone: 218 × 72 px.
   - Nine-slice: 16/18/16/18.

9. `hud.frame.build-tray`
   - Desktop: up to 900 × 104 px.
   - Phone landscape: up to 670 × 100 px.
   - Nine-slice: 18/22/18/22; selectors, validation, confirm, and cancel remain
     live DOM controls.

10. `ui.frame.mobile-landscape-overlay`
    - Compact: 42–48% viewport width by available height.
    - Expanded: 55–65% viewport width by available height.
    - Use the approved whimsical western frame family and a translucent center.

## Art constraints

- Whimsical high-resolution isometric pixel art, warm and colorful.
- No text, numbers, prices, dates, statuses, or control labels baked into art.
- Transparent centers for nine-slice surfaces where the ranch should remain
  visible.
- Do not mirror asymmetric decoration between directions or variants.
- Supply source revisions plus optimized runtime copies only after approval.
