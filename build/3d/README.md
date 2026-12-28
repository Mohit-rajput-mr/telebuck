3D pipeline
1. `python build/blender/models.py <out>` (needs `pip install bpy`) models every object in Blender and exports GLB.
2. `node pack.mjs <in> <out>` (gltf-transform + meshopt) compresses them into `public/assets/3d/m/`.
3. `esbuild build/3d/t3.js --bundle --minify --outfile=public/assets/3d/t3.js` builds the viewer (three.js r188).
