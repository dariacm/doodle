import { useState } from "react";
import { experiments } from "./experiments";

export function App() {
  const first = experiments[0]!;
  const [activeId, setActiveId] = useState(first.id);
  const active = experiments.find((e) => e.id === activeId) ?? first;
  const Active = active.component;

  return (
    <div className="app">
      <aside className="sidebar">
        <h1 className="logo">doodle</h1>
        <nav aria-label="Experiments">
          <p className="nav-label">Experiments</p>
          {experiments.map((e) => (
            <button
              key={e.id}
              className={e.id === activeId ? "nav-item active" : "nav-item"}
              aria-current={e.id === activeId ? "page" : undefined}
              onClick={() => setActiveId(e.id)}
            >
              {e.title}
            </button>
          ))}
        </nav>
      </aside>

      <main className="stage">
        <header className="stage-header">
          <h2>{active.title}</h2>
          <p className="blurb">{active.blurb}</p>
          <p className="techniques">Built with {active.techniques}</p>
        </header>
        {/* key resets the experiment's state when you switch between them */}
        <Active key={active.id} />
      </main>
    </div>
  );
}
