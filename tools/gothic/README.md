# The statues and ravens of the City of Endless Night

Blender (bpy) scripts that sculpt the lantern bearers of the gate, the first assassin, the mourning angel, the gargoyle, and three ravens: with spread wings, at rest and in flight.
They use the helpers of `tools/statues`, `tools/works`, `tools/giants` and `tools/norse`, so put all of them in one place first, in that order. Copy `figures.py` from this folder there under the name `figures_gothic.py`, and `pack.py` as `pack_gothic.py`.

1. `python figures_gothic.py bearer assassin angel gargoyle raven perch flyer`: writes a `go_*.pkl` for each figure
2. `python pack_gothic.py figures.bin`: makes a fine and a light copy of each and packs them into `figures.bin`, which belongs in `src/night/`

The game reads the file in `src/night/figs.js`.
