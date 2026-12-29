# Voxel Lyric Director

A portable [Codex skill](.agents/skills/voxel-lyric-director/SKILL.md) for building vertical music reels. Start with a timed lyric, give the characters a reason to act, then put the words inside the 3D world.

![A paper message unfolds into a bridge between two people on opposite banks. Five frames from the silent example.](docs/storyboard.jpg)

**Two banks** is a seven-second silent example. A letter unfolds into a footbridge, the camera rises with the paper, and two people cross to meet. The Hindi characters are built from cubes. Each word has its own arrival time while the rest of the line stays in place.

[Read the story](.agents/skills/voxel-lyric-director/references/example-story.md) · [Explore the camera guide](.agents/skills/voxel-lyric-director/references/field-guide.md) · [See production checks](.agents/skills/voxel-lyric-director/references/production.md)

## Use with Codex

Open this repository as a workspace. The skill lives in `.agents/skills/voxel-lyric-director`. To use it in another project, copy the entire directory, including the license and vendor notices, into that project's `.agents/skills/` folder.

A sample request for an agent is below.

> Use $voxel-lyric-director with my supplied song and corrected lyrics. Write an acted storyboard, choose a recurring object, and use it to move between locations. Put the words in the scenery. Check the finished reel at phone size.

The agent develops the new story and scene code. The included scripts validate the board, render a prepared scene and check the result. They do not automatically transcribe a song or turn arbitrary audio into a complete film.

## Preview the example

The browser demo needs Python 3 and a WebGL 2 browser. From the repository root, serve only the sample assets on loopback.

```sh
python3 -m http.server 8080 --bind 127.0.0.1 --directory .agents/skills/voxel-lyric-director/assets
```

Open [the local preview](http://127.0.0.1:8080/). The example loads the font, 3D library and storyboard locally. No API key, online model or external music service is needed.

## Render and check

For development, use Python 3.11 or newer, Chromium, FFmpeg with libx264, FFprobe and Node.js 20 or newer. The following commands use a POSIX shell and a virtual environment.

```sh
python3 -m venv .venv
. .venv/bin/activate
cd .agents/skills/voxel-lyric-director
python -m pip install -r scripts/requirements.txt
python -m playwright install chromium
python scripts/storyboard.py assets/board.json out/plan
python scripts/render.py assets out/test --width 270 --audit --times 1.51,2.27,3.72,4.53,6.19
python scripts/validate.py assets/board.json out/test/bounds.json
python scripts/render.py assets out/demo --width 270 --video
python scripts/review.py out/demo/silent.mp4 assets/board.json out/review --preview
```

If a compatible Chromium is already installed, the renderer can use it directly. Set `BLOCK_CHROME` to its executable when needed. For a new reel, work in an isolated copy of the assets. Change the board, character actions, camera and text layouts together. Use `--width 1080 --fps 30 --audio PATH` with a prepared, authorized audio excerpt for a full-size export. Inspect the resulting frames and listen to the mix. Geometry checks alone cannot tell if a prop hides a letter or if a word lands on the vocal.

## What ships

- A storyboard format with timing, character continuity, actions, handoffs and reading windows
- A Three.js sample, camera interpolation and world-space voxel lettering with shared baselines
- A local still and video renderer, review sheets, cue and frame checks
- A small original example, with no external soundtrack or private reference reels

## License

Original software and documentation are under the [MIT License](LICENSE). Three.js and Baloo 2 retain their own licenses. See [third-party notices and media rights](THIRD_PARTY_NOTICES.md). See [contributing](CONTRIBUTING.md) for checks and [security](SECURITY.md) for safe use.
