# Art bible (code-drawn, zero binary assets)

Identity: the Hollow, a dead machine-planet. Rust and steel, cyan machine light, amber suit. Warm light against cold dark.

Rules
- Light comes from the top-left. Each material has a 4-5 shade ramp (outline, shadow, base, light, glint). Never pure black; darkest is the outline `#161a24`.
- Characters and enemies: 1 px dark outline, silhouette first (must read as a solid shape at 1x), one glowing accent (visor, eye, rotor light).
- Sprites are palette-indexed string maps in `src/render/sprites.ts`; every row is padded to the sprite width. Tests check dimensions.
- Dithering: only 2-tone checker on large flat areas; no gradients.
- Player 16x24 art px, crawler 16x10, flyer 14x10. Facing right in the map; mirrored for left.
- Warning colours, one cue one meaning (pinned by `tests/elite.test.ts` for elites): amber `#ffcf4a` / `#ffb02a` = "this is about to hit you or teach you" (teach "!", boss "!", fuse ring, drop shadow, leaper landing mark); red = aimed fire and raiders; lime `#9aff3a` = a nest about to hatch; a white down-chevron with gold stars = a dazed foe still owes you its opening hit (grey stars once taken); ice blue `#8ac8ff`, mint `#5affc0`, violet `#d79aff` = elite modifiers (never a warning).
- Gallery: open `/?e2e=1&gallery=1` to see every tile, the player frames and enemies at 4x. e2e saves `e2e/out/10-gallery.png`; review it after any art change.

- Flash limit: nothing large flashes more than three times a second; boss blink goes through `render/flashfx.ts` (pinned by `tests/flashfx.test.ts`).
