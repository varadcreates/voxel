# Contributing

Make a focused change and describe how you tested it. Keep the sample reproducible from a clean checkout. Do not add copyrighted songs, private frames, real contact details, credentials or local project folders.

## Checks

From the repository root with the development environment active, run the following.

```sh
python -m unittest discover -s tests -v
cd .agents/skills/voxel-lyric-director
node scripts/test.mjs
python scripts/validate.py
```

For visual changes, also run the README render checks. Look at each phrase, the intermediate frames of each move and the opening and ending. Check Hindi and English spelling, small-screen legibility, character contact, movement and output timing. A passing projection test cannot establish visual quality.

Keep the root and portable MIT license identical. If you add a dependency, include its version, origin and license and preserve the required notices with the redistributed files. Submit only work you are entitled to contribute under the project license.
