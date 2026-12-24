import {
  animate,
  motion,
  useMotionValue,
  useMotionValueEvent,
  useReducedMotion,
  useSpring,
  useTransform,
  useVelocity,
  type MotionValue,
} from "motion/react";
import { useEffect, useRef, useState, type RefObject } from "react";

// The same five colours as the logo (docs/banner.svg and public/favicon.svg). Change them together.
const COLORS = ["#d9705f", "#e0b252", "#6fa88a", "#6c9bc0", "#9a86bd"];

// How fast (in pixels per second) a card has to move to reach full stretch.
const FULL_STRETCH_SPEED = 3000;
// The most a card can stretch or squash: 0.35 means up to 35% longer and 35% thinner.
const MAX_STRETCH = 0.35;
// The most a card leans into the direction of travel, in degrees.
const MAX_TILT = 12;
// A thrown card starts to worry at the first speed and is terrified at the second (pixels per second).
const SCARY_SPEEDS = [50, 400];

export function Wiggle() {
  const [count, setCount] = useState(4);
  // Lower damping = the spring loses energy slower = more wobble.
  const [damping, setDamping] = useState(8);
  const wobble = damping < 8 ? "jelly" : damping < 18 ? "bouncy" : "firm";
  // Bumping this number tells every card to slide home (see JellyCard).
  const [lineUp, setLineUp] = useState(0);
  // A ref points at a real DOM element; the cards use it as the walls of their box.
  const boxRef = useRef<HTMLDivElement>(null);

  // A different number of cards re-centres the row, which moves every card's home.
  // x and y are offsets from home, so without lining up, a card near a wall could end up outside the box.
  const changeCount = (next: number) => {
    setCount(next);
    setLineUp((n) => n + 1);
  };

  return (
    <div className="panel">
      <div ref={boxRef} className="jelly-box">
        {COLORS.slice(0, count).map((color) => (
          <JellyCard key={color} color={color} damping={damping} boxRef={boxRef} lineUp={lineUp} />
        ))}
      </div>

      {/* Screen readers already announce each slider's value, so the visible copies next to them are hidden from them. */}
      <div className="controls">
        <label className="row">
          Cards
          <input type="range" min={1} max={COLORS.length} value={count} onChange={(e) => changeCount(Number(e.target.value))} />
          <output aria-hidden>{count}</output>
        </label>
        <label className="row">
          Wobbliness
          {/* The slider runs "backwards": sliding right lowers damping, which adds wobble. */}
          <input
            type="range"
            min={3}
            max={30}
            value={33 - damping}
            // Screen readers say this instead of the raw number, which means nothing on its own.
            aria-valuetext={wobble}
            onChange={(e) => setDamping(33 - Number(e.target.value))}
          />
          <output aria-hidden>{wobble}</output>
        </label>
        <button className="button" onClick={() => setLineUp((n) => n + 1)}>
          Line up
        </button>
      </div>
    </div>
  );
}

type JellyCardProps = {
  color: string;
  damping: number;
  boxRef: RefObject<HTMLDivElement | null>;
  lineUp: number;
};

function JellyCard({ color, damping, boxRef, lineUp }: JellyCardProps) {
  // Some people get dizzy or sick from animation and turn on "reduce motion" in their system settings.
  // For them, cards can still be dragged but stay rigid and stop where they're dropped.
  // (Motion reads the setting when the card first appears, so changing it needs a page refresh.)
  const reduceMotion = useReducedMotion();
  const maxStretch = reduceMotion ? 0 : MAX_STRETCH;
  const maxTilt = reduceMotion ? 0 : MAX_TILT;

  // 1. Position. Motion values hold numbers that change every frame
  //    WITHOUT re-rendering React. Dragging updates them directly.
  const x = useMotionValue(0);
  const y = useMotionValue(0);

  // 2. Speed. useVelocity gives "how fast is x changing", in pixels per second.
  const vx = useVelocity(x);
  const vy = useVelocity(y);

  const speed = useTransform(() => Math.hypot(vx.get(), vy.get()));

  // 3. Stretch. The faster a card moves, the more it stretches along its path and thins out across it.
  //    We store that as two numbers instead of an amount and an angle:
  //      straight: + is wide, - is tall        diagonal: + leans towards ↘, - towards ↗
  //    When a card bounces, its angle jumps by 180°, and a spring following it would twist the card around.
  //    These two stay the same, because stretching along → and along ← looks identical.
  //    useTransform(() => ...) recalculates whenever any motion value it reads changes.
  const amount = useTransform(() => Math.min(maxStretch, speed.get() / FULL_STRETCH_SPEED));
  // "|| 1" avoids dividing by zero when the card is still.
  const straight = useTransform(() => (amount.get() * (vx.get() ** 2 - vy.get() ** 2)) / (speed.get() ** 2 || 1));
  const diagonal = useTransform(() => (amount.get() * 2 * vx.get() * vy.get()) / (speed.get() ** 2 || 1));

  // 4. Jelly. Springs follow the stretch but overshoot and wobble before settling.
  //    This is what makes the card jiggle after a sudden stop.
  const spring = { stiffness: 300, damping, mass: 0.8 };
  const jellyStraight = useSpring(straight, spring);
  const jellyDiagonal = useSpring(diagonal, spring);
  // CSS has no "stretch diagonally" function, so we write the matrix ourselves: matrix(width, slant, slant, height, 0, 0).
  const jellyTransform = useTransform(() => {
    const s = jellyStraight.get();
    const d = jellyDiagonal.get();
    return `matrix(${1 + s}, ${d}, ${d}, ${1 - s}, 0, 0)`;
  });
  // Lean into the direction of travel, like a jelly being dragged.
  const rotate = useSpring(useTransform(vx, [-2000, 2000], [-maxTilt, maxTilt], { clamp: true }), spring);

  // 5. Fear. 0 = calm, 1 = terrified. Only a card that has been let go gets scared:
  //    "thrown" is 1 after you release it and 0 while you hold it.
  const thrown = useMotionValue(0);
  const speedFear = useTransform(speed, SCARY_SPEEDS, [0, 1]);
  // This spring has enough damping not to wobble, so the face changes smoothly.
  const fear = useSpring(useTransform(() => thrown.get() * speedFear.get()), { stiffness: 600, damping: 50 });

  // A flight can end in two ways: the card comes to rest (onDragTransitionEnd, below), or something interrupts it,
  // like resizing the window. Without this, the card would still count as thrown and look scared when next moved.
  const endFlight = () => thrown.set(0);
  useMotionValueEvent(x, "animationCancel", endFlight);
  useMotionValueEvent(y, "animationCancel", endFlight);

  // "Line up": whenever the number changes, slide home with a spring.
  // useEffect runs code AFTER React has drawn the screen, and again each time a value in [ ] changes.
  // (It also runs once on first load, when the card is already home, so nothing visible happens.)
  useEffect(() => {
    thrown.set(0); // sliding home isn't scary
    if (reduceMotion) {
      // jump() moves there instantly, with no animation and no leftover speed.
      x.jump(0);
      y.jump(0);
      return;
    }
    const toHome = { type: "spring", stiffness: 200, damping: 14 } as const;
    const ax = animate(x, 0, toHome);
    const ay = animate(y, 0, toHome);
    // The "cleanup": stop the animation if the card disappears mid-slide.
    return () => {
      ax.stop();
      ay.stop();
    };
  }, [lineUp, x, y, thrown, reduceMotion]);

  return (
    <motion.div
      className="jelly-card"
      style={{ x, y, rotate }}
      drag
      dragConstraints={boxRef}
      dragElastic={reduceMotion ? 0 : 0.15}
      dragMomentum={!reduceMotion}
      onDragStart={() => thrown.set(0)}
      onDragEnd={() => thrown.set(reduceMotion ? 0 : 1)}
      onDragTransitionEnd={endFlight}
      // When thrown, the card keeps gliding and bounces off the walls of the box.
      dragTransition={{ bounceStiffness: 500, bounceDamping: 12 }}
      // Turns on the "pressed" look of the layer below.
      whileTap={reduceMotion ? undefined : "pressed"}
      // whileTap makes an element reachable with the Tab key. Cards only respond to dragging, so skip them.
      tabIndex={-1}
      whileDrag={{ zIndex: 1, cursor: "grabbing" }}
    >
      {/* Squish on press: wider and flatter, like pushing down on jelly.
          This needs its own layer. Motion measures the dragged element as a drag starts, and a squish running
          on that same element makes it misjudge where the walls are. */}
      <motion.div className="jelly-squish" variants={{ pressed: { scaleX: 1.12, scaleY: 0.88 } }}>
        <motion.div className="jelly-body" style={{ background: color, transform: jellyTransform }}>
          <Face vx={vx} vy={vy} fear={fear} />
        </motion.div>
      </motion.div>
    </motion.div>
  );
}

type FaceProps = {
  vx: MotionValue<number>;
  vy: MotionValue<number>;
  fear: MotionValue<number>;
};

// The eyes look where the card is going. The more fear, the more the face changes:
// wide eyes, tiny pupils, worried eyebrows, and a smile that fades into a scream.
function Face({ vx, vy, fear }: FaceProps) {
  const lookX = useTransform(vx, [-1500, 1500], [-3.5, 3.5], { clamp: true });
  const lookY = useTransform(vy, [-1500, 1500], [-3, 3], { clamp: true });
  const eyeScale = useTransform(fear, [0, 1], [1, 1.35]);
  const pupilScale = useTransform(fear, [0, 1], [1, 0.5]);
  const calm = useTransform(fear, [0, 1], [1, 0]);

  return (
    <div className="jelly-face" aria-hidden>
      <div className="jelly-eyes">
        <motion.span className="jelly-eye" style={{ scale: eyeScale }}>
          <motion.span className="jelly-brow" style={{ opacity: fear, rotate: -20 }} />
          <motion.span className="jelly-pupil" style={{ x: lookX, y: lookY, scale: pupilScale }} />
        </motion.span>
        <motion.span className="jelly-eye" style={{ scale: eyeScale }}>
          <motion.span className="jelly-brow" style={{ opacity: fear, rotate: 20 }} />
          <motion.span className="jelly-pupil" style={{ x: lookX, y: lookY, scale: pupilScale }} />
        </motion.span>
      </div>
      <div className="jelly-mouth">
        <motion.span className="jelly-smile" style={{ opacity: calm }} />
        <motion.span className="jelly-scream" style={{ opacity: fear, scale: fear }} />
      </div>
    </div>
  );
}
