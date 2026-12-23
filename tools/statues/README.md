# How the great statues are made

These scripts are not part of the game. They sculpt the three statues of the Flame Kingdom and pack them into `src/flame/statues.bin`.

1. `human.py` shapes and poses a real human body. It needs the MakeHuman data folder (body shapes, skeleton and weights, released as CC0). Set its path at the top of the file.
2. `goddess.py`, `goddess2.py`, `goddess3.py`: her pose and gown, then bodice, belt and mantle, then hair, crown, torch and wings.
3. `king2.py`: armour, straps, cape, beard, crown and sceptre.
4. `phoenix.py`: body, feathers, wings and train.
5. `export.py` simplifies, colours and packs everything, with a light copy of each statue for far away.

Cloth is simulated with Blender's Python module (`pip install bpy numpy scipy pillow`).
