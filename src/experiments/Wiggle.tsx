import { motion } from 'motion/react'
import { useState } from 'react'

const COLORS = ['#ff6b6b', '#ffd166', '#06d6a0', '#4cc9f0', '#b388eb']

// A "motion.div" is a normal <div> that knows how to animate.
// whileHover / whileTap describe how it should look in those states,
// and Motion animates between them for us.
export default function Wiggle() {
  // useState keeps a value between renders; changing it re-renders the component.
  const [count, setCount] = useState(5)

  return (
    <div className="stack">
      <p>Hover, click or drag the cards.</p>

      <div className="wiggle-grid">
        {COLORS.slice(0, count).map((color, i) => (
          <motion.div
            key={color}
            className="wiggle-card"
            style={{ background: color }}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.08 }}
            whileHover={{ rotate: [0, -8, 8, -4, 0], scale: 1.08 }}
            whileTap={{ scale: 0.9 }}
            drag
            dragSnapToOrigin
          />
        ))}
      </div>

      <label className="row">
        Cards: {count}
        <input
          type="range"
          min={1}
          max={COLORS.length}
          value={count}
          onChange={(e) => setCount(Number(e.target.value))}
        />
      </label>
    </div>
  )
}
