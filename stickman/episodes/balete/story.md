# Sino ang Nasa Backseat? Ang White Lady ng Balete Drive

Tagalog, narrated by a grumpy old lolo (ElevenLabs Eleven v3, voice grK1yPBFfxnBMCVO5jbS, audio tags performed, never captioned).

**The narration was made by the owner** in their own ElevenLabs account and uploaded (`voice/full_narration.mp3`, 100.9 s, 2026-11-30); nothing was generated from this repo.
`python3 scripts/align.py balete episodes/balete/voice/full_narration.mp3` cuts it into one file per scene (`voice/scene01.mp3` … `scene10.mp3`), finds every word's time offline (PocketSphinx forced alignment: all 202 words placed) and writes `timing.json` + `public/balete/voice.wav`. `align.json` keeps the raw alignment and the tag check.

**Final files** (repo root): `out/stickman/balete/balete.mp4` (1080×1920, 30 fps, 105.03 s, 85 MB), `cover.png`, `caption.txt`, `voice/scene01.mp3` … `scene10.mp3`, `preview/`.
Rendered in 200-frame chunks (`npx remotion render … --frames=a-b --muted --concurrency=1 --timeout=180000`, about 2.5 s per frame with software WebGL), joined with ffmpeg, `public/balete/mix.wav` muxed in, then a two-pass x264 re-encode at 6.3 Mb/s to stay under 100 MB (SSIM 0.99 against the CRF 20 master).

## Narration (per scene, as sent to the voice)
1. [angry] Hoy, mga apo! [coughs] Alam n'yo ba kung bakit ayaw dumaan ng ibang taxi driver sa Balete Drive pag hatinggabi?! [sighs] Makinig kayo!
2. [annoyed] Nasa New Manila, Quezon City 'yan. Daan na puno ng malalaking balete. [wheezing] Noong araw, may dambuhalang balete pa raw sa mismong gitna ng kalsada!
3. [angry] Noong dekada singkwenta, nagkagulo ang Maynila. [coughs] Leche… halos lahat ng diyaryo, iisa ang pinag-uusapan: ang White Lady ng Balete Drive!
4. [quietly] Ang pinakasikat na saksi? Isang kapitan ng pulis sa Quezon City. [sighs] Nagpapatrolya raw siya nang may makita siyang babaeng nakaputi… pumapara.
5. [shouting] Pinasakay niya! [coughs] Pero bago pa sila makarating sa dulo ng kalsada… [quietly] wala na. Naglaho ang babae sa likod ng sasakyan! Lintik!
6. [annoyed] May batang reporter na inutusang imbestigahan 'yan. [wheezing] May nakausap daw siyang babae, kaibigan daw ng White Lady noong buhay pa ito.
7. [sighs] Ang sabi niya… namatay raw ito sa Balete Drive. Hit-and-run. [coughs] Walang saksi. At ang driver… hindi kailanman nahuli.
8. [angry] Kaya hanggang ngayon, may mga driver na ayaw dumaan diyan pag alas-dose na! May nakikita raw sa salamin… may biglang tumatawid!
9. [annoyed] Eh may mga nagsasabi naman… gawa-gawa lang daw 'yan ng isang reporter na walang maisulat. [sighs] Mga pasaway!
10. [shouting] Pero kung gawa-gawa lang… [coughs] [wheezing] sino 'yung nakaupo ngayon sa likod mo?! Putik!

11. END CARD (no narration): "Batay sa mga lumang ulat at lokal na kuwento ng Quezon City." then a fade back into the first shot (loop).

## Fact check (master prompt step 4)

The pages themselves could not be opened from this environment; the facts come from web-search summaries of them. Please confirm before posting.

| Claim in the script | What the sources say | Source |
|---|---|---|
| Balete Drive is in New Manila, Quezon City; a road lined with balete trees | Supported: a two-lane road in New Manila, known for the balete trees that lined it | https://en.wikipedia.org/wiki/Balete_Drive |
| A huge balete once stood in the middle of the road ("raw") | Supported by one source: the big tree once stood in the middle of the road and gave the street its name; it is no longer there | https://en.wikipedia.org/wiki/Balete_Drive · https://newsinfo.inquirer.net/1687240/balete-trees-eeriness-makes-it-least-endangered |
| The legend took off in the 1950s | Partly: sources say "since the early 1950s" / "the 1950s"; another says variations go back perhaps to the 1970s | https://en.wikipedia.org/wiki/Balete_Drive · https://mb.com.ph/2021/10/29/urban-legends-will-be-retold-when-pinoys-meet-for-undas |
| "Halos lahat ng diyaryo" talked about it in the 1950s | **Not found in any source** (dramatization) | |
| The most famous witness: a Quezon City police captain on patrol picks her up; she vanishes before the end of the road ("raw") | The story exists, told by a former beat reporter, but he places it **in the 1980s**, not the 1950s. The video shows it in the 1950s, as requested | https://news.abs-cbn.com/blogs/opinions/05/27/21/from-ghost-story-to-urban-legend-authenticating-the-lady-in-white-of-balete-drive |
| A young reporter investigated and spoke to the White Lady's friend ("daw") | Not confirmed in the summaries we could read; kept as "daw" | |
| She died on Balete Drive, hit-and-run, the driver never caught ("raw") | A common version of the legend (a girl run over at night, in some versions by a taxi driver); folklore, not a documented case | https://en.wikipedia.org/wiki/Balete_Drive |
| Some say a reporter made it up ("daw") | Supported as a rumour: "fabricated by a reporter in 1953 in order to come up with an interesting story" | https://en.wikipedia.org/wiki/Balete_Drive · https://philstarlife.com/news-and-views/128777-white-lady-balete-drive-story-slow-news-day |
| Taxi drivers avoid it after midnight; things seen in the mirror ("raw") | Anecdote / folklore; versions where she rides a taxi and disappears | https://en.wikipedia.org/wiki/Balete_Drive |


## Approximations and open points (final video)

- **Length:** the uploaded narration is 100.9 s, so the video runs about 105 s with the end card and loop. That is over the 70–80 s target (still within the 3-minute YouTube Shorts limit, as far as I know; please verify the current limit). The pacing was not changed.
- **Tag check (measured, not heard; this setup cannot listen):** coughs and sighs each have a non-word sound at their spot. Wheezing in scene 2 has no sound at its spot and scene 6 has very little: it may be ignored or blended into the voice. [quietly] lines measure clearly quieter (scene 4: −27 dB vs −14.5 dB before it), and [shouting] lines louder. No check could tell whether a tag was *spoken* as a word.
- **Pronunciation** of New Manila, Quezon City, dekada singkwenta and Balete Drive: not checked by ear.
- **Caption timing** comes from offline alignment with an English acoustic model and spelling-based Tagalog pronunciations. It can be off by a fraction of a second on some words.
- **Police captain story:** shown in a 1950s look as requested; the source places it in the 1980s.
- **"Halos lahat ng diyaryo":** a dramatization; not found in any source. The young reporter and the friend: not confirmed. Hit-and-run: a legend version, not a documented case.
- **Visuals:** stylized approximations, not portraits of the real street: balete trees, mansions, cars, car interior, newsroom and 1950s street. The White Lady's face is always hidden by her hair. The flashback shows no violence: a car driving off and one shoe on the road.
- **Sound:** the bed and all effects are made in code; they are approximations of real sounds (crickets and wind, engine, car door, typewriter, tyre screech, drone). The "silence before the final line" is placed before "sino 'yung nakaupo ngayon sa likod mo?!": a drone swells, then only the lolo's cough is heard.
- **Loudness:** −14.0 LUFS integrated; true peak −1.6 dBFS in the final MP4 (AAC; the WAV mix measured −2.9 dBFS).
