/* Hero visual: a first-person frame drawn as hand keypoints, a five-segment
   timeline, a playhead and the flag that appears when the playhead crosses a
   flagged segment. Decorative: the heading and the lead carry the meaning. */

const LEFT_HAND = {
  wrist: [[140, 378], [96, 372]],
  forearm: [[152, 424], [66, 424]],
  fingers: [
    [[152, 346], [180, 322], [200, 307], [215, 297]],
    [[158, 303], [176, 270], [188, 250], [197, 236]],
    [[141, 295], [151, 258], [159, 236], [165, 220]],
    [[124, 297], [125, 262], [127, 242], [129, 228]],
    [[107, 305], [101, 278], [97, 260], [95, 246]],
  ],
}

const RIGHT_HAND = {
  wrist: [[424, 378], [468, 372]],
  forearm: [[412, 424], [498, 424]],
  fingers: [
    [[408, 346], [378, 320], [355, 302], [338, 290]],
    [[400, 301], [374, 269], [354, 251], [338, 239]],
    [[417, 293], [397, 257], [380, 237], [366, 223]],
    [[434, 293], [422, 259], [410, 239], [400, 225]],
    [[450, 301], [446, 273], [440, 255], [434, 241]],
  ],
}

const line = (points) => points.map(([x, y]) => `${x},${y}`).join(' ')

function Hand({ hand, className }) {
  const knuckles = hand.fingers.map((finger) => finger[0])
  const [inner, outer] = hand.wrist
  return (
    <g className={className}>
      {/* Palm: wrist, base of the thumb, the four knuckles, back to the wrist. */}
      <polygon className="lx-bone lx-palm" points={line([inner, ...knuckles, outer])} />
      <polyline className="lx-bone" points={line([hand.forearm[0], inner])} />
      <polyline className="lx-bone" points={line([hand.forearm[1], outer])} />
      {hand.fingers.map((finger, index) => (
        <polyline key={index} className="lx-bone" points={line(finger)} />
      ))}
      {[...hand.wrist, ...hand.fingers.flat()].map(([x, y], index) => (
        <circle key={index} className="lx-joint" cx={x} cy={y} r="2.4" />
      ))}
    </g>
  )
}

export default function HeroScene() {
  return (
    <div className="lx-qc" aria-hidden="true">
      <div className="lx-scene">
        <svg viewBox="0 0 560 394" preserveAspectRatio="xMidYMid slice">
          <defs>
            <linearGradient id="lx-table" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="oklch(38% 0.065 70)" />
              <stop offset="1" stopColor="oklch(15% 0.016 70)" />
            </linearGradient>
            <radialGradient id="lx-pool" cx="0.5" cy="0.5" r="0.5">
              <stop offset="0" stopColor="oklch(78% 0.13 75)" stopOpacity="0.3" />
              <stop offset="1" stopColor="oklch(78% 0.13 75)" stopOpacity="0" />
            </radialGradient>
            <linearGradient id="lx-cup" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0" stopColor="oklch(36% 0.03 78)" />
              <stop offset="0.55" stopColor="oklch(60% 0.085 78)" />
              <stop offset="1" stopColor="oklch(30% 0.03 76)" />
            </linearGradient>
          </defs>
          <g transform="translate(280 394) scale(1.36) translate(-280 -394)">
          {/* Table seen from above the hands. */}
          <path d="M-40 394 L70 178 L490 178 L600 394 Z" fill="url(#lx-table)" />
          <path d="M70 178 L490 178" stroke="oklch(60% 0.04 78 / 0.35)" />
          <g className="lx-grid-lines">
            <path d="M175 178 L96 394 M280 178 L280 394 M385 178 L464 394" />
            <path d="M40 236 L520 236 M-2 316 L562 316" />
          </g>
          {/* Warm pool of light on the table, as from a lamp above the work. */}
          <ellipse cx="270" cy="290" rx="250" ry="92" fill="url(#lx-pool)" />
          {/* The object both hands work on. */}
          <ellipse cx="282" cy="292" rx="40" ry="9" fill="oklch(8% 0.01 70 / 0.55)" />
          <path d="M252 214 L256 286 Q282 296 308 286 L312 214 Z" fill="url(#lx-cup)" />
          <ellipse cx="282" cy="214" rx="30" ry="8" fill="oklch(22% 0.02 74)" stroke="oklch(62% 0.05 80 / 0.7)" />
          <Hand hand={LEFT_HAND} className="lx-hand" />
          <Hand hand={RIGHT_HAND} className="lx-hand lx-hand--flagged" />
          {/* The annotation under review: this box says "left hand" on the right hand. */}
          <g className="lx-bbox">
            <rect x="322" y="206" width="146" height="160" rx="2" />
            <rect className="lx-bbox-corner" x="319" y="203" width="6" height="6" />
            <rect className="lx-bbox-corner" x="465" y="363" width="6" height="6" />
            <text x="326" y="198">HAND · LEFT</text>
          </g>
          </g>
        </svg>
        <span className="lx-scanlines" />
        <span className="lx-flag lx-flag--minor">
          <i />Minor · late boundary
        </span>
        <span className="lx-flag lx-flag--major">
          <i />Major · wrong hand labeled
        </span>
      </div>
      <div className="lx-qc-foot">
        <div className="lx-timeline">
          <span />
          <span className="is-minor" />
          <span className="is-major" />
          <span />
          <span />
          <b className="lx-playhead" />
        </div>
        <div className="lx-qc-meta">
          <span>00:16</span>
          <span>Step-by-step review</span>
          <span>01:24</span>
        </div>
      </div>
    </div>
  )
}
