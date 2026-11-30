# Third-party anatomy assets

These files are third-party works under their own licences. They are separate from
the rest of this app, which is not covered by these licences.

## anatomy/anatomy.glb — 467 named human muscle meshes

- **BodyParts3D**, © The Database Center for Life Science (DBCLS), licensed under
  Creative Commons Attribution-Share Alike 2.1 Japan (the dataset is now published by DBCLS under CC BY 4.0).
  https://dbarchive.biosciencedbc.jp/en/bodyparts3d/
- **Z-Anatomy** by Gauthier Kervyn, licensed under CC BY-SA 4.0.
  https://github.com/Z-Anatomy/Models-of-human-anatomy
- Obtained via JohanBellander/BodyExplorer and Draco-compressed by
  **Kinetic Atlas** (https://github.com/abhitsian/kinetic-atlas, commit aff01db),
  copied here **unmodified**.
- Licence: **CC BY-SA 4.0** (full text: `LICENSE-CC-BY-SA-4.0.txt`,
  https://creativecommons.org/licenses/by-sa/4.0/). Any modified version of this
  mesh file must stay under CC BY-SA.

## anatomy/head.glb — head scan

- Head scan by **Lee Perry-Smith**, Infinite-Realities (https://ir-ltd.net/),
  distributed with three.js as `LeePerrySmith.glb`; clipped to head and neck by Kinetic Atlas.
- Licence: **CC BY 3.0** (https://creativecommons.org/licenses/by/3.0/).

## vendor/three/ — rendering

- **three.js r169**, © 2010–2024 three.js authors, MIT licence (see `vendor/three/LICENSE`).
  Includes GLTFLoader, DRACOLoader, OrbitControls and BufferGeometryUtils.
- **Draco decoder** (`vendor/three/draco/`), © Google LLC, Apache License 2.0
  (https://github.com/google/draco).

## Exercise → muscle mapping

The mapping of exercises to primary and secondary muscles in `js/body.js` was written
for this app. It was checked against general anatomy references and is not copied
from any dataset.
