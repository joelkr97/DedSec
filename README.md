# CODEFORM — She Is Only Numbers

A realistic-as-possible 3D character built **entirely from code and numbers** — no 3D model file (no .glb/.fbx/.obj).

- Body, jeans, top, hair and face are procedural Three.js geometry with PBR skin/denim/cloth shading and studio lighting.
- Live controls change colours (black jeans, red top, silver hair), hair length, skin tone, height/build, and a six-number walk cycle (stride, speed, arm swing, hip sway, bounce, lean).
- Preset buttons replay the demo sequence; a live parameter table shows the exact numbers.
- Drag to orbit, scroll/pinch to zoom, camera presets, play/pause walk.

Stack: Next.js App Router, React, TypeScript, Tailwind CSS, Three.js.
Run: `npm install && npm run dev` · Production: `npm run build && npm start`
No environment variables required.

Honest limit: stylised-realistic code-built character, not a photoreal human.

Inspired by the @tuandevapp reel concept of a character defined by a table of numbers. This is an original implementation; no third-party code or assets were copied.
