# AGENTS.md — Astro Survivor: Gravity Swarm

Codex reads this file on every task. Treat it as the single source of truth.

## Project

- Name: astro-survivor-gravity-swarm
- Owner: SodaPopinzki
- Type: browser-based Asteroids × survivors-like roguelite arcade game
- Repo: github.com/SodaPopinzki/astro-survivor-gravity-swarm
- Live URL: astro-survivor-gravity-swarm.pages.dev
- Core inspiration: Asteroids movement + Vampire Survivors progression
- Build style: small sequential Codex PRs, one feature branch per prompt

## Hard stack constraints

- Build tool: Vite
- Language: Vanilla JavaScript, ES modules
- Renderer: HTML5 Canvas 2D only
- No WebGL
- No Phaser
- No PixiJS
- No React
- No TypeScript
- No runtime dependencies
- Only allowed package dependency: vite as devDependency
- Audio: Web Audio API only
- Assets: generated in code only
- Storage: localStorage only

If a task seems to need a dependency, stop and ask before adding it.

## File structure

Use only the locked structure in this repo. Do not create files outside:
- root project files
- public/
- src/
- src/core/
- src/data/
- src/entities/
- src/systems/
- src/render/

## Game identity

This is not a generic top-down shooter.

Always preserve:
- Asteroids-style thrust, rotation, momentum, drag, and screen wrap
- Survivors-like auto-weapons, XP, level-up choices, evolutions, and stage pressure
- Vector arcade aesthetic
- High game-feel: particles, shake, glow, sound, slow-mo, readable HUD

## Update order

Use this order every frame:

1. Read input
2. Advance timers
3. Update stage director
4. Update ship
5. Update weapons/cooldowns
6. Spawn projectiles
7. Update enemies/asteroids/bosses
8. Update projectiles
9. Update pickups
10. Collision resolution
11. XP/level-up checks
12. Cleanup/death queues
13. Camera shake/effects
14. Render

## Performance budget

Target 60 FPS.

Hard caps:
- asteroids: 160
- enemies: 220
- bosses: 1
- player projectiles: 500
- enemy projectiles: 350
- particles: 900
- pickups: 250

If caps are exceeded:
- Do not spawn decorative entities
- Merge nearby XP pickups
- Drop oldest particles
- Prioritize gameplay over visual effects

## Quality gates before every commit

Codex must run:
- npm run build
- npm run dev
- open http://localhost:5173 in the in-app browser
- take a screenshot
- confirm console has zero errors
- verify prompt-specific success criteria

## Git workflow

Every prompt must:

1. git checkout main && git pull --ff-only origin main
2. git checkout -b codex/<short-feature-name>
3. Do the work
4. Verify in the in-app browser
5. npm run build
6. git add -A
7. git commit -m "<conventional commit>"
8. git push -u origin codex/<short-feature-name>
9. gh pr create --base main --head codex/<short-feature-name> --title "<title>" --body "<body>"
10. STOP. Do not merge.

If gh is not authenticated, push the branch and print the GitHub comparison URL.

## Never do these

- Never merge PRs
- Never add runtime dependencies
- Never skip browser verification
- Never remove Asteroids movement
- Never convert the project to React/TypeScript
- Never add external images, fonts, or audio files
- Never commit node_modules or dist
- Never create files outside the locked project structure.
