# Ang Hotel sa Tuktok ng Dominican Hill

A code-only animated Short (1080 × 1920, 30 fps): a true-story Filipino horror Short about the Diplomat Hotel in Baguio, with Tagalog narration.

## Files

| What | Where |
|---|---|
| Scene file (narration, cue sheet, shots, cover layout) | `diplomat-hotel/episodes/diplomat.html` |
| Characters (flat 2D cartoon billboards) | `diplomat-hotel/cartoon.js` |
| Dominican Hill, hotel, corridor, moods | `diplomat-hotel/baguio.js` |
| Voice settings (voice 3SeCkyQIKvUqLldUjHsx, eleven_multilingual_v2) | `diplomat-hotel/voice.json` |
| Narration clips + word timings | `diplomat-hotel/audio/voice/diplomat/`, `diplomat_narration.json` |
| Sounds used in the mix | `diplomat-hotel/audio/music/`, `diplomat-hotel/audio/sfx/` |
| Final video, cover, caption | `out/diplomat-hotel/diplomat.mp4`, `cover.png`, `caption.txt` |
| One still per scene | `out/diplomat-hotel/preview/` |

## Commands

```
ELEVENLABS_API_KEY=… node diplomat-hotel/tools/narrate.js diplomat-diplomat   # voice (only after a go-ahead)
node diplomat-hotel/tools/render.js diplomat-diplomat --stills              # one still per shot
node diplomat-hotel/tools/render.js diplomat-diplomat                       # full render → out/diplomat-hotel/diplomat.mp4
node diplomat-hotel/tools/render.js diplomat-diplomat --audio-only          # re-mix after changing the cue sheet
node diplomat-hotel/tools/render.js diplomat-diplomat --thumbs              # cover options (option 1 = cover.png)
```

## Narration (TTS respellings)

Captions keep the original spelling. Only the text sent to ElevenLabs is respelled (`[shown|spoken]` in the NARRATION block):

| Shown | Spoken |
|---|---|
| 1913 | nineteen thirteen |
| '70 (dekada '70) | setenta |
| 1982 | nineteen eighty-two |
| 1987 | nineteen eighty-seven |

The last three lines are slower and quieter: scene 8 speed 0.92 / −1 dB, scene 9 0.9 / −2 dB, scene 10 0.82 / −4 dB.

## Sound

The final mix measures −14.0 LUFS, with a true peak of −1.3 dBFS. The music ducks under the voice.

| Sound | File | Source in the repo |
|---|---|---|
| Music bed | `forest_night.mp3` ("dark eerie ambience") + `low_drone.mp3` | reaping-trials music, echo-breakers sfx |
| Wind through pines (scenes 1, 3–4, 8, end of loop) | `wind_night.mp3` | reaping-trials sfx |
| Church bell (scene 2) | `bell_noon.mp3` | reaping-trials sfx |
| Footsteps (scenes 6–7) | `footsteps_stone.mp3` | reaping-trials sfx |
| Baby cry (scene 7): **substituted**, by the user's choice | `eerie_note.mp3` | echo-breakers sfx |
| Lights clicking off (scene 8) | `light_switch.mp3` | `sfx/cc0-audio/button-press/light-switch-…mp3` |
| Low drone swell, then silence before the final line | `low_drone.mp3` | echo-breakers sfx |

No baby-cry recording and no separate horror music file were uploaded. The user chose to use the sounds already in the repo instead.

## Approximations

- **Building:** the hotel, courtyard, fountain, arcade, corridors, rooftop cross and sign are a stylized approximation. They are not architecturally accurate.
- **Interior corridor and room:** these are invented sets, including the checkered floor, doors, crib and lamps.
- **Characters:** all are generic cartoon figures, not portraits of real people:
  - Tony Agpaoa appears only from behind, in a white polo.
  - Japanese soldiers are faceless dark silhouettes.
  - The maid, bellhop and guests are invented.
- **Scene 7 events:** the hooded friars, the soldiers in the dark and the crying baby are presented as stories from staff and guests ("ayon sa…"). They are not confirmed history.
- **Scene 8 wording:** corrected with the user's approval to "Noong 1982, pumanaw si Agpaoa. Pagsapit ng 1987, nagsara na rin ang hotel."
- **Window timing:** in scene 8 the windows go dark one by one. This is a visual device, not a record of events.
- **Length:** about 77 s, longer than the 60–70 s target. This comes from the calm pace the user chose.
- **"Halos apatnapung taon":** the hotel closed in 1987, so "almost forty years" holds for 2026.
- **Facts checked by web search before writing** (sources: Wikipedia's Diplomat Hotel and Tony Agpaoa pages, Encyclopedia.com, Inquirer):
  - built by Dominican friars, 1913–1915
  - sold in 1973 to Diplomat Hotels Inc.
  - Agpaoa died in 1982
  - closed in 1987
- **Park name:** "Dominican Heritage Hill and Nature Park" comes from the user's script. It was not checked separately.
