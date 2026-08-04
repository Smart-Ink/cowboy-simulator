# V3.2 Overlay Behavior

## Surface hierarchy

1. Persistent React Three Fiber ranch
2. HUD clusters and launcher
3. One primary nonblocking management window
4. Contextual inspector and action dock when no management window is open
5. Notifications
6. Blocking confirmation/onboarding/orientation surfaces

Changing the management route never replaces the ranch component. A
nonblocking management window leaves camera and world input available outside
its bounds. Blocking confirmation and onboarding surfaces set
`inputLocked=true`.

## Exclusivity and focus

- Opening management presentation suppresses the inspector and contextual dock
  without deleting authoritative selection.
- Returning to the ranch restores selection-derived presentation.
- Build mode suppresses the inspector and foreman chip.
- Escape closes the top `GameWindow`, and the opener regains focus.
- The launcher closes after a destination is chosen at every density, including
  phone landscape.
- Duplicate management windows cannot exist because the route selects a single
  primary surface.

## Responsive window widths

| Profile                 | Compact/default | Expanded        |
| ----------------------- | --------------- | --------------- |
| Desktop spacious        | up to 66–72%    | content-limited |
| Desktop compact         | up to 68–72%    | content-limited |
| Tablet landscape        | 62%             | 70%             |
| Phone landscape wide    | 46%             | 62%             |
| Phone landscape compact | 44%             | 60%             |

Phone windows start compact. The header expand button is deliberate user
disclosure for deep roster workflows. Windows begin below the persistent HUD
and preserve a world interaction region on the left.

## Roster and filters

Desktop retains the full data table. Tablet and phone collapse filters behind
a themed native disclosure. Phone cattle rows expose identity, stage, health,
and action priority; secondary columns remain available through expanded/deep
desktop-table presentation rather than a scaled-down desktop grid.

## Build mode

Construction stays over the ranch and continues to use
`validateBuildPreview` and the authoritative `construct` command. The tray
contains structure selection, cost in the option label, target cell,
confirm/cancel, and the exact validation reason. Quarter-turn presentation is
not exposed because current approved art is locked to the fixed isometric
view. Cancelling changes only transient build UI.

## Modals

Confirmation windows remain compact, centered, framed, and blocking. They do
not complete a sale or any other operation through animation. The command runs
only from its explicit confirmation action.

## Input boundaries

The overlay layer is pointer-transparent while the window itself receives
pointer events. Modals use a backdrop. The camera rig accepts the existing
`inputLocked` signal, and the scene remains mounted for every route,
orientation, and disclosure change.
