# bin-night
Brisbane based bin chicken arcade RPG


Play it at [tombawden.dev/bin-night](https://tombawden.dev/bin-night/).

- `game/` is the game, and the only folder that gets published. A push to `main` that changes it goes live in a few minutes.
- To run it on your own machine: `python3 -m http.server -d game`, then open http://localhost:8000.
- For a release, raise the version number in three places together: every `?v=`, `game-version` in `game/index.html` and `VER` in `game/game.js`.
- The history before December 30 2026 came over from [tommyb86.github.io](https://github.com/tommyb86/tommyb86.github.io), where the game was in `bin-night/`.

Map data © [OpenStreetMap contributors](https://www.openstreetmap.org/copyright).
