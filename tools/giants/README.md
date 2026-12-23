# The statues of the Ruined City of the Giants

Blender (bpy) scripts that sculpt the Fallen King, the Sleeper, the gate guards, the giants pushing the doors, the open hand and the three crowned heads of the Drowned Street.
They use the helpers of `tools/statues` (`bl.py`, `human.py`, `parts.py`), so put both folders in one place first.

1. `python crownhead.py` and `python figures.py`: write a `.pkl` for each statue
2. `python pack_giants.py`: makes fine and light copies and packs them into `giants.bin`, which belongs in `src/giants/`

Set `MAKEHUMAN` to the `data/` folder of MakeHuman. Both the source tree and release 1.1.1 work.

The game reads the file in `src/giants/kit.js`. `src/world/skin.js` lays an unseen walking surface over the Fallen King.
