# Song video style guide: one dot leads everything

Learned from a 31 s reference reel (720x1280, 30 fps, about 120 BPM), studied frame by frame.
Measured there: a hit every 0.25 s (half a beat); 89% of dot landings within 50 ms of a sound, median 13 ms.

## The idea
One small accent-coloured dot is the lead. It never leaves the screen. Every landing is a beat, and every landing CAUSES something: a letter dips, a button is pressed, a bar grows, a scene changes. Nothing moves without a cause.

## Rules
1. **Beat map first.** Find every drum hit, then plan one landing per hit. Hop height follows the gap: long gap = high arc.
2. **Ball physics.** Parabola between landings. Stretch along the path when fast, round at the top, flat (about 1.5 wide, 0.6 tall) for 1-2 frames on contact.
3. **Impact in 3 layers.** Contact frame: the target dips or spins. Next 10 frames: a thin ring spreads and fades. Same time: the target springs back with a small overshoot.
4. **Text reacts per letter.** The letter under the dot drops about 15% and its neighbours less. New words rise letter by letter, blurred at first, starting 2-3 frames BEFORE the beat so they are readable ON it.
5. **UI does its real job.** Pay turns accent then shows a tick, play starts the waveform, toggles slide, one button multiplies into a full table of variants.
6. **The dot becomes things.** Dot of the "i", toggle knob, chart point, typing cursor, link underline, first dot of a grid.
7. **Transitions come out of an object.** Zoom through a hole in a shape; toggle flips and the dark theme floods out of it as a circle; the scene is sucked into the dot. No generic wipes.
8. **Two-beat units.** Beat 1 the item arrives, beat 2 it is used. Change the item every 2 beats, keep the layout fixed so the eye rests.
9. **Growth is visible.** Number climbs one step per beat (100K, 200K ...), the line grows with it, the last step changes colour, bursts and gets a badge. Bars become stairs.
10. **Build and release.** Grid doubles 1, 2, 4, 8 ... to thousands of dots, waves pass through, then the dots become a picture on the strong beat. Then slow down for the message.
11. **Restraint.** Two neutrals plus one accent. One bold rounded sans. One focus at a time, lots of empty space. A second colour only for the peak.
12. **Motion blur** on everything fast, none at rest. Moves take 4-8 frames; they start fast and settle.
13. **Perfect loop.** The last frame matches the first, so replays are seamless.

## Going further than the reference
- Follow separate instruments: kick = dot landing, snare = UI action, hi-hat = small ticks, bass = glow and scale, vocal = words, drop = theme change, silence = the dot hangs in the air.
- Give the dot depth: it can fly behind screens, cast light and shadow, and pull the camera with it.
- Real Telebuck pages take the hits: products, bookings, ERP charts, CRM pipeline.
- The final dot grid forms the Telebuck logo or a real page. Never people or cartoon characters.
- 1080x1920, larger small text than the reference (nothing under 34 px), key content clear of Instagram's top and bottom buttons.

## Checks before handing over
- Dot landing vs drum hit: at least 95% within one frame (33 ms).
- Pause on any frame: one clear focus and readable text.
- First frame already moving; first landing within 0.5 s.
- Loop join looks seamless.

## Every new video gets its own style
- New look, new transitions and newly designed websites or components each time. They do not have to be Telebuck pages.
- Invented brands only: no real company's name, logo or product.
- `lib/dot.js` is the shared engine (motion blur, text, boxes). `film-7-any-brand/products.js` holds 3D products modelled in code.
- Fonts in `film-7-any-brand/a/` (Anton, Syne, Unbounded, Instrument Serif, Bricolage Grotesque) are under the SIL Open Font License.
