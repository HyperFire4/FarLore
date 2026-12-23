# How the character's movements are made

`make.mjs` turns Mixamo FBX files into `public/hero-anim.json`. Run it from the project folder:

    node tools/animation/make.mjs <folder with the FBX files>

It cuts clean loops, lines up the steps, and stores only the bones that move. The FBX files themselves are not kept here.
To add a movement, add its file name to `F` in `make.mjs`, cut it at the bottom, and use it in `src/world/animation.js`.
