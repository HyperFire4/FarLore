# The statues in the Hall of the Gods

Blender (bpy) scripts that sculpt Odin on his throne, Thor, Freyja, Tyr, Heimdall, and Odin's wolves and ravens.
They use the helpers of `tools/statues`, `tools/works` and `tools/giants`, so put all of them and this folder in one place first, in that order. Copy `tools/water/figures.py` there too, under the name `wfig.py`.

1. `python gods.py thor tyr heimdall odin freyja wolf raven`: writes a `god_*.pkl` for each statue, and a picture of it
2. `python pack_norse.py gods.bin`: adds the last touch (`polish.py`: locks of fur, eyes, gold, brooches), makes fine and light copies and packs them into `gods.bin`, which belongs in `src/north/`

Set `MAKEHUMAN` to the `data/` folder of MakeHuman.

The game reads the file in `src/north/gods.js`.
