# Reference, part 2: characters and animation in "Why Perfect Railroads Don't Work" (the owner's example, studied 2026-12-01)

Studied from 1-fps contact sheets, close-up frames and 8-fps strips (the video stays in `ref/railroads/`, never committed or posted).
**We take the techniques, not their characters**: Lolo Berting, the apo and every cast stay our own designs (no striped-cap engineer, no bowler-hat boss).

| What they do | Seen at | Our engine (src/engine/draw.ts) |
|---|---|---|
| **Heads turn**: the face slides across the round head (3/4 view), hair shows on the far side; heads keep turning while talking | 0–2 s (sawing), 18–20 s | `pose.turn` (-1..1); animate it with `t` in a shot (e.g. `turn: Math.sin(t * 1.5) * 0.6`) |
| **Anger fills the face**: purple rises from the chin to the top in ~0.25 s, then white steam puffs pulse on both sides; mouth goes to gritted teeth | 17.0–17.5 s ("goes purple"), 17.5–20 s | `pose.rage` (0..1, animate it: `rage: k01((t - 0.3) / 0.25)`), steam appears above 0.6; `mouth: "teeth"` |
| **Teeth**: gritted when angry, a wide toothy grin when excited / scheming | 17–20 s, 49 s, 56 s | `mouth: "teeth"` |
| **Side-eye / smirk**: half-closed lids, pupils to one side, one brow up | 0–2 s, 19 s | `eyes: "half", look: ±1`, `eyes: "curious"` |
| **Lean into the lens**: whole body tilts, often toward the camera; a small sway while talking | 15 s ("gap"), 47–49 s | `pose.lean` (radians); `talk: true` adds a sway |
| **Crouch** with bent knees to inspect something low | 0–2 s (sawing a rail), 46 s | `pose.crouch` |
| **Busy hands**: sawing, cane pointing, hand on hip while the other gestures | throughout | arm poses (`hips`, `point`, `hold`, `wave`, `shush`…) + props |
| **Costume detail**: suspenders, a dotted neckerchief, pocket-watch chain, glossy hats | close-ups | `spec.suspenders`, `spec.bandana` (colours) |
| **Very close, low camera**: wide lens, heads cropped by the frame edge, two-shots overlapping in depth | 15 s, 47–49 s, 55 s | cameras: `from` 1–1.5 m from the face, low `y`, `fov` 50–60 |
| **Never still**: every shot has a body bob, a head turn or a gesture changing mid-line | throughout | time-based poses in each shot's `Body` (`B((t) => …)`) |

Demo of all of it on our cast: `npx remotion still src/index.ts StyleDemo out/style-demo.png --frame=20`.
