# Reference: "Why Perfect Railroads Don't Work" (the owner's example, 2026-11-30)

Measured with `scripts/measure.py` (the video is in `ref/railroads/`, study only, never committed or posted) + 15 fps strips around four transitions.

| What | Measured | How we copy it |
|---|---|---|
| Hard cuts | 13 in 65 s (one every ~5 s, 11/min) | few cuts: `tr: "cut"` only to continue a move or on purpose |
| Between setups | the camera **flies** from one place to the next (8.3–11.2 s: out of the canyon, over the desert, into the station) with heavy motion blur at full speed; whip pans 5–10 frames | `tr: "whip"` (default): the outgoing camera whips away, the incoming one arrives turning, directional motion blur, blend in the middle (5 frames each side); `dir` sets the direction |
| Short blends | 4–10 frame dissolves (match-dissolves for time jumps) | `tr: "dissolve"` |
| Foreground wipes | a character slides past the lens and the next framing is behind him (44.3 s) | a character `path` passing close to the camera at the start of a shot |
| Opening | one continuous camera move for the first seconds | shot 2 `tr: "cut"` with `from` = shot 1's `to` (one take) |
| Camera | never still; long glides (cranes up to reveal, push-ins on faces) | bigger `from → to` moves, `ease: "out"` for snaps |
| People | many on screen, acting: expressions change, arms gesture, lean into the lens, steam/sweat/"!" | the cast in `src/<ep>/cast.ts` + `pose.fx` ("sweat", "!", "?", "steam"), robes, dresses, hoods, silhouettes, ghosts, back view |
| World outlines | none (only characters and props) | `ink: 0.25` in the looks |
| Measured colour | shadow RGB (60, 29, 44), highlight (233, 223, 216), saturation 0.50 | |
