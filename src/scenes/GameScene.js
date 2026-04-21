import Phaser from 'phaser';
import { GAME_CONFIG } from '../config.js';
import { safeStorage } from '../utils/storage.js';
import { AudioService } from '../services/AudioService.js';
import { MobileControls } from '../services/MobileControls.js';

export class GameScene extends Phaser.Scene {
    constructor() {
        super('GameScene');
    }

    init(data) {
        this.level      = data.level || 1;
        this.isMultiplayer = data.multiplayer || false;
        this.lives      = GAME_CONFIG.MAX_LIVES;
        this.score      = 0;
        this.keysGot    = 0;
        this.totalKeys  = GAME_CONFIG.TOTAL_KEYS;
        this.mathDone   = 0;
        this.totalMath  = GAME_CONFIG.TOTAL_QUIZZES;
        this.isDead     = false;
        this.canDblJump = false;
        this.canDblJump2 = false;
        this.isSolvingQuiz = false;
        this.isPaused   = false;
        this.pauseMenuActive = false;
        this.isDashing  = false;
        this.isDashing2 = false;
        this.dashCooldown = false;
        this.dashCooldown2 = false;
        this._doorHint  = false;
        this._doorPulse = null;
        this.checkpoints = [];
        this.lastCheckpoint = { x: 120, y: data.startY || (this.scale.height - 130) };
    }

    create() {
        const W      = this.scale.width;
        const H      = this.scale.height;
        const WORLD  = GAME_CONFIG.WORLD_WIDTH;

        // Inicializar AudioService
        this.audio = new AudioService(this);

        // SISTEMA DE PARALLAX MODERNO (MÚLTIPLAS CAMADAS)
        const levelConfig = GAME_CONFIG.LEVEL_COLORS[this.level];
        
        if (this.level === 3) {
            // Sertão - 3 Camadas Reais
            this.bgFar = this.add.tileSprite(W/2, H/2, WORLD, H, 'sertao_far')
                .setScrollFactor(0, 0).setDepth(-10).setScale(1.2);
            this.bgMid = this.add.tileSprite(W/2, H/2, WORLD, H, 'sertao_mid')
                .setScrollFactor(0, 0).setDepth(-9).setScale(1.1);
            this.bgNear = this.add.tileSprite(W/2, H/2, WORLD, H, 'sertao_new')
                .setScrollFactor(0, 0).setDepth(-8).setAlpha(0.6);
        } else if (this.level === 2) {
            // Serra - 2 Camadas
            this.bgFar = this.add.tileSprite(W/2, H/2, WORLD, H, 'serra_far')
                .setScrollFactor(0, 0).setDepth(-10).setScale(1.2);
            this.bgMid = this.add.tileSprite(W/2, H/2, WORLD, H, 'serra_new')
                .setScrollFactor(0, 0).setDepth(-9).setAlpha(0.8);
            this.bgNear = null;
        } else {
            // Praia - 2 Camadas
            this.bgFar = this.add.tileSprite(W/2, H/2, WORLD, H, 'praia_far')
                .setScrollFactor(0, 0).setDepth(-10).setScale(1.2);
            this.bgMid = this.add.tileSprite(W/2, H/2, WORLD, H, 'praia_new')
                .setScrollFactor(0, 0).setDepth(-9).setAlpha(0.8);
            this.bgNear = null;
        }

        const overlay = this.add.rectangle(W / 2, H / 2, W, H, 0x000000, 0.1)
            .setScrollFactor(0);

        // NÉVOA DE PROFUNDIDADE ATMOSFÉRICA
        this._createDepthFog(W, H, WORLD, levelConfig);

        this.platforms = this.physics.add.staticGroup();
        const pCol     = levelConfig.platform;

        // --- CHÃO INICIAL SÓLIDO ---
        this._mkPlat(WORLD / 2, H - 10, WORLD, 40, pCol); // Chão em toda a extensão da fase

        const islandLayout = [
            { x:  350, y: 420, w: 260 },
            { x:  680, y: 350, w: 220 },
            { x: 1000, y: 440, w: 280 },
            { x: 1320, y: 310, w: 200 },
            { x: 1650, y: 420, w: 260 },
            { x: 1950, y: 340, w: 220 },
            { x: 2250, y: 250, w: 200 },
            { x: 2560, y: 390, w: 260 },
            { x: 2860, y: 300, w: 220 },
            { x: 3180, y: 440, w: 280 },
            { x: 3500, y: 330, w: 200 },
            { x: 3820, y: 420, w: 260 },
            { x: 4150, y: 300, w: 220 },
            { x: 4500, y: 380, w: 260 },
        ];
        islandLayout.forEach(p => this._mkPlat(p.x, p.y, p.w, 32, pCol));

        // CHECKPOINTS
        this.createCheckpoints(islandLayout, H, pCol);

        // GRUPOS DE INIMIGOS E OBJETIVOS
        this.enemies = this.physics.add.group();
        
        // --- PORTA DE SAÍDA REAL ---
        this.door = this.physics.add.staticImage(WORLD - 200, H - 150, 'door_tex').setScale(1.5).setDepth(1);
        this.physics.add.existing(this.door, true);
        
        // Brilho da Porta
        this.tweens.add({
            targets: this.door, alpha: 0.6, duration: 1000, yoyo: true, repeat: -1
        });
        
        // Criar alguns inimigos (Slimes e Abelhas)
        [islandLayout[2], islandLayout[5], islandLayout[8], islandLayout[12]].forEach((p, i) => {
            const type = i % 2 === 0 ? 'slime_new' : 'bee_new';
            const enemy = this.enemies.create(p.x, p.y - 60, type);
            enemy.setBounce(1);
            enemy.setCollideWorldBounds(true);
            enemy.setVelocityX(Phaser.Math.Between(50, 150));
            enemy.setScale(GAME_CONFIG.ENEMY_SCALE);

            // Animação de "respiração" (dá vida ao inimigo)
            this.tweens.add({
                targets: enemy,
                scaleY: enemy.scaleY * (type === 'slime_new' ? 0.85 : 0.92),
                scaleX: enemy.scaleX * (type === 'slime_new' ? 1.1  : 1.05),
                duration: Phaser.Math.Between(550, 850),
                yoyo: true, repeat: -1, ease: 'Sine.easeInOut'
            });

            // Abelhas flutuam levemente
            if (type === 'bee_new') {
                this.tweens.add({
                    targets: enemy,
                    y: enemy.y - 10,
                    duration: Phaser.Math.Between(800, 1200),
                    yoyo: true, repeat: -1, ease: 'Sine.easeInOut'
                });
            }
        });

        this.physics.add.collider(this.enemies, this.platforms);

        // Verificação de segurança: garantir que textura de partícula existe
        if (!this.textures.exists('particle')) {
            const g = this.make.graphics({ x: 0, y: 0, add: false });
            g.fillStyle(0xffffff, 1);
            g.fillCircle(4, 4, 4);
            g.generateTexture('particle', 8, 8);
            g.destroy();
        }

        // JOGADOR 1 — aplica tint do personagem selecionado
        const savedChar = JSON.parse(localStorage.getItem('selectedChar') || '{"tint":16777215}');
        this.player = this._createPlayer(120, H - 130, 'hero_idle', 1, levelConfig.particle);
        this.player.setTint(savedChar.tint || 0xffffff);
        this.player.setCollideWorldBounds(true);
        
        // JOGADOR 2 (Opcional)
        if (this.isMultiplayer) {
            this.player2 = this._createPlayer(180, H - 130, 'hero_idle', 2, 0xff00ff);
            this.player2.setTint(0xff99ff);
        }

        this.mathGroup = this.physics.add.staticGroup();
        [islandLayout[4], islandLayout[9], islandLayout[13]].forEach(p => {
            if (!p) return;
            const block = this.mathGroup.create(p.x, p.y - 120, 'math_tex');
            block.setAlpha(1); // Sólido
            block.setTint(0xffffff); // Sem tint para manter a cor sólida do Preload
        });

        // --- AMBIENTE ANIMADO (CYBER BEACH) ---
        this.envContainer = this.add.container(0, 0).setDepth(-5);
        
        // Coqueiros que balançam
        islandLayout.forEach((p, i) => {
            if (i % 3 === 0) {
                const palm = this.add.sprite(p.x + 50, p.y - 65, 'palm_tex').setOrigin(0.5, 1);
                this.tweens.add({
                    targets: palm, angle: 5, duration: 3000, yoyo: true, repeat: -1, ease: 'Sine.easeInOut'
                });
                this.envContainer.add(palm);
            }
        });

        // Nuvens em movimento
        for (let i = 0; i < 10; i++) {
            const cloud = this.add.text(Phaser.Math.Between(0, WORLD), Phaser.Math.Between(50, 200), '☁️', { fontSize: '64px' }).setAlpha(0.3);
            this.tweens.add({
                targets: cloud, x: '+=200', duration: Phaser.Math.Between(10000, 20000), repeat: -1, yoyo: true
            });
        }

        // Adicionar colisões
        this.time.delayedCall(100, () => {
            if (this.player && this.player.body) {
                this.physics.add.collider(this.player, this.platforms);
                this.physics.add.collider(this.player, this.mathGroup, (p, m) => {
                    this._triggerMath(p, m); // Qualquer lado
                });
            }
            if (this.player2 && this.player2.body) {
                this.physics.add.collider(this.player2, this.platforms);
                this.physics.add.collider(this.player2, this.mathGroup, (p, m) => {
                    this._triggerMath(p, m); // Bate de qualquer lado agora
                });
            }
        });

        this.keyGroup = this.physics.add.staticGroup();
        [islandLayout[1], islandLayout[6], islandLayout[11]].forEach(p => {
            if (!p) return;
            const key = this.keyGroup.create(p.x, p.y - 50, 'key_tex');
            this.tweens.add({
                targets: key,
                y: key.y - 10,
                duration: 1000,
                yoyo: true,
                repeat: -1,
                ease: 'Sine.easeInOut'
            });
        });

        this.time.delayedCall(250, () => {
            const register = (p) => {
                if (!p || !p.body) return;
                this.physics.add.overlap(p, this.enemies, this._hitEnemy, null, this);
                this.physics.add.overlap(p, this.keyGroup, (_, k) => {
                    k.destroy();
                    this.keysGot++;
                    this.score += GAME_CONFIG.KEY_SCORE;
                    this.updateHUD();
                    this.showFloatingText(k.x, k.y, '+🔑 +100', '#f1c40f');
                    this.emitParticles(k.x, k.y, 0xf1c40f);
                    this.audio.playCoin(); 
                }, null, this);
                this.physics.add.overlap(p, this.door, this._reachDoor, null, this);
            };
            register(this.player);
            if (this.player2) register(this.player2);
        });

        // --- HUD 3D PREMIUM ---
        this.hud = this.add.container(0, 0).setScrollFactor(0).setDepth(200);

        const hudG = this.add.graphics();

        // Painel ESQUERDO — Vida (formato assimétrico 3D)
        hudG.fillStyle(0x000000, 0.78);
        hudG.fillRoundedRect(14, 14, 200, 68, { tl: 8, tr: 26, bl: 8, br: 26 });
        hudG.lineStyle(2, 0x00f2ff, 0.95);
        hudG.strokeRoundedRect(14, 14, 200, 68, { tl: 8, tr: 26, bl: 8, br: 26 });
        // Bevel superior (linha de luz 3D)
        hudG.fillStyle(0x00f2ff, 0.18);
        hudG.fillRect(15, 15, 198, 4);

        // Painel CENTRAL — Objetivos
        hudG.fillStyle(0x000000, 0.78);
        hudG.fillRoundedRect(W / 2 - 170, 14, 340, 68, 16);
        hudG.lineStyle(2, 0xf1c40f, 0.85);
        hudG.strokeRoundedRect(W / 2 - 170, 14, 340, 68, 16);
        hudG.fillStyle(0xf1c40f, 0.12);
        hudG.fillRect(W / 2 - 169, 15, 338, 4);
        // Divisor central
        hudG.lineStyle(1, 0xffffff, 0.18);
        hudG.lineBetween(W / 2, 24, W / 2, 72);

        // Painel DIREITO — Score (espelho assimétrico)
        hudG.fillStyle(0x000000, 0.78);
        hudG.fillRoundedRect(W - 214, 14, 200, 68, { tl: 26, tr: 8, bl: 26, br: 8 });
        hudG.lineStyle(2, 0xff00ff, 0.95);
        hudG.strokeRoundedRect(W - 214, 14, 200, 68, { tl: 26, tr: 8, bl: 26, br: 8 });
        hudG.fillStyle(0xff00ff, 0.18);
        hudG.fillRect(W - 213, 15, 198, 4);

        this.hud.add(hudG);

        // --- Conteúdo esquerdo ---
        this.heroIcon = this.add.image(50, 48, 'hero_idle').setScale(0.85);
        this.lifeText = this.add.text(82, 30, '❤️❤️❤️', { fontSize: '21px' });
        const lifeLabel = this.add.text(82, 58, 'VIDAS', {
            fontFamily: 'Orbitron', fontSize: '9px', fill: '#00f2ff', alpha: 0.75
        });
        this.hud.add([this.heroIcon, this.lifeText, lifeLabel]);

        // --- Conteúdo central ---
        const keyLabel  = this.add.text(W / 2 - 85, 22, 'CHAVES',   { fontFamily: 'Orbitron', fontSize: '9px', fill: '#f1c40f' }).setOrigin(0.5);
        const quizLabel = this.add.text(W / 2 + 85, 22, 'QUIZZES',  { fontFamily: 'Orbitron', fontSize: '9px', fill: '#00ff88' }).setOrigin(0.5);
        this.keyText  = this.add.text(W / 2 - 85, 50, '🔑 0 / 3', { fontFamily: 'Orbitron', fontSize: '17px', fontWeight: '900', fill: '#f1c40f' }).setOrigin(0.5);
        this.quizText = this.add.text(W / 2 + 85, 50, '📐 0 / 3', { fontFamily: 'Orbitron', fontSize: '17px', fontWeight: '900', fill: '#00ff88' }).setOrigin(0.5);
        this.hud.add([keyLabel, quizLabel, this.keyText, this.quizText]);

        // --- Conteúdo direito ---
        const scoreLabel = this.add.text(W - 114, 22, 'PONTOS', {
            fontFamily: 'Orbitron', fontSize: '9px', fill: '#ff00ff', alpha: 0.75
        }).setOrigin(0.5);
        this.scoreText = this.add.text(W - 114, 50, '000000', {
            fontFamily: 'Orbitron', fontSize: '24px', fontWeight: '900', fill: '#fff',
            stroke: '#ff00ff', strokeThickness: 1
        }).setOrigin(0.5);
        const pauseBtn = this.add.text(W - 28, 48, '⏸', { fontSize: '24px', fill: '#fff' })
            .setOrigin(0.5).setInteractive({ useHandCursor: true });
        pauseBtn.on('pointerdown', () => this.showPauseMenu());
        this.hud.add([scoreLabel, this.scoreText, pauseBtn]);

        // --- Banner de entrada do nível ---
        const names    = ['🌊 PRAIA — NÍVEL 1', '🌿 SERRA — NÍVEL 2', '☀️ SERTÃO — NÍVEL 3'];
        const bannerBg = this.add.rectangle(W / 2, 115, 460, 52, 0x000000, 0.65).setScrollFactor(0).setDepth(10);
        const banner   = this.add.text(W / 2, 115, names[this.level - 1], {
            fontFamily: '"Inter", sans-serif', fontSize: '30px',
            fill: '#fff', fontWeight: '900', stroke: '#000', strokeThickness: 6
        }).setOrigin(0.5).setScrollFactor(0).setDepth(11);

        this.time.delayedCall(2500, () => {
            this.tweens.add({ targets: [banner, bannerBg], alpha: 0, duration: 500 });
        });

        this.cursors = this.input.keyboard.createCursorKeys();
        this.wasd    = this.input.keyboard.addKeys({
            up:    Phaser.Input.Keyboard.KeyCodes.W,
            left:  Phaser.Input.Keyboard.KeyCodes.A,
            right: Phaser.Input.Keyboard.KeyCodes.D,
        });

        this.cameras.main.setBounds(0, 0, WORLD, H);
        this.physics.world.setBounds(0, 0, WORLD, H); // Limite exato da tela
        
        // Câmera que segue ambos os jogadores (Média das posições)
        // EFEITOS DE PÓS-PROCESSAMENTO (CYBERPUNK)
        const vignette = this.add.graphics().setScrollFactor(0).setDepth(100);
        vignette.fillStyle(0x000000, 0.4);
        // Criar um gradiente radial manual (Phaser Graphics não tem radial fill nativo fácil, então usamos círculos)
        for(let i = 1; i > 0; i -= 0.1) {
            vignette.lineStyle(W * (1-i), 0x000000, 0.05);
            vignette.strokeRect(0, 0, W, H);
        }

        // Scanlines
        const scanlines = this.add.tileSprite(W/2, H/2, W, H, 'particle')
            .setAlpha(0.05).setScrollFactor(0).setDepth(101).setTint(0x000000);
        scanlines.setScale(W, 0.5);

        this.cameras.main.startFollow(this.player, true, 0.1, 0.1);
        this.cameras.main.setLerp(0.1, 0.1);

        this.createInGameButtons(W, H);
        
        // CONTROLES MOBILE - Adicionar botões touch para mobile
        this.mobileControls = new MobileControls(this);

        // Limpeza segura ao sair da cena
        this.events.once('shutdown', () => {
            if (this.physics && this.physics.world) {
                this.physics.world.pause();
            }
            if (this.mobileControls) this.mobileControls.destroy();
        });
    }

    createInGameButtons(W, H) {
        // Botão de som — posicionado abaixo do HUD, canto inferior esquerdo
        const soundEnabled = localStorage.getItem('soundEnabled') !== 'false';
        const soundBtn = this.add.text(20, H - 50, soundEnabled ? '🔊' : '🔇', {
            fontSize: '22px',
            backgroundColor: '#00000088',
            padding: { x: 10, y: 6 }
        }).setInteractive({ useHandCursor: true }).setScrollFactor(0).setDepth(20);

        soundBtn.on('pointerdown', () => {
            const enabled = localStorage.getItem('soundEnabled') !== 'false';
            const newState = !enabled;
            localStorage.setItem('soundEnabled', String(newState));
            soundBtn.setText(newState ? '🔊' : '🔇');
        });
    }

    showPauseMenu() {
        if (this.pauseMenuActive) return;
        this.pauseMenuActive = true;
        this.player.setVelocity(0, 0);
        this.player.setData('frozen', true);
        
        const W = this.scale.width;
        const H = this.scale.height;
        
        this.pauseOverlay = this.add.rectangle(W/2, H/2, W, H, 0x000000, 0.7).setScrollFactor(0).setDepth(30);
        
        this.pauseModal = this.add.rectangle(W/2, H/2, 400, 280, 0x1a252f, 0.95)
            .setScrollFactor(0).setDepth(31)
            .setStrokeStyle(4, 0xffffff, 0.5);
        
        this.pauseTitle = this.add.text(W/2, H/2 - 100, '⏸️ JOGO PAUSADO', {
            fontFamily: '"Inter", sans-serif', fontSize: '32px', fontWeight: '900', fill: '#fff'
        }).setOrigin(0.5).setScrollFactor(0).setDepth(32);
        
        this.resumeBtn = this.add.text(W/2, H/2 - 30, '▶ CONTINUAR', {
            fontFamily: '"Inter", sans-serif', fontSize: '24px', fontWeight: '900', fill: '#fff',
            backgroundColor: '#27ae60', padding: { x: 20, y: 10 }
        }).setOrigin(0.5).setInteractive({ useHandCursor: true }).setScrollFactor(0).setDepth(32);

        this.resumeBtn.on('pointerover', () => this.resumeBtn.setStyle({ fill: '#f1c40f' }));
        this.resumeBtn.on('pointerout', () => this.resumeBtn.setStyle({ fill: '#fff' }));
        this.resumeBtn.on('pointerdown', () => this.closePauseMenu());

        this.restartBtn = this.add.text(W/2, H/2 + 40, '🔄 REINICIAR', {
            fontFamily: '"Inter", sans-serif', fontSize: '24px', fontWeight: '900', fill: '#fff',
            backgroundColor: '#3498db', padding: { x: 20, y: 10 }
        }).setOrigin(0.5).setInteractive({ useHandCursor: true }).setScrollFactor(0).setDepth(32);

        this.restartBtn.on('pointerover', () => this.restartBtn.setStyle({ fill: '#f1c40f' }));
        this.restartBtn.on('pointerout', () => this.restartBtn.setStyle({ fill: '#fff' }));
        this.restartBtn.on('pointerdown', () => {
            this.pauseMenuActive = false;
            this.cameras.main.fade(300, 0, 0, 0);
            this.time.delayedCall(300, () => {
                this.scene.start('GameScene', { level: this.level });
            });
        });

        this.exitBtn = this.add.text(W/2, H/2 + 110, '🏠 SAIR', {
            fontFamily: '"Inter", sans-serif', fontSize: '24px', fontWeight: '900', fill: '#fff',
            backgroundColor: '#e74c3c', padding: { x: 20, y: 10 }
        }).setOrigin(0.5).setInteractive({ useHandCursor: true }).setScrollFactor(0).setDepth(32);

        this.exitBtn.on('pointerover', () => this.exitBtn.setStyle({ fill: '#f1c40f' }));
        this.exitBtn.on('pointerout', () => this.exitBtn.setStyle({ fill: '#fff' }));
        this.exitBtn.on('pointerdown', () => {
            this.pauseMenuActive = false;
            this.cameras.main.fade(300, 0, 0, 0);
            this.time.delayedCall(300, () => this.scene.start('MenuScene'));
        });
    }

    closePauseMenu() {
        this.pauseMenuActive = false;
        if (this.pauseOverlay) this.pauseOverlay.destroy();
        if (this.pauseModal) this.pauseModal.destroy();
        if (this.pauseTitle) this.pauseTitle.destroy();
        if (this.resumeBtn) this.resumeBtn.destroy();
        if (this.restartBtn) this.restartBtn.destroy();
        if (this.exitBtn) this.exitBtn.destroy();
        this.player.setData('frozen', false);
    }

    playSound(key, config = { volume: 0.7 }) {
        if (localStorage.getItem('soundEnabled') === 'false') return;
        if (!this.sound) return;
        try {
            this.sound.play(key, config);
        } catch (e) {
            // ignore missing sound when playback is not ready
        }
    }

    createParticleEmitter() {
        this.particlesEmitter = this.add.particles(0, 0, 'particle', {
            speed: { min: 20, max: 80 },
            angle: { min: 0, max: 360 },
            scale: { start: 0.4, end: 0 },
            lifespan: 600,
            gravityY: 0,
            emitting: false,
            quantity: 15
        });
    }

    applyCharacterAppearance(type) {
        const charColors = {
            default: { tint: 0xffffff },
            ninja: { tint: 0x1a1a2e },
            astronaut: { tint: 0xecf0f1 },
            robot: { tint: 0x95a5a6 }
        };
        
        const charColor = charColors[type] || charColors.default;
        
        if (type === 'robot') {
            this.player.setTint(0x7f8c8d);
        } else if (type === 'astronaut') {
            this.player.setTint(0xecf0f1);
        } else if (type === 'ninja') {
            this.player.setTint(0x1a1a2e);
        }
    }

    emitParticles(x, y, color) {
        if (this.particlesEmitter) {
            this.particlesEmitter.emitParticleAt(x, y, 20);
            this.particlesEmitter.setParticleTint(color);
        }
    }

    showFloatingText(x, y, text, color) {
        const ft = this.add.text(x, y - 30, text, {
            fontFamily: '"Inter", sans-serif', fontSize: '24px',
            fontWeight: '900', fill: color, stroke: '#000', strokeThickness: 4
        }).setOrigin(0.5).setDepth(15);
        
        const angle = Phaser.Math.Between(-15, 15);
        ft.setAngle(angle);

        this.tweens.add({
            targets: ft,
            y: ft.y - 80,
            x: ft.x + Phaser.Math.Between(-30, 30),
            alpha: 0,
            duration: 1200,
            ease: 'Back.easeOut',
            onComplete: () => ft.destroy()
        });
    }

    _createDepthFog(W, H, WORLD, levelConfig) {
        const fogColor = levelConfig.platform;

        // Névoa de horizonte (faixa suave no meio do cenário)
        const horizonFog = this.add.graphics().setDepth(-6);
        horizonFog.fillGradientStyle(fogColor, fogColor, 0x000000, 0x000000, 0.04, 0.04, 0, 0);
        horizonFog.fillRect(0, H * 0.25, WORLD, H * 0.25);

        // Névoa de chão (mais densa na parte inferior)
        const groundFog = this.add.graphics().setDepth(-5);
        groundFog.fillGradientStyle(0x000000, 0x000000, fogColor, fogColor, 0, 0, 0.12, 0.12);
        groundFog.fillRect(0, H * 0.72, WORLD, H * 0.28);

        // Grade de perspectiva no chão (ilusão 3D)
        const grid = this.add.graphics().setDepth(-4).setAlpha(0.12);
        grid.lineStyle(1, fogColor, 1);
        // Linhas horizontais convergentes
        for (let row = 0; row < 8; row++) {
            const yy = H * 0.78 + row * 16;
            grid.lineBetween(0, yy, WORLD, yy);
        }
        // Linhas verticais (perspectiva)
        for (let col = 0; col <= WORLD; col += 220) {
            grid.lineBetween(col, H * 0.78, col, H);
        }
    }

    _mkPlat(x, y, w, h, color) {
        const sideH = 14; // espessura da face frontal 3D

        // Extrair componentes RGB para calcular cores derivadas
        const r = (color >> 16) & 0xff;
        const g2 = (color >> 8) & 0xff;
        const b = color & 0xff;
        const darkColor  = ((Math.max(0, r - 80) << 16) | (Math.max(0, g2 - 80) << 8) | Math.max(0, b - 80));
        const lightColor = ((Math.min(255, r + 90) << 16) | (Math.min(255, g2 + 90) << 8) | Math.min(255, b + 90));

        // Sombra projetada no chão (offset direita/baixo)
        this.add.rectangle(x + 9, y + h / 2 + sideH + 5, w + 6, sideH + 4, 0x000000, 0.28).setDepth(0);

        // Aura de brilho ambiente (glow neon)
        this.add.rectangle(x, y - 1, w + 10, h + 6, color, 0.08).setDepth(0.3);

        // Face FRONTAL 3D (lado visível abaixo da superfície)
        this.add.rectangle(x, y + h / 2 + sideH / 2, w, sideH, darkColor, 1).setDepth(1);

        // Borda inferior da face frontal (mais escura — reforça volume)
        this.add.rectangle(x, y + h / 2 + sideH - 1, w, 3, 0x000000, 0.5).setDepth(1.5);

        // Superfície SUPERIOR (textura aplicada com tint de cor do nível)
        const p = this.platforms.create(x, y, 'plat_futuristic');
        p.setDisplaySize(w, h).setDepth(2).refreshBody();
        p.setTint(color);

        // Linha de destaque no TOPO (iluminação — essência do 3D)
        this.add.rectangle(x, y - h / 2 + 1, w, 3, lightColor, 0.95).setDepth(3);

        // Cantos accent neon
        this.add.rectangle(x - w / 2 + 4, y - h / 2 + 1, 8, 3, 0xffffff, 0.7).setDepth(3.5);
        this.add.rectangle(x + w / 2 - 4, y - h / 2 + 1, 8, 3, 0xffffff, 0.7).setDepth(3.5);
    }

    update() {
        if (this.isDead || !this.player || !this.player.active || !this.player.body) return;
        if (this.player.getData('frozen')) return;
        if (this.pauseMenuActive) return;

        // --- ATUALIZAÇÃO DOS JOGADORES (ISOLADA) ---
        this._updatePlayer(this.player, this.wasd, 1);
        if (this.isMultiplayer && this.player2) {
            this._updatePlayer(this.player2, this.cursors, 2);
        }

        // --- DASH MECÂNICO (PLAYER 1 - SHIFT) ---
        this._handleDash(this.player, Phaser.Input.Keyboard.KeyCodes.SHIFT, 1);
        
        // --- DASH MECÂNICO (PLAYER 2 - SPACE ou outro) ---
        if (this.player2) {
            this._handleDash(this.player2, Phaser.Input.Keyboard.KeyCodes.SPACE, 2);
        }

        // --- ATUALIZAÇÃO PARALLAX ---
        if (this.bgFar) this.bgFar.tilePositionX = this.cameras.main.scrollX * 0.1;
        if (this.bgMid) this.bgMid.tilePositionX = this.cameras.main.scrollX * 0.3;
        if (this.bgNear) this.bgNear.tilePositionX = this.cameras.main.scrollX * 0.5;

        // --- CÂMERA CO-OP ---
        if (this.player2 && this.player.active && this.player2.active) {
            const centerX = (this.player.x + this.player2.x) / 2;
            const centerY = (this.player.y + this.player2.y) / 2;
            // A câmera tenta ficar no meio, mas prioriza o player 1 se estiverem muito longe
            const dist = Phaser.Math.Distance.Between(this.player.x, this.player.y, this.player2.x, this.player2.y);
            if (dist < 800) {
                this.cameras.main.setFollowOffset(centerX - this.player.x, centerY - this.player.y);
            }
        }
    }

    _createPlayer(x, y, tex, id, particleColor) {
        // Usa o sprite desenhado no canvas (hero_idle)
        const p = this.physics.add.sprite(x, y, 'hero_idle');
        p.setScale(1.9);          // personagem maior e mais visível
        p.setDepth(5);
        p.play('hero_idle');
        // Hitbox proporcional ao novo tamanho
        p.body.setSize(22, 54);
        p.body.setOffset(19, 12);
        p.setBounce(GAME_CONFIG.BOUNCE);
        
        // Sombra 3D — dupla camada (blur externo + núcleo)
        p.shadowOuter = this.add.ellipse(x, y, 56, 14, 0x000000, 0.18).setDepth(3.5);
        p.shadow      = this.add.ellipse(x, y, 36, 8,  0x000000, 0.45).setDepth(3.8);

        // Glow de pés (anel de luz colorido no chão)
        p.footGlow = this.add.ellipse(x, y, 42, 10, particleColor, 0.0).setDepth(3.6).setBlendMode('ADD');

        p.body.setGravityY(GAME_CONFIG.GRAVITY);
        p.body.setAllowGravity(true);
        
        p.trail = this.add.particles(0, 0, 'particle', {
            speed: 10, scale: { start: 0.4, end: 0 }, alpha: { start: 0.5, end: 0 },
            blendMode: 'ADD', frequency: 50, follow: p, tint: particleColor
        });

        return p;
    }

    _updatePlayer(p, input, id) {
        if (!p || !p.active || p.getData('frozen')) return;

        // Atualizar Sombra 3D dupla + glow de pés
        if (p.shadow) {
            const groundY = p.y + p.body.height / 2 + 2;
            p.shadow.x = p.x;
            p.shadow.y = Phaser.Math.Linear(p.shadow.y, groundY, 0.2);

            const dist = Math.abs(p.y - p.shadow.y);
            const s = Phaser.Math.Clamp(1 - dist / 280, 0.15, 1);

            p.shadow.setScale(s);
            p.shadow.setAlpha(s * 0.5);

            if (p.shadowOuter) {
                p.shadowOuter.x = p.x;
                p.shadowOuter.y = p.shadow.y;
                p.shadowOuter.setScale(s);
                p.shadowOuter.setAlpha(s * 0.18);
            }

            // Glow de pés aparece apenas quando no chão
            if (p.footGlow) {
                p.footGlow.x = p.x;
                p.footGlow.y = p.shadow.y;
                const onGnd = p.body.blocked.down || p.body.touching.down;
                const targetAlpha = onGnd ? 0.28 : 0;
                p.footGlow.alpha = Phaser.Math.Linear(p.footGlow.alpha, targetAlpha, 0.1);
            }
        }

        const onGround = p.body.blocked.down || p.body.touching.down;
        
        // --- COYOTE TIME (Pulo justo) ---
        if (onGround) {
            p.setData('coyote', 12); // 12 frames de tolerância
            if (id === 1) this.canDblJump = true; else this.canDblJump2 = true;
        } else {
            let ct = p.getData('coyote') || 0;
            if (ct > 0) p.setData('coyote', ct - 1);
        }

        const canJump = onGround || (p.getData('coyote') > 0);
        const speed = GAME_CONFIG.PLAYER_SPEED;
        const jumpVel = GAME_CONFIG.JUMP_VELOCITY;

        const inAir = !onGround;

        // Player 1 aceita WASD E setas — Player 2 só setas
        const alt = (id === 1) ? this.cursors : null;
        const goLeft  = input.left.isDown  || (alt && alt.left.isDown);
        const goRight = input.right.isDown || (alt && alt.right.isDown);
        const jumpPressed = Phaser.Input.Keyboard.JustDown(input.up) ||
                            (alt && Phaser.Input.Keyboard.JustDown(alt.up));

        // Movimentação Horizontal
        if (goLeft) {
            p.setVelocityX(-speed);
            p.setFlipX(true);                   // vira para a esquerda
            if (onGround && p.anims.currentAnim?.key !== 'hero_run_left')  p.play('hero_run_left');
            if (onGround && Math.random() > 0.6) this.emitParticles(p.x, p.y + 20, 0xcccccc);
        } else if (goRight) {
            p.setVelocityX(speed);
            p.setFlipX(false);                  // vira para a direita (padrão)
            if (onGround && p.anims.currentAnim?.key !== 'hero_run_right') p.play('hero_run_right');
            if (onGround && Math.random() > 0.6) this.emitParticles(p.x, p.y + 20, 0xcccccc);
        } else {
            p.setVelocityX(0);
            if (onGround && p.anims.currentAnim?.key !== 'hero_idle') p.play('hero_idle');
        }

        // Animação de pulo no ar
        if (inAir && p.anims.currentAnim?.key !== 'hero_jump') p.play('hero_jump');

        // --- PULO ---
        if (jumpPressed) {
            if (canJump) {
                p.setVelocityY(jumpVel);
                p.setData('coyote', 0);
                p.play('hero_jump');
                this.audio.playJump();
                this.emitParticles(p.x, p.y + 20, 0xffffff);
            } else {
                const canDbl = (id === 1) ? this.canDblJump : this.canDblJump2;
                if (canDbl) {
                    p.setVelocityY(jumpVel * GAME_CONFIG.DOUBLE_JUMP_MULTIPLIER);
                    if (id === 1) this.canDblJump = false; else this.canDblJump2 = false;
                    p.play('hero_jump');
                    this.cameras.main.shake(100, 0.005);
                    this.audio.playJump();
                }
            }
        }
    }

    _handleDash(p, keySelector, id) {
        const key = this.input.keyboard.addKey(keySelector);
        const isDashing = (id === 1) ? this.isDashing : this.isDashing2;
        const dashCooldown = (id === 1) ? this.dashCooldown : this.dashCooldown2;

        if (Phaser.Input.Keyboard.JustDown(key) && !isDashing && !dashCooldown && this.score >= GAME_CONFIG.DASH_COST) {
            if (id === 1) this.isDashing = true; else this.isDashing2 = true;
            if (id === 1) this.dashCooldown = true; else this.dashCooldown2 = true;
            
            this.score -= GAME_CONFIG.DASH_COST;
            const dashDir = p.flipX ? -1 : 1;
            p.setVelocityX(dashDir * GAME_CONFIG.DASH_SPEED);
            p.body.allowGravity = false;
            p.setAlpha(0.6);

            this.cameras.main.flash(100, 255, 255, 255, 0.2);
            this.audio.playDash();
            this.updateHUD();

            this.time.delayedCall(GAME_CONFIG.DASH_DURATION, () => {
                p.body.allowGravity = true;
                p.setAlpha(1);
                this.time.delayedCall(GAME_CONFIG.DASH_COOLDOWN, () => { 
                    if (id === 1) this.isDashing = false; else this.isDashing2 = false;
                    if (id === 1) this.dashCooldown = false; else this.dashCooldown2 = false;
                });
            });
        }
    }

    startWalkAnimation() {}
    stopWalkAnimation() {}
    startJumpAnimation() {}

    _hitEnemy(p, enemy) {
        if (!p || !enemy || !p.body || !enemy.body || this.isSolvingQuiz) return;
        
        const isFalling = p.body.velocity.y > 0;
        const hitFromAbove = p.y < enemy.y - 10;
        if (isFalling && hitFromAbove) {
            // Impact Frame
            this.scene.pause();
            setTimeout(() => this.scene.resume(), 50);

            enemy.body.enable = false;
            this.tweens.add({
                targets: enemy, y: enemy.y + 100, alpha: 0, angle: 180, duration: 400,
                onComplete: () => enemy.destroy()
            });
            
            p.setVelocityY(-400); // Impulso de pulo
            this.score += 50;
            this.updateHUD();
            this.showFloatingText(enemy.x, enemy.y, '+50 💥', '#e74c3c');
            this.emitParticles(enemy.x, enemy.y, 0xe74c3c);
            this.audio.playKill();
            this.cameras.main.shake(100, 0.005);
        } else {
            if (p.getData('invincible')) return;
            p.setData('invincible', true);
            this.lives--;
            this.updateHUD();
            
            // Impact Frame
            this.scene.pause();
            setTimeout(() => this.scene.resume(), 100);

            p.setTint(0xffffff);
            this.cameras.main.flash(100, 255, 0, 0, 0.5);
            this.cameras.main.shake(300, 0.015);
            this.audio.playDamage();
            
            this.time.delayedCall(GAME_CONFIG.INVINCIBLE_DURATION, () => {
                if (p.active) { p.clearTint(); p.setData('invincible', false); }
            });
            if (this.lives <= 0) this._die();
        }
    }

    _reachDoor() {
        if (this.isSolvingQuiz) return;
        
        if (this.keysGot < 3 || this.mathDone < this.totalMath) {
            if (!this._doorHint) {
                this._doorHint = true;
                const msg = this.keysGot < 3 ? '⚠️ PRECISA DE 3 CHAVES!' : '⚠️ RESOLVA OS QUIZZES!';
                const txt = this.add.text(this.door.x, this.door.y - 80, msg, {
                    fontFamily: 'Orbitron', fontSize: '20px', fill: '#ff0', fontWeight: '900',
                    stroke: '#000', strokeThickness: 4
                }).setOrigin(0.5);
                this.time.delayedCall(2000, () => { txt.destroy(); this._doorHint = false; });
            }
            return;
        }
        if (this.isDead) return;
        this.isDead = true;

        this.score += 500;
        
        try {
            let ul = JSON.parse(localStorage.getItem('unlockedLevels') || '[1]');
            if (this.level < 3 && !ul.includes(this.level + 1)) {
                ul.push(this.level + 1);
                localStorage.setItem('unlockedLevels', JSON.stringify(ul));
            }
            let sc = parseInt(localStorage.getItem('totalScore') || '0');
            localStorage.setItem('totalScore', (sc + this.score).toString());

            const currentUser = JSON.parse(localStorage.getItem('currentUser') || 'null');
            if (currentUser) {
                const users = JSON.parse(localStorage.getItem('gameUsers') || '[]');
                const userIndex = users.findIndex(u => u.username === currentUser.username);
                if (userIndex !== -1) {
                    users[userIndex].totalScore = (users[userIndex].totalScore || 0) + this.score;
                    localStorage.setItem('gameUsers', JSON.stringify(users));
                    localStorage.setItem('currentUser', JSON.stringify(users[userIndex]));
                }
            }
        } catch(e) {}

        this.cameras.main.flash(300, 255, 255, 150);
        this.emitParticles(this.player.x, this.player.y, 0xf1c40f);
        this.audio.playLevelComplete();

        if (this.level >= 3) {
            this.showVictoryScreen();
        } else {
            this.showLevelComplete();
        }
    }

    showLevelComplete() {
        const W = this.scale.width;
        const H = this.scale.height;
        
        const overlay = this.add.rectangle(W/2, H/2, W, H, 0x000000, 0.8).setScrollFactor(0).setDepth(25);
        
        const levelNames = ['PRAIA', 'SERRA', 'SERTÃO'];
        
        const modalBg = this.add.rectangle(W/2, H/2, 500, 320, 0x1a252f, 0.95)
            .setScrollFactor(0).setDepth(26)
            .setStrokeStyle(6, 0xf1c40f, 1);
        
        this.add.text(W/2, H/2 - 110, '🎉 PARABÉNS!', {
            fontFamily: '"Inter", sans-serif', fontSize: '48px', fontWeight: '900', fill: '#f1c40f',
            stroke: '#000', strokeThickness: 6
        }).setOrigin(0.5).setScrollFactor(0).setDepth(27);
        
        this.add.text(W/2, H/2 - 50, `Você completou a fase ${this.level}: ${levelNames[this.level-1]}!`, {
            fontFamily: '"Inter", sans-serif', fontSize: '20px', fill: '#fff'
        }).setOrigin(0.5).setScrollFactor(0).setDepth(27);
        
        this.add.text(W/2, H/2, `⭐ Pontos desta fase: +${this.score}`, {
            fontFamily: '"Inter", sans-serif', fontSize: '28px', fill: '#f1c40f'
        }).setOrigin(0.5).setScrollFactor(0).setDepth(27);
        
        const continueBtn = this.add.text(W/2, H/2 + 70, 'PRÓXIMA FASE →', {
            fontFamily: '"Inter", sans-serif', fontSize: '24px', fontWeight: '900', fill: '#fff',
            backgroundColor: '#27ae60', padding: { x: 20, y: 12 }
        }).setOrigin(0.5).setInteractive({ useHandCursor: true }).setScrollFactor(0).setDepth(27);

        continueBtn.on('pointerdown', () => {
            this.cameras.main.fade(400, 0, 0, 0);
            this.time.delayedCall(400, () => {
                this.scene.start('GameScene', { level: this.level + 1 });
            });
        });

        const menuBtn = this.add.text(W/2, H/2 + 130, '🏠 Menu Principal', {
            fontFamily: '"Inter", sans-serif', fontSize: '18px', fill: '#fff',
            backgroundColor: '#2c3e50', padding: { x: 15, y: 8 }
        }).setOrigin(0.5).setInteractive({ useHandCursor: true }).setScrollFactor(0).setDepth(27);

        menuBtn.on('pointerdown', () => {
            this.cameras.main.fade(300, 0, 0, 0);
            this.time.delayedCall(300, () => this.scene.start('MenuScene'));
        });
    }

    showVictoryScreen() {
        const W = this.scale.width;
        const H = this.scale.height;

        const overlay = this.add.rectangle(W/2, H/2, W, H, 0x000000, 0.85).setScrollFactor(0).setDepth(25);

        const modalBg = this.add.rectangle(W/2, H/2, 550, 400, 0x1a252f, 0.95)
            .setScrollFactor(0).setDepth(26)
            .setStrokeStyle(8, 0xf1c40f, 1);

        const trophy = this.add.text(W/2, H/2 - 150, '🏆', { fontSize: '80px' })
            .setOrigin(0.5).setScrollFactor(0).setDepth(27);

        this.add.text(W/2, H/2 - 70, '🎉 VOCÊ CONSEGUIU!', {
            fontFamily: '"Inter", sans-serif', fontSize: '42px', fontWeight: '900', fill: '#f1c40f',
            stroke: '#000', strokeThickness: 6
        }).setOrigin(0.5).setScrollFactor(0).setDepth(27);

        this.add.text(W/2, H/2 - 20, 'Você completou todas as fases do jogo!', {
            fontFamily: '"Inter", sans-serif', fontSize: '20px', fill: '#fff'
        }).setOrigin(0.5).setScrollFactor(0).setDepth(27);

        let totalScore = 0;
        try { totalScore = parseInt(localStorage.getItem('totalScore') || '0'); } catch(e) {}

        this.add.text(W/2, H/2 + 30, `⭐ Pontuação Total: ${totalScore}`, {
            fontFamily: '"Inter", sans-serif', fontSize: '32px', fontWeight: '900', fill: '#f1c40f'
        }).setOrigin(0.5).setScrollFactor(0).setDepth(27);

        this.add.text(W/2, H/2 + 80, '🚢 Nova atualização em breve!', {
            fontFamily: '"Inter", sans-serif', fontSize: '16px', fill: '#27ae60', fontStyle: 'italic'
        }).setOrigin(0.5).setScrollFactor(0).setDepth(27);

        // CONFETTI - Efeito de partículas na vitória!
        this.createVictoryConfetti();

        const replayBtn = this.add.text(W/2, H/2 + 140, '🔄 JOGAR NOVAMENTE', {
            fontFamily: '"Inter", sans-serif', fontSize: '22px', fontWeight: '900', fill: '#fff',
            backgroundColor: '#e74c3c', padding: { x: 20, y: 12 }
        }).setOrigin(0.5).setInteractive({ useHandCursor: true }).setScrollFactor(0).setDepth(27);

        replayBtn.on('pointerdown', () => {
            try {
                localStorage.setItem('unlockedLevels', '[1]');
            } catch(e) {}
            this.cameras.main.fade(400, 0, 0, 0);
            this.time.delayedCall(400, () => {
                this.scene.start('GameScene', { level: 1 });
            });
        });

        const menuBtn = this.add.text(W/2, H/2 + 200, '🏠 Menu Principal', {
            fontFamily: '"Inter", sans-serif', fontSize: '18px', fill: '#fff',
            backgroundColor: '#2c3e50', padding: { x: 15, y: 8 }
        }).setOrigin(0.5).setInteractive({ useHandCursor: true }).setScrollFactor(0).setDepth(27);

        menuBtn.on('pointerdown', () => {
            this.cameras.main.fade(300, 0, 0, 0);
            this.time.delayedCall(300, () => this.scene.start('MenuScene'));
        });

        this.tweens.add({
            targets: trophy,
            angle: { from: -10, to: 10 },
            duration: 500,
            yoyo: true,
            repeat: -1,
            ease: 'Sine.easeInOut'
        });
    }

    createVictoryConfetti() {
        const W = this.scale.width;
        const H = this.scale.height;
        
        const confettiColors = [0xf1c40f, 0xe74c3c, 0x3498db, 0x27ae60, 0x9b59b6, 0xe67e22];
        
        for (let i = 0; i < 50; i++) {
            const x = Phaser.Math.Between(0, W);
            const confetti = this.add.rectangle(x, -20, 8, 8, Phaser.Utils.Array.GetRandom(confettiColors))
                .setScrollFactor(0)
                .setDepth(30);
            
            this.tweens.add({
                targets: confetti,
                y: H + 50,
                x: x + Phaser.Math.Between(-100, 100),
                rotation: Phaser.Math.FloatBetween(0, Math.PI * 4),
                duration: Phaser.Math.Between(2000, 4000),
                delay: Phaser.Math.Between(0, 1500),
                ease: 'Linear',
                repeat: -1
            });
        }
    }

    createCheckpoints(islandLayout, H, color) {
        // Criar 3 checkpoints ao longo da fase
        const checkpointPositions = [
            { x: islandLayout[3].x, y: islandLayout[3].y - 50 },  // Após 4ª plataforma
            { x: islandLayout[7].x, y: islandLayout[7].y - 50 },  // Após 8ª plataforma
            { x: islandLayout[10].x, y: islandLayout[10].y - 50 } // Após 11ª plataforma
        ];

        checkpointPositions.forEach((pos, i) => {
            const checkpoint = this.physics.add.staticSprite(pos.x, pos.y, 'math_tex');
            checkpoint.setTint(0x00f2ff);
            checkpoint.setAlpha(0.6);
            checkpoint.setScale(0.8);
            checkpoint.setData('isCheckpoint', true);
            checkpoint.setData('index', i);
            
            this.tweens.add({
                targets: checkpoint,
                angle: 180,
                duration: 2000,
                repeat: -1,
                ease: 'Linear'
            });

            this.physics.add.overlap(this.player, checkpoint, (_, cp) => {
                if (!cp.getData('activated')) {
                    cp.setData('activated', true);
                    cp.setTint(0x27ae60);
                    cp.setAlpha(1);
                    this.lastCheckpoint = { x: cp.x, y: cp.y - 30 };
                    this.showFloatingText(cp.x, cp.y, '✅ Checkpoint!', '#27ae60');
                    this.audio.playCheckpoint();
                    
                    this.tweens.add({
                        targets: cp,
                        scaleX: 1.5,
                        scaleY: 1.5,
                        duration: 300,
                        yoyo: true
                    });
                }
            });
        });
    }

    _die() {
        this.isDead = true;
        
        // Animação de morte melhorada
        this.cameras.main.shake(300, 0.02);
        this.player.setTint(0xff0000);
        this.player.setAlpha(0.5);
        
        this.tweens.add({
            targets: this.player,
            angle: 360,
            alpha: 0,
            scale: 0,
            duration: 800,
            ease: 'Back.easeIn'
        });
        
        this.time.delayedCall(800, () => {
            this.cameras.main.fade(500, 0, 0, 0);
            this.time.delayedCall(500, () => this.scene.start('LevelSelectScene'));
        });
    }

    _triggerMath(p, m) {
        if (this.isSolvingQuiz) return;
        this.isSolvingQuiz = true;

        // Efeito de Pulo da Caixa (Mario Style)
        this.tweens.add({
            targets: m,
            y: m.y - 20,
            duration: 100,
            yoyo: true,
            onComplete: () => {
                m.setTint(0x7f8c8d); // Fica "usada"
                m.disableBody(true, false); // Desativa colisão mas mantém visível (ou destrói se preferir)
                
                p.setData('frozen', true);
                p.setVelocity(0, 0);
                this.scene.pause();
                this.scene.launch('QuizScene', {
                    level: this.level,
                    onCorrect: () => {
                        this.mathDone++;
                        this.score += GAME_CONFIG.QUIZ_SCORE;
                        this.updateHUD();
                        this.showFloatingText(m.x, m.y, '+📐 +200', '#27ae60');
                        this.emitParticles(m.x, m.y, 0x27ae60);
                        this.audio.playCorrect();
                        this.isSolvingQuiz = false;
                        p.setData('frozen', false);
                        m.destroy(); // Destrói após o quiz com sucesso
                        this.scene.resume('GameScene');
                    },
                    onWrong: () => {
                        this.isSolvingQuiz = false;
                        p.setData('frozen', false);
                        m.enableBody(false, 0, 0, true, true); // Reativa se errar? Ou deixa destruído.
                        m.clearTint();
                        this.scene.resume('GameScene');
                    }
                });
            }
        });
    }

    showPauseMenu() {
        if (this.pauseMenuActive) return;
        this.pauseMenuActive = true;
        this.scene.pause();
        this.scene.launch('PauseScene');
    }

    updateHUD() {
        const hearts = '❤️'.repeat(Math.max(0, this.lives));
        if (this.lifeText)  this.lifeText.setText(hearts);
        if (this.scoreText) this.scoreText.setText(String(this.score).padStart(6, '0'));
        if (this.keyText)   this.keyText.setText(`🔑 ${this.keysGot} / ${this.totalKeys}`);
        if (this.quizText)  this.quizText.setText(`📐 ${this.mathDone} / ${this.totalMath}`);
    }
}
