# Animated Shorts (made with code)

This folder makes animated Shorts entirely on this computer: three.js worlds + drawn characters (Remotion), an ElevenLabs voice, music made in code.
The workflow is the skill in `.claude/skills/animated-shorts/SKILL.md`. Read it before doing anything.

- Example episode: `episodes/ep1` + `src/ep1` (London's green taxi huts). Copy it for new episodes.
- Short (9:16): `npx remotion render src/index.ts Short episodes/ep1/out/episode_1.mp4 --codec=h264 --crf=18`
- Long version (16:9): composition `Long`.
- Always check stills before rendering: `node scripts/stills.mjs <shot ids>`.
- New video, new chat.

## House rules (the channel owner's decisions, 2026-11-30)
- **Every video** is made with this setup (Remotion + this skill), and the story follows `MASTER_PROMPT.md`.
- **People act the story out; the mascot hosts** (owner's change, 2026-11-30, replacing "one character per video"): the mascot (option A "Salakot", `src/channel/mascot.ts`: woven salakot, blue coat, red scarf, yellow #FFC93C; also the profile picture) opens every video and appears as the guide; the story's people are on screen acting (cast per episode in `src/<ep>/cast.ts`). Real people who shouldn't be shown are drawn from behind (`pose.back`) or as silhouettes.
- **Animation and transitions like the owner's reference** (`styles/reference-railroads.md`): no plain cuts between shots; whip pans with motion blur (default) or short dissolves (`tr` in each shot), continuous camera moves, big glides, characters moving and reacting in every shot.
- **Every video starts with "Alam mo ba?"**: its own first shot (about 1 s: the mascot close-up on his yellow with the curious face, `Opener` in `src/diplomat/sets.tsx`; give it `"pause": 0.45` in shots.json), then the surprising first line. (Owner's choice, 2026-11-30; it overrides the "no intro" line in the skill and the master prompt. It echoes the turn, "Alam mo kasi,".)
- **Background music**: the owner's uploaded track (`"musicFile": "audio/music/creepy_song.mp3"`, `"musicFrom"` to skip a silent start; the Diplomat Short uses it), or a code-made `"mood"` in `episodes/<ep>/sound.json`: `eerie` (drone + far bells), `musicbox` (broken music-box lullaby), `heartbeat` (heartbeat + rising drone), `piano` (lonely low piano), `dark` (wind, metal scrapes, distant booms). Previews: `out/stickman/music-previews/` in the repo.
- **Every video in Tagalog.** The turn of the story (master prompt "You see,") is **"Alam mo kasi,"**. Numbers are spelled for the voice in `say` (e.g. 1913 → nineteen_thirteen, Taglish style).
- **Voice: ElevenLabs only**, the same Filipino narrator as the Diplomat Hotel Short (`voice.json`, 3SeCkyQIKvUqLldUjHsx): don't change it. Narration in **Tagalog** (`scripts/voice.mjs`). Dry-run first, generate only after an explicit go-ahead. No key or no voice: stop and say so, never skip or fake it.
- **Music and sound effects made in code** (`scripts/sound.mjs`) are fine, and so are tracks the owner uploads. Never download audio from the internet; any other audio comes only from files the owner uploads.
- **Facts:** check every claim, sources table at the end of `story.md`. "Said to have happened" stays labelled as that, or goes.
- **Lolo Berting videos** (the owner's series, scripts in "Kuwento ni Lolo Berting: 10 Story Scripts"): Lolo Berting (voice grK1yPBFfxnBMCVO5jbS, `episodes/<ep>/voice.json`) hosts instead of the mascot, no "Alam mo ba?" opener. **When he tells the story, it looks like an inuman (drinking session)**: he sits at a small table at night with his drinking buddies, a shot glass going around, pulutan, as if he's just talking to his barkada (owner's preference, 2026-12-01). The story's own scenes are acted out as usual.
- **Characters act like the owner's reference** (`styles/reference-railroads-characters.md`, owner's request 2026-12-01): heads turn (3/4 view), faces fill purple with steam when angry, teeth, side-eye, leaning into the lens, crouching, busy hands, close low cameras, and something changes in every shot. Techniques only: our own characters.
- **Tagalog stress marks** in the voice text (`say`), never in the captions: á (mabilis), â (maragsa), à (malumi), unmarked = malumay (owner's OK after a test, 2026-12-01). Have the owner check uncertain words.
- Keep each MP4 under 100 MB. Commit and push when done.
- Cloud container: `remotion.config.ts` points Remotion at the installed headless Chrome (its own download is blocked); captions use the Montserrat files in `public/fonts/` (Google Fonts is blocked). YouTube is blocked unless the owner approves access. Node's fetch needs `NODE_USE_ENV_PROXY=1` here to reach ElevenLabs (e.g. `NODE_USE_ENV_PROXY=1 ELEVENLABS_API_KEY=proxy-injected node scripts/voice.mjs <ep>`).
- `public/<ep>/*.wav` is not committed: `node scripts/voice.mjs <ep>` rebuilds voice.wav from the committed clips in `episodes/<ep>/voice/` for free, then `node scripts/sound.mjs <ep>` rebuilds bed.wav + mix.wav.
