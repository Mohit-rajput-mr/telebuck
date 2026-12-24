# Realistic product shots (Blender)
1. `python3 -m venv v && v/bin/pip install bpy`
2. `python3 get_models.py vintage_pocket_watch mid_century_lounge_chair` (Poly Haven, CC0), and save the `studio_small_09` 2k HDRI as `m/studio_small_09.hdr`
3. `node label.cjs` makes the can label
4. `v/bin/python orbit.py <outDir> 0:180 540 960 16 4` (frames, width, height, samples, threads), about 11 s a frame

Cover the name printed on the pocket watch dial texture before use. Use CC0 models and no real brand names.
