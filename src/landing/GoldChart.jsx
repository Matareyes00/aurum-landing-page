/* How the method measures itself: agreement with the gold set, round by round,
   until it clears the bar. The shape is the point; there are no figures here. */

const ROUNDS = [
  [60, 150],
  [150, 118],
  [240, 92],
  [330, 62],
  [420, 44],
]
const BAR_Y = 72

export default function GoldChart() {
  const path = ROUNDS.map(([x, y], index) => `${index ? 'L' : 'M'}${x} ${y}`).join(' ')
  return (
    <figure className="lx-chart" data-reveal>
      <svg viewBox="0 0 480 210" role="img" aria-labelledby="lx-chart-title lx-chart-desc">
        <title id="lx-chart-title">Agreement with the gold set</title>
        <desc id="lx-chart-desc">
          A line that rises over five calibration rounds and crosses a dashed line, the bar, in the fourth round.
        </desc>
        {[44, 92, 140].map((y) => <path key={y} className="lx-chart-grid" d={`M40 ${y} H450`} />)}
        <path className="lx-chart-axis" d="M40 20 V172 H450" />
        <path className="lx-chart-bar" d={`M40 ${BAR_Y} H450`} />
        <text className="lx-chart-label lx-chart-label--bar" x="450" y={BAR_Y - 8} textAnchor="end">The bar</text>
        <path className="lx-chart-area" d={`${path} L420 172 L60 172 Z`} />
        <path className="lx-chart-line" d={path} pathLength="1" />
        {ROUNDS.map(([x, y], index) => (
          <g key={x}>
            <circle className={`lx-chart-dot ${y <= BAR_Y ? 'is-over' : ''}`} cx={x} cy={y} r="4.5" style={{ '--i': index }} />
            <text className="lx-chart-label" x={x} y="192" textAnchor="middle">R{index + 1}</text>
          </g>
        ))}
      </svg>
      <figcaption>Agreement with the gold set, calibration round by round.</figcaption>
    </figure>
  )
}
