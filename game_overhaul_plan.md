# 🎮 Game Overhaul: Cidade dos Climas

Plan for a complete technical and visual overhaul of the educational game "Cidade dos Climas".

## 🎯 Objectives
- **Visual Modernization**: Replace 2010-style programmatic graphics with high-fidelity, futuristic assets.
- **Bug Fixes**: Eliminate background artifacts, resolve potential loading hangs, and stabilize character physics.
- **Innovative Mechanics**: Add a dash system, parallax scrolling, and dynamic environmental effects.
- **Enhanced UX**: Modernize the HUD and UI scenes with glassmorphism and smooth transitions.

## 🏗️ Architecture Updates
- **Assets**: Transition from `Phaser.Graphics` textures to high-quality `.png` assets.
- **Backgrounds**: Implementation of a 3-layer parallax system.
- **Interaction**: Addition of a `Dash` mechanic (Shift key) and improved jump physics.

## 📝 Task List

### Phase 1: Asset Generation & Setup
- [ ] Generate `hero_futuristic_sheet.png` (Character with animations)
- [ ] Generate `praia_parallax_layers` (Backgrounds)
- [ ] Generate `serra_parallax_layers` (Backgrounds)
- [ ] Generate `sertao_parallax_layers` (Backgrounds)
- [ ] Generate `trap_drone_bee.png` & `slime_glow.png` (Enemies)
- [ ] Generate `collectible_orb.png` & `math_token.png` (Items)

### Phase 2: UI Overhaul (Modern Theme)
- [ ] Update `LoginScene.js`: Futuristic/Neon login portal.
- [ ] Update `MenuScene.js`: Interactive main hub with blurred panels.
- [ ] Update `LevelSelectScene.js`: Glowing level cards with progress indicators.

### Phase 3: GameScene Overhaul
- [ ] Implement multi-layer parallax scrolling.
- [ ] Replace programmatic platforms with high-quality sprite-based platforms.
- [ ] Implement **Dash System** (Cooldown HUD + Physics).
- [ ] Modernize the HUD (Floating glassmorphism panel).
- [ ] Add "Juice": Squish/Stretch on jump, Bloom effects, Improved particles.

### Phase 4: Bug Fixing & Polish
- [ ] Localize all assets (Remove `labs.phaser.io` dependencies).
- [ ] Fix background clipping/artifacts.
- [ ] Performance audit (Optimize draw calls).

## 🧪 Verification Criteria
- Game runs at stable 60 FPS on mobile and desktop.
- No remote asset loading errors.
- All "collectible" and "quiz" triggers fire correctly.
- Dash mechanic is responsive and balanced.
