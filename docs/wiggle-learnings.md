# Wiggle: React and Motion learnings

From building [Wiggle](../src/experiments/Wiggle.tsx) with React 19 and Motion 15.

## React

- **Derive during render.** The wobble label is computed from `damping`, not stored in state, so the visible text and `aria-valuetext` can't drift apart.
- **A counter prop can act as a signal.** Incrementing `lineUp` triggers an effect in every card. The effect also runs on mount, so it must be harmless then.
- **Effects that start animations must stop them.** Return a cleanup that calls `.stop()`, or they keep running after unmount.
- **`key` controls what survives.** `key={active.id}` resets an experiment when you switch. `key={color}` keeps each card's position when the count changes.

## Motion values

- **They bypass rendering.** Per-frame values (position, velocity, springs) live in motion values and update the DOM without re-rendering.

  ```mermaid
  flowchart LR
    P["x, y<br>drag"] -->|useVelocity| V["vx, vy"]
    V -->|useTransform| D["straight, diagonal"]
    D -->|useSpring| J["jelly springs"]
    J -->|useTransform| M["CSS matrix()"]
    V -->|useTransform| S["speed"]
    S --> D
    S -->|"useTransform + useSpring"| F["fear, face"]
  ```

- **`useTransform(() => ...)` tracks what it reads.** It subscribes to every value whose `.get()` runs during render, so an early return before a `.get()` can miss a dependency.
- **`jump()` vs `set()`.** `jump()` moves a value with no animation and no leftover velocity.
- **Don't spring an angle.** It flips by 180° on a bounce and the card twists. Spring two components instead (`straight` and `diagonal`).

  <img src="wiggle-bounce.svg" alt="On a bounce, springing the angle twists the card through 180 degrees. Springing two components keeps the stretch direction." width="710">

## Drag

- **`x` and `y` are offsets from the layout position.** If the layout changes, reset or recalculate them. Changing the card count pushed cards out of the box.

  <img src="wiggle-offsets.svg" alt="With four cards, x = 401 puts the green card at the wall. With three cards its home is further right, so the same x puts it 68px outside the box." width="750">

- **`onDragTransitionEnd` doesn't fire if the glide is interrupted**, for example by a resize. Also listen for `animationCancel` with `useMotionValueEvent`.
- **Don't animate `transform` on the dragged element.** With ref constraints, Motion measures it as the drag starts, and a `whileTap` scale makes it misplace the walls. Seen in 15.0.2 and 15.0.3, not in 14.14.0.
- **Use variants to split gesture and effect.** The parent has `whileTap="pressed"`, and a child defines what `pressed` looks like. Each layer then has one transform job:

  <img src="wiggle-layers.svg" alt="jelly-card handles drag, jelly-squish inside it handles press, and jelly-body inside that handles speed." width="660">

- **`drag` already sets `touch-action: none` on the element.** Adding it to the container blocks page scrolling on touchscreens.

## Accessibility defaults

- **`whileTap` adds `tabIndex={0}`.** Set `tabIndex={-1}` if the element does nothing from the keyboard.
- **Motion values ignore reduced motion unless you handle it.** Use `useReducedMotion()` to zero the limits and turn off `dragMomentum`. It only reads the setting on mount.
