# The Nigeria island

`nigeria-island.blend` is the island on SPELLTUNE's home screen. Open it in Blender 5.3 or later to edit by hand,
or change `build_island.py` and rebuild:

    blender -b -P art/island/build_island.py -- out     # needs the shapely package
    npx @gltf-transform/cli meshopt out/island_raw.glb public/models/spelltune_island.glb

Rebuilding overwrites hand edits to the .blend, so pick one way of working.

- `nigeria.json`: Nigeria's outline and rivers from Natural Earth (public domain).
- Landmark positions are set in `SITES` here and must match `src/components/islandPlaces.ts`.
- Objects named `P_LM_*`, `P_FerrisWheel`, `P_Cabin*`, `P_Balloon`, `P_Boat` and `P_Cloud*` are moved by
  `src/components/IslandMap.tsx`. Keep those names.
- `island_render.png` from the build, cropped, is the picture on the loading screen (`public/loader/island.webp`).
