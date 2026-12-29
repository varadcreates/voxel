---
name: voxel-lyric-director
description: Direct, storyboard, animate, render and check story-led 3D voxel music reels with story-driven camera movement. Use for new song edits, lyric videos, block animation, requests for the same reel style, or a continuation. Turns timed lyrics into acted scenes with real depth, continuous camera movement, object transitions and words physically built into the world.
---

# Voxel Lyric Director

Create a vertical, story-led music reel. Follow the current brief and preserve user-approved choices. Work independently, in the user's language, with short updates. Never ask the user to run software, paste code, approve a routine stage, or find assets that can be built. Use free local tools and code. No paid service or AI video generator. If installation is needed, explain it in one line and do it. On “continue”, inspect the project, its latest checks and the last saved stage, then resume.

## Choose a visual direction

Read the [field guide](references/field-guide.md). Study the [sample story](references/example-story.md). Choose a camera route and an object that can link the scenes. If the user supplies visual references, analyse their shot lengths, direction, lighting and text placement. Keep any analysis frames private. Develop an original cast and locations for the song.

## 1. Listen and lock the edit

1. Probe the supplied media and work from the user's chosen track and interval. Keep the whole requested passage. If only a long song and a Reel request are supplied, choose a self-contained 30–35 second arc, with a short breath before words and room to land. Preserve the exact source offset in the project. Keep the music unchanged as the only final audio unless directed otherwise. Do not download a replacement.
2. Get the lyrics from the supplied text, audio and visible reference words. Preserve the user's corrections, language and punctuation. Default to Devanagari for Hindi and Latin for English, including mixed lyrics, unless the user or specific reference indicates transliteration. Preserve shaping and diacritics. Transcribe only the supplied passage. Do not invent missing bars or silently replace unclear words.
3. On an analysis copy, isolate the vocal with an available local separator. Check actual phrase boundaries and intelligibility. A stereo mid signal is an estimate and can contain drums. If separation fails, use the mix and mark uncertainty. Align one record per sung word in clip time. Use an available local aligner for rough starts, then inspect consonants, sustained vowels and breaths against the voice waveform or spectrogram. Check uncertain boundaries by ear when available. Never snap the vocal to a drum grid. Save the final cue list and confidence notes. Mark instrumental gaps, longest hold, first reversal and biggest musical accent.
4. Keep one project per track. Save the source offset, cue file, storyboard, scene code, assets, QA sheets, decisions and render status together. Use a fresh copy of assets for development. Never overwrite the skill's example.

## 2. Storyboard before building the sets

Use [the example](assets/board.json) as the data contract. Replace every creative choice. Write a one-sentence premise with a want, obstacle, decision and visible result. Define cast silhouettes, wardrobe, geography, light and a recurring prop. First show what needs to change. Use the strongest beat for the irreversible action. Return to an earlier view with one visible difference or reveal a larger world containing it.

Plan the smallest number of locations that can tell this story. One emotional thought may take several lines. Repeated words should progress from setup to action to consequence. In every beat specify the action a viewer could describe with sound off, the other character's response, where the words live, when they can be read, and which object carries the camera onward. Let the body act before the mouth explains. For example, a message is held back, its folds open into steps, then both people cross. Never apply that example by default.

Generate a new board.json, then run scripts/storyboard.py. Read the resulting story.md and shots.tsv. Fix lost continuity, missing words and rushed reads. For every beat sketch a small rendered frame with the final lens, gesture, lighting direction and projected lyric block. Review the whole sequence before spending time on detail. The shot list and visual board are internal by default. If only a storyboard was requested, deliver those instead of rendering a reel.

## 3. Perform the story in a real world

Follow [the production guide](references/production.md). Build actual geometry in world coordinates. Choose the example's local WebGL engine or another deterministic 3D renderer that preserves depth, lighting, text and movement. Do not paste frames or warp stills.

- Place foreground occluders, a playable middle distance and a recognizable horizon in every location. Build the setting at three scales, from large silhouettes down to cloth seams, waving leaves and masonry. Use finer voxels on faces, hands and lettering. Keep consistent proportions across close and wide views.
- Give people thought, preparation, contact, reaction and recovery. Lock shoes to the ground, hands to props and both partners to a shared dance pivot. Stagger head, eyes, shoulders and fabric. Use identity details that survive a wide shot. Direct extras with secondary actions and separate phases. Check geometry, hovering, sliding, intersections and facial readability at each key pose.
- Give the opening a readable action or question on frame one. For an intimate payoff, let the environment shrink away. Use empty white or darkness only for a motivated visual event with a clear way out.
- Block the travel and lyric volume together. Place text where it is discovered on arrival. Render the letters as shaped, extruded cubes parented to a surface, rim, prop or fixed space in the scene. Keep them behind or beside the performers during the read. Never default to screen captions, a bottom band, opaque text panels or constant camera-facing labels. A word may itself be the door, shadow, reflection or floor. Preserve strong contrast and complete syllables.
- Start from slow drift, accelerate into an object, hide the handoff at maximum cover, then resolve into slow readable movement. Maintain travel direction, scale, horizon and focus through the handoff. Preserve position, velocity and acceleration across camera keys. No reset at every word, random shake, bouncing titles, repeated grid wipes or unrelated flash. Use real temporal motion blur. Let the voice own the timing.

## 4. Check and deliver

Make every frame seekable by time, with seeded motion. Sample out of order and compare. Render small and review the whole scene sequence. Inspect each lyric's arrival, full read and exit, at least three intermediate frames per transition, plus each side of the bridge and the loop. Check faces, hand contact, time of day, texture flicker, missing glyphs, clipping and small-screen contrast. Fix the cause in code. Recheck affected beats and their neighbors. Silent review must make sense. With sound, each word and important gesture must feel intentional. Do not claim perfect sync unless verified.

Default output is 9:16 MP4, 1080 × 1920, constant 30 fps. Use native 60 fps if requested and feasible. Keep important words and faces inside x 44–980, y 250–1520 at 1080 × 1920 during readable beats. Transient passes may cross edges. Preserve the original audio mix. Review the actual encoded file using scripts/review.py and inspect the generated sheets. Fix and check again, up to three review rounds. Compare audio start, ending, frame count and the loop if intended. A white flash or abrupt motion score needs inspection, never automatic deletion.

For a complete Reel package include a 9:16 cover using the strongest composed frame and a brief song-specific Instagram caption in the user's language. Deliver the file links and the main decision or remaining uncertainty. Upload privately to the requested destination when authorized. No social posting unless requested. Keep the source master if a smaller transfer copy is necessary. Report exactly what was checked. Never guarantee an error-free future edit.
