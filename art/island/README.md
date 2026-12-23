# The Nigeria island and its places

- `nigeria-island.blend`: the map on SPELLTUNE's home screen, built by `build_island.py`.
- `places/*.blend`: the six places children visit, built by `build_places.py`.
- `toykit.py`: parts both share, such as the landmarks, trees, coast and baked shading.
- `nigeria.json`: Nigeria's outline and rivers from Natural Earth (public domain).

Open the .blend files in Blender 5.3 or later to edit by hand, or change the scripts and rebuild
(they need the `shapely` package). Rebuilding overwrites hand edits, so pick one way of working.

    blender -b -P art/island/build_island.py -- out
    npx @gltf-transform/cli meshopt out/island_raw.glb public/models/spelltune_island.glb

    blender -b -P art/island/build_places.py -- out farm      # leave the name off to build all six
    npx @gltf-transform/cli meshopt out/farm_raw.glb public/models/spelltune_GreenFarm.glb

The renders (`island_render.png`, `farm.png` and so on), cropped, are the pictures on the loading screen
in `public/loader`.

## Names the app relies on

- Map (`src/components/IslandMap.tsx`): `P_LM_*`, `P_FerrisWheel`, `P_Cabin*`, `P_Balloon`, `P_Boat`, `P_Cloud*`.
  Landmark positions in `SITES` must match `src/components/islandPlaces.ts`.
- Places (`src/components/PlaceScene.tsx`): `P_Spin_*` and `P_Wheel_*` turn, `P_Swing_*` rocks, `P_Bob_*` floats,
  and `P_Tap_*` hops when tapped. Anything named this way in Blender moves without code changes.
