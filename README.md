<p align="center">
  <img src="docs/banner.svg" alt="doodle" width="720">
</p>

<p align="center">
  <b>A sketchbook for learning React, one wiggly experiment at a time.</b><br>
  <sub>🎨 shapes · 🌀 motion · 🖍️ canvas · 🧊 3D · ✨ particles</sub>
</p>

<p align="center">
  <img src="https://img.shields.io/badge/React-19-61dafb?style=flat-square&logo=react&logoColor=white" alt="React 19">
  <img src="https://img.shields.io/badge/Vite-8-646cff?style=flat-square&logo=vite&logoColor=white" alt="Vite 8">
  <img src="https://img.shields.io/badge/Motion-✨-ff6b6b?style=flat-square" alt="Motion">
  <img src="https://img.shields.io/badge/license-MIT-ffd166?style=flat-square" alt="MIT">
</p>

---

## 🚀 Start doodling

Requires Node 26.12.1+ and pnpm.

```bash
pnpm install
pnpm dev
```

Open the link, save a file, watch it change. That's the whole loop.

## 🖼️ The gallery

| | Experiment | What you poke at |
|:-:|---|---|
| 🟥 | **Wiggle** | Cards that bounce, tilt and drag. *(`useState`, lists, Motion)* |
| 🖍️ | *Doodle pad* | *coming soon: draw on a canvas* |
| 🫧 | *Bubbles* | *coming soon: floaty physics* |
| 🧊 | *Spinny cube* | *coming soon: first 3D scene* |

## ✏️ How experiments work

1. Each one lives in `src/experiments/`
2. It's registered in `src/experiments/index.ts`
3. That puts it in the sidebar ✨

```
src/
├── App.tsx            🪟 sidebar + stage
├── index.css          🎨 colours & layout
└── experiments/
    ├── index.ts       📋 the list
    └── Wiggle.tsx     🟥 experiment #1
```

---

<p align="center"><sub>🔒 A personal sketchbook.<br>Made for fun · <a href="./LICENSE">MIT</a></sub></p>
