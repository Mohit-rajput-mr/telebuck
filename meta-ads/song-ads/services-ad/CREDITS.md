# Credits: services ad

- Voice: AI voice made with Kokoro-82M (Apache-2.0), a blend of its American and Indian female voices. Script and pacing: `voice/narrate.py`.
- Music: original, made by `audio.py`. Sound effects: CC0, see `../../sound-ads/SOUND-CREDITS.md`.
- 3D models, wood and lighting pictures: Poly Haven (CC0), downloaded by `fetch.py`. The maker's name on the camera is replaced by `clean.py`.
- Phone (`iphone.py`), cake (`cake.py`) and server room (`cloud.py`): modelled for this ad in Blender.
- Websites, dashboards and apps: Telebuck demo designs. Names and numbers in them are samples, not real clients or results.
- Film clips: Telebuck's own videos.

## Make it again
1. `python voice/narrate.py kokoro.onnx voices.bin voice` then `python audio.py`
2. 3D frames: `.github/workflows/render-services-ad.yml` (and `render-services-cake.yml` for the cake) into `f/`
3. `node ../render.cjs services-ad frames 83.1`, then join the frames and `mix.wav` with ffmpeg
