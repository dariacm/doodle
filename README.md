# <img src="docs/banner.svg" alt="doodle" width="720">

A collection of small, interactive experiments in React, covering motion, canvas and 3D. Each one explores a single idea and is short enough to read in one sitting.

Built with React 19, TypeScript, Vite and [Motion](https://motion.dev).

## Experiments

| Experiment | Description | Techniques |
|---|---|---|
| [Wiggle](src/experiments/Wiggle.tsx) | Cards that stretch in flight, squash against the walls and react to being thrown | Motion values, springs, drag gestures |

Planned: a drawing canvas, a floating-bubble physics simulation and a first 3D scene.

## Running locally

Requires [pnpm](https://pnpm.io) and Node 24.14.1 or later in the 24.x line, or 26.12.1 or later.

```bash
pnpm install
pnpm dev
```

| Command | Purpose |
|---|---|
| `pnpm dev` | Start the development server |
| `pnpm typecheck` | Check types |
| `pnpm build` | Create a production build |
| `pnpm preview` | Serve the production build locally |

## Project structure

```
src/
├── App.tsx          Page layout and navigation
├── styles.css       Theme, layout and experiment styles
└── experiments/
    ├── index.ts     Experiment registry
    └── Wiggle.tsx
```

## Adding an experiment

1. Create a component in `src/experiments/`.
2. Register it in `src/experiments/index.ts` with an `id`, `title`, `blurb`, `techniques` and `component`. It then appears in the sidebar.
3. To give it the standard frame and toolbar, use the `panel` and `controls` classes, as `Wiggle.tsx` does.

## License

[MIT](LICENSE)
