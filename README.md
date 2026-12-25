# Artush Bagratunyan · Portfolio

A static full-stack developer portfolio with original procedural graphics. The first screen uses a Canvas 2D renderer with perspective-projected 3D geometry; the rest of the site works without JavaScript. Motion can be paused and starts paused for visitors who prefer reduced motion.

## Preview locally

From the repository root, run `python -m http.server 4173` (or `py -m http.server 4173` on Windows), then open `http://localhost:4173/`. No package installation is required.

## GitHub Pages

In Settings → Pages, select **Deploy from a branch**, then **main** and **/ (root)**. The project uses relative asset paths and includes `.nojekyll`. Changes pushed to the publishing branch are picked up by GitHub Pages. The intended address is https://artushbagratunyan.github.io/portfolio/.
