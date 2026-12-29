# Production handbook

These settings are starting points. Match the voice, framing and performance of each new project.

## Build a project

All paths in this section are relative to this skill. The agent performs these operations. The user never needs a terminal. Copy assets into a new project directory P, preserving vendor/ and its license files. Use the user's audio or the selected excerpt as the final soundtrack, with the first sample at project time zero. The included scene is a silent original test, not a song, a recurring layout or a generic edit to recolor.

Requirements are Python 3 with Playwright, NumPy and Pillow, Chromium, FFmpeg and FFprobe. Node 20+ runs the math test. Use available equivalents if needed. The included WebGL renderer uses locally served code only. Render trusted project files. Do not serve a whole workspace or secrets. Set BLOCK_CHROME to an installed Chromium binary if necessary. Software rendering is default. VOXEL_GPU=1 allows the system browser to choose acceleration.

### Internal operations

Run the following from the skill directory, substituting real paths for P and OUT. Put render products outside P. Select actual shot times from the generated inspect.txt. Use only available tools.

```sh
python scripts/storyboard.py P/board.json OUT/board
node scripts/test.mjs
python scripts/render.py P OUT/stills --width 270 --audit --times 1.51,2.27,3.72,4.53,6.19,1.51
python scripts/validate.py P/board.json OUT/stills/bounds.json
python scripts/render.py P OUT/small --width 270 --video --audio P/clip.wav
python scripts/review.py OUT/small/reel.mp4 P/board.json OUT/small-check --preview
python scripts/render.py P OUT/final --width 1080 --fps 30 --video --audio P/clip.wav
python scripts/review.py OUT/final/reel.mp4 P/board.json OUT/final-check
```

The example timestamps above are just for assets/film.js. Use --start and --end to render short high-motion tests, and a fresh OUT per piece. For a silent animatic omit --audio. --audit needs the project's window.audit(t). Do not publish a silent animatic as a finished Reel. Keep intermediate pieces with a scene version ID. Re-render only affected ranges. Use identical frame rate, codec settings and dimensions. Join video without duplicating endpoints, mux the original excerpt once and recheck. For an approved, already compatible AAC track, stream-copy it if it stays aligned. If using 60 fps set board.json and renderer consistently. Never fake a higher frame rate by repeating frames.

## A storyboard is a contract

board.json is editable by the agent. Time units are clip seconds. The spelling source is lyrics, copied independently from the supplied or verified transcript, including repeat occurrences. Each entry in cues is [onset, token]. Preserve punctuation. A word can contain multiple code points, syllables or conjuncts. Reference by zero-based ids. A beat covers [at, until). Its before state must equal the previous after. A silent beat has an empty ids list. The complete text must be visible throughout read. The final word lands by its start. out begins the dismantling. Use an air gap after reading. Put the transition apex on the beat boundary. For a continuous camera, the apex is the fastest instant or decisive gesture and can be a change of focus within one location. Give the transition a named object, destination and axis. The last beat ends without a further bridge, unless looping. Write a loop plan separately and compare the seam.

The sample reads board.json and pairs each beat with its own spatial layout in film.js. Author a new layout per beat, including an empty layout for an instrumental. Skip inscription on an empty beat. Update the camera keys and actions along with the new timings. The planner validates the board. It cannot verify a transcription, artistic intent or a mismatched hand-written scene. Compare the actual projected words to the board as well. Split fast combinations into readable clauses and keep earlier tokens together until the phrase lands. When the voice holds, keep the form and animate its material, light or environment. Don't keep adding letters.

## Geometry and performance

- Choose a prop whose change of use carries the story across places. A folded letter can open into a bridge. The trajectory of a thrown key could become the curve of a train track. Match its shape, travel and color across the handoff. Keep the ruled edge of the paper or the teeth of the key visible long enough to recognize.
- A human is about 2.2 world units in the sample. Start with 0.025–0.04 unit face or clothing voxels, 0.06–0.12 on nearby props, 0.12–0.25 on terrain, larger for the skyline. Add a readable outline, joints, hems and material variation before surface noise. Put light behind silhouettes, fill faces from an actual nearby source and add a contact shadow. Rivers reflect the same sky and time. Use seed-stable detail and instancing. Hide level-of-detail changes outside the view or behind a wall.
- On wide arrivals try a person at 12–32% of frame height, on dialogue 30–56%, on a portrait let the eyes take the frame briefly. The text and face must never compete. Test in 9:16. Place an extra close to lens for parallax only if it clears the reading corridor. Preserve screen direction across the change.
- Start a look a few frames ahead of a step. Shift weight to the planted leg. Drive gait from distance along the path divided by stride. Pin each contact until toe-off, test at half speed and ease the follow-through. Hand props inherit hand coordinates. For a dance use one shared contact pivot, then move each shoulder and elbow to preserve the handhold. Show the receiving person's response. Use breathing under stillness, restrained cloth lag and blinks away from the exact decision. No continuous idle pumping.
- Build color arcs. Example combinations are peach light with plum depth, sandstone with a single scarlet response, green and sky blue changing to indigo, and plum stars over warm grass. Type generally has a lit face and darker sides. A different speaker can inherit a different color. Avoid unmotivated confetti, constant flares and clipping highlights.

## Place the lyric

Use assets/director.mjs and assets/lettering.mjs with Three.js. Call inscription(parent, spec) once per line in the scene builder. Give each row its own parent-relative origin, rotation in radians, maximum width and maximum height in world units. Retain a real parent such as a sign, the crown of a cage, or a piece of cloth. Rotate horizontal lettering onto the ground or steps. Where no wall exists, stage it at a fixed depth with other objects able to pass in front. Put a backlight, a skyline or an unbusy plane behind it. Never track camera rotation on every frame.

- Shape complete text runs before voxelizing. Default local font is Baloo 2 ExtraBold with Indic and Latin coverage. Use a heavy rounded style for English and preserve its casing. For other scripts load an appropriate licensed font, shape all combining marks and inspect conjuncts, punctuation, line height and glyph coverage. Call document.fonts.load before voxelization and adapt the font in lettering.mjs. Empty or clipped masks fail explicitly. Split overlong words by meaningful units or resize the glyph canvas while preserving the baseline. Never lose a matra to a mask edge.
- Start with 28–34 grid rows per em. Side walls are one to two voxel layers. A neutral face, deeper return and lower edge define the extrusion. For a closer view raise sampling and enlarge the glyph raster with it. One short word can be huge. Aim for one to three visually connected groups, each about 40–76% of picture width when read. A little natural occlusion at entry or exit is fine. Preserve complete strokes and spaces for the read.
- Set words to objects with text, t, out and optionally rise, fall and ink. The last voxel lands at t. An assembly lead of about 0.10–0.20 s and a release of 0.18–0.35 s usually work. Prevent a later token from appearing before an earlier one. Call line.at(t) during every pose. Never rotate or shift the existing words as new ones arrive. Set the origin and size using the settled whole phrase. A radius gently arcs the word centers in depth. For a record groove, use a horizontal parent, place each shaped run at its arc-length angle around the center, rotate it tangent to the rim and rotate the entire parent with the record. Inspect from the actual reading camera. Bend finer geometry per voxel for tight curves instead of tearing a shaped syllable apart.
- For portal type, choose a counter large enough for passage. Plan the second world behind it along the same axis. If using a two-pass mask, depth-test the near edges and match the destination's scale and vanishing point under the cover. Preserve blur through the opening.

## Camera and timing

rail accepts [time, x, y, z, aimX, aimY, aimZ, verticalFovDegrees, rollRadians]. Use one continuous timeline. Piecewise quintic interpolation matches velocities and accelerations at shared keys. Use unwrapped angles. Put the camera and its target on separate paths if necessary. Avoid coincident vectors and vertical up-axis singularities. Use a quaternion pose or a small tilt for overhead shots. Apertures and doors must fit the camera's near plane. Check the entire curve for collisions. The example draws one crisp pose at a time. For fast movement in a production version use a shutter interval of half a frame, 1/60 second at 30 fps. For complex fast intersections sample 4–8 actual poses across a half-frame shutter and average in linear light. Keep the slow read sharp.

- As a starting point, drift 1–3 s across a phrase. On a quick transfer use 3–5 frames of anticipation, 4–8 frames of rapid passage and 5–10 frames of landing at 30 fps. The object gives permission to travel. Long reveals need longer breathing room. Avoid vector reversals without a visible cause.
- A steady move can accelerate through a tight part of the spline. Keep nonzero velocity at pass-through keys. Use a small roll only for a turn or a meaningful spin. During fast translation look down the route, then allow the gaze to lead the next reveal. Align the outgoing and incoming feature, apparent size and screen velocity. Do not use a constant zoom effect over still frames.
- Render by absolute time. Reset every changed property, visibility, parent, material and pose. Use seeded randomness. Widen timing handles beyond the transfer. Check for frame-to-frame stair steps, exposure pumping and camera snaps at actual speed. Inspect scene transitions at 25%, 50%, 75% plus the last clear outgoing and first clear arriving frames. Check a repeated timestamp after seeking both directions.

## Acceptance

The audit projects conservative 3D corners. Feed it all active inscriptions, updating any moving parents for the requested time before measuring. Run scripts/validate.py with the board and bounds file. Check bounds.json across the full readable interval. It cannot detect a character covering a word. Review RGB frames or depth/ID masks for occlusion. Inspect all sheets from scripts/review.py. Suspected holds, flashes and jumps are indices to examine, never proof of a flaw. Check actual audio by comparing to the selected excerpt, and listen where supported. A silent check of the acting and a real-time check of the words catch different mistakes. Document unresolved timing or legibility issues. Keep the skill example separate from finished work.
