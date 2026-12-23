# The great works of the Flame Kingdom

Blender (bpy) scripts that sculpt the dancing dragon, the harbour gate dragon, the giant phoenix, the hawk, the lava giant and the three rulers of the Avenue of Fire Kings.
They use the helpers of `tools/statues` (`bl.py`, `human.py`, `parts.py`, `phoenix.py`), so put both folders in one place first.

1. `python dragon.py`, `python gate.py`, `python birds.py`, `python giant.py`, `python kings.py`: each writes a `.pkl` with a fine model and a light one for far away
2. `python pack_works.py ../../src/flame/works.bin`: packs all of them for the game

The game reads the file in `src/flame/works.js`. The bodies are bent and flapped on the graphics card in `src/flame/living.js`.
