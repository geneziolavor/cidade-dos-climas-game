import Phaser from 'phaser';
import { safeStorage } from '../utils/storage.js';

export class PreloadScene extends Phaser.Scene {
    constructor() {
        super('PreloadScene');
    }

    preload() {
        console.log('PreloadScene: Início do preload');
        const { width, height } = this.scale;

        const bg = this.add.graphics();
        bg.fillGradientStyle(0x0f172a, 0x0f172a, 0x1e293b, 0x334155, 1);
        bg.fillRect(0, 0, width, height);

        this.add.text(width / 2, height / 2 - 100, 'CARREGANDO...', {
            fontFamily: '"Inter", sans-serif', fontSize: '28px', fill: '#fff', fontWeight: '700'
        }).setOrigin(0.5);

        const barBg = this.add.graphics();
        barBg.fillStyle(0xffffff, 0.1);
        barBg.fillRoundedRect(width / 2 - 160, height / 2 - 25, 320, 50, 10);

        this.barGraphics = this.add.graphics();
        
        this.load.on('progress', v => {
            if (this.barGraphics) {
                this.barGraphics.clear();
                this.barGraphics.fillStyle(0x3498db, 1);
                this.barGraphics.fillRoundedRect(width / 2 - 155, height / 2 - 20, 310 * v, 40, 8);
                this.barGraphics.fillStyle(0xffffff, 0.3);
                this.barGraphics.fillRect(width / 2 - 155, height / 2 - 20, 310 * v, 10);
            }
        });

        this.load.on('loaderror', (file) => {
            console.error('❌ Erro ao carregar asset:', file.src || file.key);
        });

        // NOVOS ASSETS MODERNOS
        this.load.image('praia_new',   'assets/praia_bg_new.png');
        this.load.image('praia_far',   'assets/praia_far.png');
        this.load.image('serra_new',   'assets/serra_bg_new.png');
        this.load.image('serra_far',   'assets/serra_far.png');
        this.load.image('sertao_new',  'assets/sertao_bg_new.png');
        this.load.image('sertao_far',  'assets/sertao_far.png');
        this.load.image('sertao_mid',  'assets/sertao_mid.png');
        this.load.image('plat_futuristic', 'assets/platform_futuristic.png');
        
        // SPRITES ANIMADOS PROFISSIONAIS E TRANSPARENTES
        this.load.spritesheet('player_new', 'assets/player_sheet.png', { frameWidth: 64, frameHeight: 64 });
        this.load.spritesheet('dude', 'assets/dude.png', { frameWidth: 32, frameHeight: 48 });

        this.load.image('praia_bg',  'assets/praia_bg.png');
        this.load.image('serra_bg',  'assets/serra_bg.png');
        this.load.image('sertao_bg', 'assets/sertao_bg.png');

        this.load.image('thumb_praia',  'assets/level_thumb_praia.png');
        this.load.image('thumb_serra',  'assets/level_thumb_serra.png');
        this.load.image('thumb_sertao', 'assets/level_thumb_sertao.png');

        // SONS DO JOGO
        this.load.audio('pickup', this.makeWavDataUri([
            { freq: 880, amp: 1.0, type: 'triangle' }
        ], 0.18));
        this.load.audio('jump', this.makeWavDataUri([
            { freq: 880, amp: 0.8, type: 'square' }
        ], 0.14));
        this.load.audio('damage', this.makeWavDataUri([
            { freq: 180, amp: 1.0, type: 'square' }
        ], 0.18));
        this.load.audio('correct', this.makeWavDataUri([
            { freq: 880, amp: 0.7, type: 'triangle' },
            { freq: 1320, amp: 0.4, type: 'triangle' }
        ], 0.28));
        this.load.audio('wrong', this.makeWavDataUri([
            { freq: 220, amp: 0.8, type: 'sine' },
            { freq: 110, amp: 0.4, type: 'sine' }
        ], 0.24));
        this.load.audio('kill', this.makeWavDataUri([
            { freq: 220, amp: 0.8, type: 'sawtooth' },
            { freq: 330, amp: 0.5, type: 'sine' }
        ], 0.26));
        this.load.audio('level_complete', this.makeWavDataUri([
            { freq: 660, amp: 0.8, type: 'sine' },
            { freq: 880, amp: 0.5, type: 'sine' }
        ], 0.38));
        this.load.audio('dash', this.makeWavDataUri([
            { freq: 440, amp: 0.6, type: 'sine' },
            { freq: 880, amp: 0.3, type: 'sine' }
        ], 0.15));

    }

    create() {
        console.log('PreloadScene: create() iniciado');
        this.createPlatformTexture();
        this.createKeyTexture();
        this.createMathTexture();
        this.createEnemyTextures();
        this.createDoorTexture();
        this.createParticleTexture();
        this.createEnvironmentTextures();
        this.createHeroSprites();
        this.createHeroAnimations();

        this.time.delayedCall(300, () => {
            const currentUser = safeStorage.getJSON('currentUser', null);
            if (!currentUser) {
                console.log('PreloadScene: Iniciando LoginScene...');
                this.scene.start('LoginScene');
            } else {
                const dontShowTutorial = safeStorage.getJSON('dontShowTutorial', false);
                const nextScene = dontShowTutorial ? 'LevelSelectScene' : 'TutorialScene';
                this.scene.start(nextScene);
            }
        });
    }

    createHeroSprites() {
        // MENINO — herói azul com capacete
        const poses = ['idle', 'run1', 'run2', 'jump'];
        poses.forEach(pose => {
            const g = this.make.graphics({ x: 0, y: 0, add: false });
            this._drawHero(g, pose);
            g.generateTexture(`hero_${pose}`, 60, 72);
            g.destroy();
        });

        // MENINA — heroína com cabelo, roupa roxa/rosa
        poses.forEach(pose => {
            const g = this.make.graphics({ x: 0, y: 0, add: false });
            this._drawGirl(g, pose);
            g.generateTexture(`girl_${pose}`, 60, 72);
            g.destroy();
        });

        // ROBÔ — personagem metálico com olhos brilhantes
        poses.forEach(pose => {
            const g = this.make.graphics({ x: 0, y: 0, add: false });
            this._drawRobot(g, pose);
            g.generateTexture(`robot_${pose}`, 60, 72);
            g.destroy();
        });

        // Preview estáticos para CharacterSelect
        this.textures.get('char_menino') || this._copyTexture('hero_idle',  'char_menino');
        this.textures.get('char_menina') || this._copyTexture('girl_idle',  'char_menina');
        this.textures.get('char_robo')   || this._copyTexture('robot_idle', 'char_robo');
    }

    _copyTexture(src, dst) {
        // Clona a textura para uso no CharacterSelect
        const g = this.make.graphics({ x: 0, y: 0, add: false });
        g.generateTexture(dst, 1, 1); // placeholder — sobrescrito abaixo
        g.destroy();
        // Usa diretamente a textura de origem como alias
        this.textures.addBase64 && undefined; // sem-op; vamos só usar src direto
    }

    _drawHero(g, pose) {
        // ---- posições dos membros por pose (canvas 60x72) ----
        const poses = {
            idle: { lfy: 54, rfy: 54, lfx: 13, rfx: 35, lay: 28, ray: 26, lax: 5,  rax: 49 },
            run1: { lfy: 50, rfy: 58, lfx:  8, rfx: 38, lay: 30, ray: 21, lax: 3,  rax: 52 },
            run2: { lfy: 58, rfy: 50, lfx: 18, rfx: 28, lay: 21, ray: 30, lax: 9,  rax: 46 },
            jump: { lfy: 46, rfy: 46, lfx: 10, rfx: 36, lay: 20, ray: 20, lax: 3,  rax: 52 },
        };
        const p = poses[pose] || poses.idle;

        // --- BOTA ESQUERDA (atrás) ---
        g.fillStyle(0x1a252f, 1);
        g.fillRoundedRect(p.lfx - 2, p.lfy, 16, 16, 4);
        g.fillStyle(0x2c3e50, 1);
        g.fillRoundedRect(p.lfx - 1, p.lfy, 15, 7, 3);
        g.fillStyle(0x00c8d4, 0.5);
        g.fillRect(p.lfx + 1, p.lfy + 1, 10, 2);

        // --- CANELA ESQUERDA ---
        g.fillStyle(0x1e3799, 1);
        g.fillRoundedRect(p.lfx + 2, p.lfy - 12, 8, 14, 3);

        // --- BOTA DIREITA (frente) ---
        g.fillStyle(0x1a252f, 1);
        g.fillRoundedRect(p.rfx - 2, p.rfy, 16, 16, 4);
        g.fillStyle(0x2c3e50, 1);
        g.fillRoundedRect(p.rfx - 1, p.rfy, 15, 7, 3);
        g.fillStyle(0x00c8d4, 0.6);
        g.fillRect(p.rfx + 1, p.rfy + 1, 10, 2);

        // --- CANELA DIREITA ---
        g.fillStyle(0x1e3799, 1);
        g.fillRoundedRect(p.rfx + 2, p.rfy - 12, 8, 14, 3);

        // --- CINTURA / SHORTS ---
        g.fillStyle(0x0a3d8f, 1);
        g.fillRoundedRect(16, 40, 28, 16, 4);
        // detalhe do cinto
        g.fillStyle(0x7f8c8d, 1);
        g.fillRect(16, 40, 28, 5);
        g.fillStyle(0xf1c40f, 1);
        g.fillRect(27, 40, 6, 5);

        // --- BRAÇO ESQUERDO (atrás) ---
        g.fillStyle(0x1e3799, 1);
        g.fillRoundedRect(p.lax, p.lay, 10, 18, 4);
        // mão
        g.fillStyle(0xfde3a7, 1);
        g.fillCircle(p.lax + 5, p.lay + 20, 6);

        // --- TORSO / ARMADURA ---
        g.fillStyle(0x1e3799, 1);
        g.fillRoundedRect(13, 20, 34, 24, 6);
        // placa peitoral
        g.fillStyle(0x2980b9, 1);
        g.fillRoundedRect(17, 22, 26, 16, 4);
        // detalhe neon central
        g.fillStyle(0x00f2ff, 0.9);
        g.fillRoundedRect(26, 24, 8, 12, 3);
        g.fillStyle(0xffffff, 0.6);
        g.fillRect(27, 25, 4, 3);
        // ombros
        g.fillStyle(0x154360, 1);
        g.fillRoundedRect(10, 20, 10, 10, 5);
        g.fillRoundedRect(40, 20, 10, 10, 5);

        // --- BRAÇO DIREITO (frente) ---
        g.fillStyle(0x1e3799, 1);
        g.fillRoundedRect(p.rax - 10, p.ray, 10, 18, 4);
        // mão
        g.fillStyle(0xfde3a7, 1);
        g.fillCircle(p.rax - 5, p.ray + 20, 6);

        // --- PESCOÇO ---
        g.fillStyle(0xfde3a7, 1);
        g.fillRect(26, 14, 8, 8);

        // --- CABEÇA ---
        g.fillStyle(0xfde3a7, 1);
        g.fillCircle(30, 11, 13);
        // bochecha
        g.fillStyle(0xf0b27a, 0.5);
        g.fillCircle(38, 14, 5);

        // --- CAPACETE ---
        g.fillStyle(0x1a252f, 1);
        g.fillRoundedRect(18, 0, 26, 14, { tl: 10, tr: 10, bl: 0, br: 0 });
        // viseira neon
        g.fillStyle(0x00f2ff, 0.85);
        g.fillRoundedRect(21, 5, 22, 7, 3);
        g.fillStyle(0xffffff, 0.5);
        g.fillRect(22, 6, 7, 2);
        // detalhe lateral do capacete
        g.fillStyle(0x0a3d8f, 1);
        g.fillRect(18, 0, 4, 10);
        g.fillRect(40, 0, 4, 10);

        // --- OLHOS (abaixo da viseira — piscam através) ---
        g.fillStyle(0x1a1a2e, 1);
        g.fillCircle(26, 13, 3);
        g.fillCircle(34, 13, 3);
        g.fillStyle(0xffffff, 1);
        g.fillCircle(27, 12, 1.2);
        g.fillCircle(35, 12, 1.2);

        // POSE ESPECIAL: joelhos dobrados no pulo
        if (pose === 'jump') {
            g.fillStyle(0x1e3799, 1);
            g.fillRoundedRect(12, 44, 12, 10, 3);
            g.fillRoundedRect(36, 44, 12, 10, 3);
        }
    }

    // =============================================
    // PERSONAGEM 2: MENINA
    // =============================================
    _drawGirl(g, pose) {
        const poses = {
            idle: { lfy: 54, rfy: 54, lfx: 13, rfx: 35, lay: 28, ray: 26, lax: 5,  rax: 49 },
            run1: { lfy: 50, rfy: 58, lfx:  8, rfx: 38, lay: 30, ray: 20, lax: 3,  rax: 52 },
            run2: { lfy: 58, rfy: 50, lfx: 18, rfx: 28, lay: 20, ray: 30, lax: 9,  rax: 46 },
            jump: { lfy: 46, rfy: 46, lfx: 10, rfx: 36, lay: 20, ray: 20, lax: 3,  rax: 52 },
        };
        const p = poses[pose] || poses.idle;

        // Botas rosa/roxo
        g.fillStyle(0x6a0dad, 1);
        g.fillRoundedRect(p.lfx - 2, p.lfy, 15, 15, 4);
        g.fillStyle(0x9b59b6, 1);
        g.fillRoundedRect(p.lfx - 1, p.lfy, 14, 6, 3);
        g.fillStyle(0xffffff, 0.4);
        g.fillRect(p.lfx + 1, p.lfy + 1, 9, 2);

        g.fillStyle(0x6a0dad, 1);
        g.fillRoundedRect(p.rfx - 2, p.rfy, 15, 15, 4);
        g.fillStyle(0x9b59b6, 1);
        g.fillRoundedRect(p.rfx - 1, p.rfy, 14, 6, 3);
        g.fillStyle(0xffffff, 0.4);
        g.fillRect(p.rfx + 1, p.rfy + 1, 9, 2);

        // Pernas
        g.fillStyle(0x7d3c98, 1);
        g.fillRoundedRect(p.lfx + 2, p.lfy - 12, 8, 14, 3);
        g.fillRoundedRect(p.rfx + 2, p.rfy - 12, 8, 14, 3);

        // Saia / shorts
        g.fillStyle(0x8e44ad, 1);
        g.fillRoundedRect(14, 40, 30, 14, 5);
        g.fillStyle(0xf39c12, 1);
        g.fillRect(14, 40, 30, 4);

        // Braço esquerdo
        g.fillStyle(0x9b59b6, 1);
        g.fillRoundedRect(p.lax, p.lay, 9, 16, 4);
        g.fillStyle(0xfde3a7, 1);
        g.fillCircle(p.lax + 4, p.lay + 18, 5);

        // Corpo / armadura rosa
        g.fillStyle(0x9b59b6, 1);
        g.fillRoundedRect(14, 20, 30, 23, 6);
        g.fillStyle(0xe8a0d8, 1);
        g.fillRoundedRect(18, 22, 22, 14, 4);
        // detalhe coração
        g.fillStyle(0xff69b4, 0.9);
        g.fillCircle(25, 28, 4);
        g.fillCircle(31, 28, 4);
        g.fillTriangle(21, 30, 35, 30, 28, 37);
        // Ombros
        g.fillStyle(0x6a0dad, 1);
        g.fillRoundedRect(10, 20, 9, 9, 5);
        g.fillRoundedRect(39, 20, 9, 9, 5);

        // Braço direito
        g.fillStyle(0x9b59b6, 1);
        g.fillRoundedRect(p.rax - 9, p.ray, 9, 16, 4);
        g.fillStyle(0xfde3a7, 1);
        g.fillCircle(p.rax - 5, p.ray + 18, 5);

        // Pescoço
        g.fillStyle(0xfde3a7, 1);
        g.fillRect(26, 14, 8, 7);

        // Rosto
        g.fillStyle(0xfde3a7, 1);
        g.fillCircle(30, 11, 13);
        // bochechas
        g.fillStyle(0xf1948a, 0.6);
        g.fillCircle(21, 14, 5);
        g.fillCircle(39, 14, 5);

        // Cabelo (longo, marrom)
        g.fillStyle(0x8b4513, 1);
        g.fillRoundedRect(17, 0, 26, 12, { tl: 8, tr: 8, bl: 0, br: 0 });
        // Rabo de cavalo (direita)
        g.fillStyle(0x8b4513, 1);
        g.fillRoundedRect(42, 2, 8, 18, 5);
        g.fillRoundedRect(42, 18, 6, 10, 3);
        // Franja
        g.fillStyle(0xa0522d, 1);
        g.fillRoundedRect(18, 8, 24, 6, { tl: 0, tr: 0, bl: 4, br: 4 });
        // Laço rosa
        g.fillStyle(0xff1493, 1);
        g.fillCircle(44, 3, 5);
        g.fillTriangle(39, 1, 44, 6, 40, 8);
        g.fillTriangle(49, 1, 44, 6, 48, 8);

        // Olhos com cílios
        g.fillStyle(0xffffff, 1);
        g.fillEllipse(24, 13, 10, 11);
        g.fillEllipse(36, 13, 10, 11);
        g.fillStyle(0x27ae60, 1);
        g.fillCircle(24, 14, 4);
        g.fillCircle(36, 14, 4);
        g.fillStyle(0x000000, 1);
        g.fillCircle(25, 14, 2.5);
        g.fillCircle(37, 14, 2.5);
        g.fillStyle(0xffffff, 1);
        g.fillCircle(26, 13, 1.2);
        g.fillCircle(38, 13, 1.2);
        // Cílios
        g.lineStyle(1.5, 0x000000, 1);
        g.lineBetween(20, 8,  21, 10);
        g.lineBetween(23, 7,  23, 9);
        g.lineBetween(26, 7,  25, 9);
        g.lineBetween(32, 7,  33, 9);
        g.lineBetween(35, 7,  35, 9);
        g.lineBetween(38, 7,  37, 9);

        // Boquinha
        g.lineStyle(1.8, 0xc0392b, 1);
        g.beginPath();
        g.arc(30, 20, 5, Phaser.Math.DegToRad(20), Phaser.Math.DegToRad(160), false);
        g.strokePath();

        if (pose === 'jump') {
            g.fillStyle(0x9b59b6, 1);
            g.fillRoundedRect(12, 44, 12, 10, 3);
            g.fillRoundedRect(36, 44, 12, 10, 3);
        }
    }

    // =============================================
    // PERSONAGEM 3: ROBÔ
    // =============================================
    _drawRobot(g, pose) {
        const poses = {
            idle: { lfy: 54, rfy: 54, lfx: 13, rfx: 35, lay: 26, ray: 24, lax: 5,  rax: 49 },
            run1: { lfy: 50, rfy: 58, lfx:  8, rfx: 38, lay: 28, ray: 18, lax: 3,  rax: 52 },
            run2: { lfy: 58, rfy: 50, lfx: 18, rfx: 28, lay: 18, ray: 28, lax: 9,  rax: 46 },
            jump: { lfy: 46, rfy: 46, lfx: 10, rfx: 36, lay: 18, ray: 18, lax: 3,  rax: 52 },
        };
        const p = poses[pose] || poses.idle;

        // Pés metálicos (quadrados, robóticos)
        g.fillStyle(0x2c3e50, 1);
        g.fillRect(p.lfx - 3, p.lfy, 18, 16);
        g.fillStyle(0x7f8c8d, 1);
        g.fillRect(p.lfx - 3, p.lfy, 18, 5);
        g.lineStyle(1, 0x00f2ff, 0.8);
        g.strokeRect(p.lfx - 3, p.lfy, 18, 16);

        g.fillStyle(0x2c3e50, 1);
        g.fillRect(p.rfx - 3, p.rfy, 18, 16);
        g.fillStyle(0x7f8c8d, 1);
        g.fillRect(p.rfx - 3, p.rfy, 18, 5);
        g.lineStyle(1, 0x00f2ff, 0.8);
        g.strokeRect(p.rfx - 3, p.rfy, 18, 16);

        // Pernas
        g.fillStyle(0x566573, 1);
        g.fillRect(p.lfx + 2, p.lfy - 13, 10, 15);
        g.fillRect(p.rfx + 2, p.rfy - 13, 10, 15);
        // parafusos
        g.fillStyle(0x00f2ff, 0.7);
        g.fillCircle(p.lfx + 7, p.lfy - 6, 2.5);
        g.fillCircle(p.rfx + 7, p.rfy - 6, 2.5);

        // Cintura
        g.fillStyle(0x2c3e50, 1);
        g.fillRect(13, 40, 32, 14);
        g.lineStyle(1, 0x00f2ff, 0.6);
        g.strokeRect(13, 40, 32, 14);
        g.fillStyle(0x00f2ff, 0.8);
        g.fillRect(17, 44, 24, 3);

        // Braço esquerdo
        g.fillStyle(0x566573, 1);
        g.fillRoundedRect(p.lax, p.lay, 10, 18, 2);
        g.lineStyle(1, 0x00f2ff, 0.5);
        g.strokeRoundedRect(p.lax, p.lay, 10, 18, 2);
        // Garra
        g.fillStyle(0x7f8c8d, 1);
        g.fillCircle(p.lax + 5, p.lay + 20, 7);
        g.fillStyle(0x00f2ff, 0.6);
        g.fillCircle(p.lax + 5, p.lay + 20, 4);

        // Torso blindado
        g.fillStyle(0x34495e, 1);
        g.fillRoundedRect(12, 19, 34, 24, 4);
        g.lineStyle(2, 0x00f2ff, 0.7);
        g.strokeRoundedRect(12, 19, 34, 24, 4);
        // Painel de energia no peito
        g.fillStyle(0x1a252f, 1);
        g.fillRoundedRect(19, 23, 20, 13, 3);
        g.fillStyle(0x00ff88, 0.9);
        g.fillRoundedRect(21, 25, 16, 4, 2);
        g.fillStyle(0x00f2ff, 0.7);
        g.fillRoundedRect(21, 31, 10, 3, 2);
        // Ombros blindados
        g.fillStyle(0x2c3e50, 1);
        g.fillRoundedRect(8, 19, 12, 11, 4);
        g.fillRoundedRect(38, 19, 12, 11, 4);
        g.lineStyle(1, 0x00f2ff, 0.5);
        g.strokeRoundedRect(8, 19, 12, 11, 4);
        g.strokeRoundedRect(38, 19, 12, 11, 4);

        // Braço direito
        g.fillStyle(0x566573, 1);
        g.fillRoundedRect(p.rax - 10, p.ray, 10, 18, 2);
        g.lineStyle(1, 0x00f2ff, 0.5);
        g.strokeRoundedRect(p.rax - 10, p.ray, 10, 18, 2);
        g.fillStyle(0x7f8c8d, 1);
        g.fillCircle(p.rax - 5, p.ray + 20, 7);
        g.fillStyle(0x00f2ff, 0.6);
        g.fillCircle(p.rax - 5, p.ray + 20, 4);

        // Cabeça quadrada (robótica)
        g.fillStyle(0x2c3e50, 1);
        g.fillRoundedRect(15, 0, 28, 20, 4);
        g.lineStyle(2, 0x00f2ff, 0.8);
        g.strokeRoundedRect(15, 0, 28, 20, 4);
        // Antena
        g.fillStyle(0x7f8c8d, 1);
        g.fillRect(28, -8, 3, 9);
        g.fillStyle(0xff4444, 1);
        g.fillCircle(29, -9, 4);
        // Visor
        g.fillStyle(0x0a0a1a, 1);
        g.fillRoundedRect(18, 5, 22, 10, 3);
        // Olhos LED brilhantes
        g.fillStyle(0x00f2ff, 1);
        g.fillCircle(24, 10, 4);
        g.fillCircle(34, 10, 4);
        g.fillStyle(0xffffff, 0.9);
        g.fillCircle(24, 10, 2);
        g.fillCircle(34, 10, 2);
        // Glow dos olhos
        g.fillStyle(0x00f2ff, 0.3);
        g.fillCircle(24, 10, 6);
        g.fillCircle(34, 10, 6);
        // Boca LED
        g.lineStyle(2, 0x00ff88, 0.8);
        g.lineBetween(22, 16, 36, 16);
        g.fillStyle(0x00ff88, 0.6);
        g.fillRect(22, 15, 14, 3);

        // Placa do número
        g.fillStyle(0xffffff, 0.15);
        g.fillRect(19, 6, 8, 6);

        if (pose === 'jump') {
            g.fillStyle(0x566573, 1);
            g.fillRect(11, 44, 13, 10);
            g.fillRect(35, 44, 13, 10);
        }
    }

    createHeroAnimations() {
        const chars = [
            { prefix: 'hero',  keys: ['hero_idle',  'hero_run1',  'hero_run2',  'hero_jump']  },
            { prefix: 'girl',  keys: ['girl_idle',  'girl_run1',  'girl_run2',  'girl_jump']  },
            { prefix: 'robot', keys: ['robot_idle', 'robot_run1', 'robot_run2', 'robot_jump'] },
        ];

        chars.forEach(({ prefix, keys }) => {
            const [idle, run1, run2, jump] = keys;
            this.anims.create({ key: `${prefix}_idle`,      frames: [{ key: idle }],                       frameRate: 1 });
            this.anims.create({ key: `${prefix}_run_right`, frames: [{ key: run1 }, { key: run2 }],        frameRate: 10, repeat: -1 });
            this.anims.create({ key: `${prefix}_run_left`,  frames: [{ key: run1 }, { key: run2 }],        frameRate: 10, repeat: -1 });
            this.anims.create({ key: `${prefix}_jump`,      frames: [{ key: jump }],                       frameRate: 1 });
        });
    }

    makeWavDataUri(tones, duration = 0.25, waveType = 'sine') {
        const sampleRate = 44100;
        const frameCount = Math.floor(sampleRate * duration);
        const blockAlign = 2;
        const byteRate = sampleRate * blockAlign;
        const buffer = new ArrayBuffer(44 + frameCount * 2);
        const view = new DataView(buffer);

        function writeString(offset, str) {
            for (let i = 0; i < str.length; i++) {
                view.setUint8(offset + i, str.charCodeAt(i));
            }
        }

        writeString(0, 'RIFF');
        view.setUint32(4, 36 + frameCount * 2, true);
        writeString(8, 'WAVE');
        writeString(12, 'fmt ');
        view.setUint32(16, 16, true);
        view.setUint16(20, 1, true);
        view.setUint16(22, 1, true);
        view.setUint32(24, sampleRate, true);
        view.setUint32(28, byteRate, true);
        view.setUint16(32, blockAlign, true);
        view.setUint16(34, 16, true);
        writeString(36, 'data');
        view.setUint32(40, frameCount * 2, true);

        const waveFns = {
            sine: x => Math.sin(x),
            square: x => Math.sign(Math.sin(x)),
            triangle: x => 2 * Math.abs(2 * ((x / (2 * Math.PI)) - Math.floor((x / (2 * Math.PI)) + 0.5))) - 1,
            sawtooth: x => 2 * ((x / (2 * Math.PI)) - Math.floor((x / (2 * Math.PI)) + 0.5))
        };

        const getSample = (phase, type) => {
            const fn = waveFns[type] || waveFns.sine;
            return fn(phase);
        };

        let binary = '';
        for (let i = 0; i < frameCount; i++) {
            const t = i / sampleRate;
            let sampleValue = 0;
            tones.forEach(tone => {
                const phase = 2 * Math.PI * tone.freq * t;
                const env = tone.env ? tone.env(t) : Math.max(0, 1 - t / duration);
                const type = tone.type || waveType;
                sampleValue += getSample(phase, type) * (tone.amp || 1) * env;
            });
            sampleValue = Math.max(-1, Math.min(1, sampleValue)) * 0x7fff;
            view.setInt16(44 + i * 2, sampleValue, true);
        }

        const bytes = new Uint8Array(buffer);
        const chunkSize = 0x8000;
        for (let i = 0; i < bytes.length; i += chunkSize) {
            const chunk = bytes.subarray(i, i + chunkSize);
            binary += String.fromCharCode(...chunk);
        }

        return 'data:audio/wav;base64,' + window.btoa(binary);
    }

    createAllCharacterTextures() {
        const chars = ['default', 'ninja', 'astronaut', 'robot'];
        chars.forEach(type => this.createPlayerTexture(type));
    }

    createPlayerTexture(type) {
        const g = this.make.graphics({ x: 0, y: 0, add: false });
        const cx = 40;

        const colors = {
            default: { skin: 0xfde3a7, shirt: 0x2471a3, pants: 0x1f618d, helmet: 0xc0392b },
            ninja: { skin: 0xfde3a7, shirt: 0x1a1a2e, pants: 0x16213e, helmet: 0x0f3460 },
            astronaut: { skin: 0xfde3a7, shirt: 0xecf0f1, pants: 0xbdc3c7, helmet: 0xffffff },
            robot: { skin: 0x95a5a6, shirt: 0x7f8c8d, pants: 0x34495e, helmet: 0x2c3e50 }
        };

        const c = colors[type] || colors.default;

        g.fillStyle(0x000000, 0.2);
        g.fillEllipse(cx, 92, 50, 12);

        g.fillStyle(0x1c2833, 1);
        g.fillRoundedRect(18, 72, 18, 16, 5);
        g.fillRoundedRect(44, 72, 18, 16, 5);
        g.fillStyle(0x2c3e50, 1);
        g.fillRoundedRect(20, 73, 6, 6, 2);
        g.fillRoundedRect(46, 73, 6, 6, 2);

        g.fillStyle(c.pants, 1);
        g.fillRoundedRect(19, 52, 16, 24, 4);
        g.fillRoundedRect(45, 52, 16, 24, 4);
        g.fillStyle(0x1a5276, 1);
        g.fillRect(34, 52, 12, 24);

        g.fillStyle(0x7d6608, 1);
        g.fillRect(17, 50, 46, 7);
        g.fillStyle(0xf1c40f, 1);
        g.fillRect(36, 50, 8, 7);

        g.fillStyle(c.shirt, 1);
        g.fillRoundedRect(16, 26, 48, 30, 8);
        g.fillStyle(0x1a5276, 1);
        g.fillRoundedRect(49, 28, 14, 26, 6);
        g.fillStyle(0x5dade2, 0.4);
        g.fillRoundedRect(18, 28, 10, 22, 5);
        g.fillStyle(0xffffff, 0.9);
        g.fillCircle(cx, 40, 7);
        g.fillStyle(c.shirt, 1);
        g.fillRect(cx - 1, 36, 2, 8);
        g.fillRect(cx - 4, 39, 8, 2);

        g.fillStyle(c.shirt, 1);
        g.fillRoundedRect(60, 26, 14, 28, 6);
        g.fillStyle(0x5dade2, 0.3);
        g.fillRoundedRect(61, 27, 5, 22, 4);
        g.fillStyle(c.skin, 1);
        g.fillCircle(67, 54, 8);
        g.fillStyle(0xfad7a0, 1);
        g.fillCircle(69, 56, 5);

        g.fillStyle(c.shirt, 1);
        g.fillRoundedRect(6, 28, 13, 26, 6);
        g.fillStyle(c.skin, 1);
        g.fillCircle(12, 53, 7);

        g.fillStyle(c.skin, 1);
        g.fillRect(34, 21, 12, 10);

        g.fillStyle(c.skin, 1);
        g.fillCircle(cx, 15, 22);
        g.fillStyle(0xf0b27a, 0.4);
        g.fillCircle(54, 16, 14);
        g.fillStyle(0xfef9e7, 0.5);
        g.fillCircle(28, 10, 10);

        g.fillStyle(c.helmet, 1);
        g.beginPath();
        g.arc(cx, 15, 22, Phaser.Math.DegToRad(185), Phaser.Math.DegToRad(355), false);
        g.fillPath();
        g.fillStyle(0xe74c3c, 0.8);
        g.fillEllipse(31, 2, 16, 8);
        g.fillStyle(0x922b21, 1);
        g.fillRoundedRect(16, 26, 36, 6, 3);
        g.fillStyle(0xf1c40f, 1);
        g.fillCircle(cx, 0, 4);

        if (type === 'ninja') {
            g.fillStyle(0x000000, 0.8);
            g.fillRect(24, 12, 32, 6);
        } else {
            g.fillStyle(0x5d4037, 1);
            g.fillRoundedRect(26, 8, 12, 4, 2);
            g.fillRoundedRect(42, 7, 12, 4, 2);
        }

        g.fillStyle(0xffffff, 1);
        g.fillEllipse(28, 15, 14, 12);
        g.fillStyle(0x1a252f, 1);
        g.fillCircle(30, 15, 5);
        g.fillStyle(0x000000, 1);
        g.fillCircle(31, 15, 3);
        g.fillStyle(0xffffff, 1);
        g.fillCircle(32, 13, 2);

        g.fillStyle(0xffffff, 1);
        g.fillEllipse(48, 14, 15, 13);
        g.fillStyle(0x1a252f, 1);
        g.fillCircle(50, 14, 5);
        g.fillStyle(0x000000, 1);
        g.fillCircle(51, 14, 3);
        g.fillStyle(0xffffff, 1);
        g.fillCircle(52, 12, 2);

        if (type !== 'robot') {
            g.fillStyle(0xe59866, 1);
            g.fillTriangle(50, 18, 47, 24, 56, 22);
            g.lineStyle(3, 0x935116, 1);
            g.beginPath();
            g.arc(46, 23, 7, Phaser.Math.DegToRad(15), Phaser.Math.DegToRad(165), false);
            g.strokePath();
            g.fillStyle(0xffffff, 1);
            g.fillRect(41, 23, 5, 4);
            g.fillRect(46, 23, 5, 4);
            g.fillStyle(0xf1948a, 0.5);
            g.fillCircle(58, 21, 6);
        }

        const texName = type === 'default' ? 'player_tex' : `player_${type}_tex`;
        g.generateTexture(texName, 80, 96);
        g.destroy();
    }

    createPlatformTexture() {
        const g = this.make.graphics({ x: 0, y: 0, add: false });

        // Superfície sólida principal (será tintada por cor do nível)
        g.fillStyle(0x1a2744, 1);
        g.fillRect(0, 0, 400, 28);

        // Bevel superior — destaque de luz (efeito 3D)
        g.fillStyle(0xffffff, 0.55);
        g.fillRect(0, 0, 400, 3);
        g.fillStyle(0xffffff, 0.2);
        g.fillRect(0, 3, 400, 2);

        // Bevel inferior — sombra interna (efeito 3D)
        g.fillStyle(0x000000, 0.45);
        g.fillRect(0, 24, 400, 4);

        // Linha de grade horizontal central
        g.lineStyle(1, 0x00f2ff, 0.18);
        g.lineBetween(0, 14, 400, 14);

        // Linhas verticais tech
        g.lineStyle(1, 0x00f2ff, 0.28);
        for (let i = 80; i < 400; i += 80) {
            g.lineBetween(i, 0, i, 28);
        }

        // Pontos de canto accent
        g.fillStyle(0x00f2ff, 0.9);
        g.fillCircle(5, 5, 3);
        g.fillCircle(395, 5, 3);
        g.fillCircle(5, 23, 3);
        g.fillCircle(395, 23, 3);

        // Reflexo diagonal (material sólido)
        g.fillStyle(0xffffff, 0.06);
        g.fillTriangle(0, 0, 180, 0, 0, 28);

        g.generateTexture('plat_futuristic', 400, 28);
        g.destroy();
    }

    createKeyTexture() {
        const g = this.make.graphics({ x: 0, y: 0, add: false });

        // Sombra da chave (3D drop shadow)
        g.fillStyle(0x000000, 0.35);
        g.fillCircle(22, 16, 14);
        g.fillRect(19, 28, 6, 20);

        // Anel dourado — face lateral (3D)
        g.fillStyle(0xb8860b, 1);
        g.fillCircle(20, 14, 14);
        g.fillRect(17, 26, 6, 22);
        g.fillRect(22, 37, 10, 5);
        g.fillRect(22, 45, 10, 5);

        // Face frontal dourada
        g.fillStyle(0xf1c40f, 1);
        g.fillCircle(20, 13, 13);
        g.fillRect(17, 25, 6, 21);
        g.fillRect(22, 36, 10, 5);
        g.fillRect(22, 44, 10, 5);

        // Buraco do anel (3D depth)
        g.fillStyle(0x000000, 0.7);
        g.fillCircle(20, 13, 6);

        // Destaque de luz (3D highlight)
        g.fillStyle(0xfff9c4, 0.8);
        g.fillCircle(14, 8, 5);
        g.fillStyle(0xffffff, 0.5);
        g.fillCircle(12, 7, 3);

        // Brilho no cabo
        g.fillStyle(0xfff176, 0.6);
        g.fillRect(18, 28, 2, 18);

        g.generateTexture('key_tex', 44, 58);
        g.destroy();
    }

    createMathTexture() {
        const g = this.make.graphics({ x: 0, y: 0, add: false });

        // === CUBO ISOMÉTRICO 3D ===
        const cx = 32, cy = 16, s = 22; // centro e tamanho

        // Sombra projetada
        g.fillStyle(0x000000, 0.3);
        g.fillEllipse(cx + 4, 58, 40, 10);

        // Face SUPERIOR (topo iluminado)
        g.fillStyle(0x80ffff, 1);
        g.fillPoints([
            { x: cx,      y: cy },
            { x: cx + s,  y: cy + s * 0.5 },
            { x: cx,      y: cy + s },
            { x: cx - s,  y: cy + s * 0.5 }
        ], true);

        // Face DIREITA (lado escuro)
        g.fillStyle(0x006080, 1);
        g.fillPoints([
            { x: cx + s,  y: cy + s * 0.5 },
            { x: cx + s,  y: cy + s * 1.5 },
            { x: cx,      y: cy + s * 2 },
            { x: cx,      y: cy + s }
        ], true);

        // Face ESQUERDA (lado médio)
        g.fillStyle(0x00a0c0, 1);
        g.fillPoints([
            { x: cx - s,  y: cy + s * 0.5 },
            { x: cx,      y: cy + s },
            { x: cx,      y: cy + s * 2 },
            { x: cx - s,  y: cy + s * 1.5 }
        ], true);

        // Contornos do cubo
        g.lineStyle(1.5, 0x004466, 0.8);
        // aresta superior
        g.lineBetween(cx, cy, cx + s, cy + s * 0.5);
        g.lineBetween(cx, cy, cx - s, cy + s * 0.5);
        g.lineBetween(cx + s, cy + s * 0.5, cx, cy + s);
        g.lineBetween(cx - s, cy + s * 0.5, cx, cy + s);
        // arestas verticais
        g.lineBetween(cx + s, cy + s * 0.5, cx + s, cy + s * 1.5);
        g.lineBetween(cx - s, cy + s * 0.5, cx - s, cy + s * 1.5);
        g.lineBetween(cx, cy + s, cx, cy + s * 2);
        // aresta inferior
        g.lineBetween(cx + s, cy + s * 1.5, cx, cy + s * 2);
        g.lineBetween(cx - s, cy + s * 1.5, cx, cy + s * 2);

        // Símbolo + na face superior
        g.lineStyle(2.5, 0xffffff, 0.9);
        g.lineBetween(cx - 7, cy + s * 0.5, cx + 7, cy + s * 0.5);
        g.lineBetween(cx, cy + s * 0.5 - 7, cx, cy + s * 0.5 + 7);

        // Highlight de luz no topo
        g.fillStyle(0xffffff, 0.35);
        g.fillPoints([
            { x: cx,      y: cy },
            { x: cx + s * 0.4, y: cy + s * 0.2 },
            { x: cx,      y: cy + s * 0.4 },
            { x: cx - s * 0.4, y: cy + s * 0.2 }
        ], true);

        g.generateTexture('math_tex', 64, 64);
        g.destroy();
    }

    createEnemyTextures() {
        // ===== SLIME (blob verde) — chave: slime_new =====
        {
            const g = this.make.graphics({ x: 0, y: 0, add: false });

            // Sombra no chão
            g.fillStyle(0x000000, 0.28);
            g.fillEllipse(30, 54, 44, 10);

            // Corpo principal (blob irregular)
            g.fillStyle(0x1e8449, 1);
            g.fillEllipse(30, 34, 52, 42);
            // Segunda camada (cor vibrante)
            g.fillStyle(0x27ae60, 1);
            g.fillEllipse(30, 32, 48, 38);
            // Highlight de luz (topo)
            g.fillStyle(0x58d68d, 1);
            g.fillEllipse(22, 20, 20, 12);
            g.fillStyle(0xa9dfbf, 0.6);
            g.fillEllipse(19, 17, 10, 6);

            // "Bolinhas" decorativas (textura de slime)
            g.fillStyle(0x1e8449, 0.7);
            g.fillCircle(40, 38, 5);
            g.fillCircle(14, 36, 4);
            g.fillCircle(34, 46, 4);

            // Antena esquerda
            g.lineStyle(2, 0x1a6e38, 1);
            g.lineBetween(20, 14, 14, 4);
            g.fillStyle(0xf1c40f, 1);
            g.fillCircle(14, 4, 4);
            // Antena direita
            g.lineBetween(34, 12, 42, 3);
            g.fillStyle(0xf1c40f, 1);
            g.fillCircle(42, 3, 4);

            // Olho esquerdo (maior — personalidade)
            g.fillStyle(0xffffff, 1);
            g.fillEllipse(21, 28, 16, 18);
            g.fillStyle(0x1a252f, 1);
            g.fillCircle(22, 29, 6);
            g.fillStyle(0x000000, 1);
            g.fillCircle(23, 30, 4);
            g.fillStyle(0xffffff, 1);
            g.fillCircle(25, 27, 2);

            // Olho direito (menor)
            g.fillStyle(0xffffff, 1);
            g.fillEllipse(38, 29, 13, 15);
            g.fillStyle(0x1a252f, 1);
            g.fillCircle(38, 30, 5);
            g.fillStyle(0x000000, 1);
            g.fillCircle(39, 31, 3);
            g.fillStyle(0xffffff, 1);
            g.fillCircle(40, 28, 1.5);

            // Boca (sorriso malvado)
            g.lineStyle(2.5, 0x1a6e38, 1);
            g.beginPath();
            g.arc(30, 40, 8, Phaser.Math.DegToRad(15), Phaser.Math.DegToRad(165), false);
            g.strokePath();
            // dentinhos
            g.fillStyle(0xffffff, 1);
            g.fillRect(24, 40, 4, 4);
            g.fillRect(30, 40, 4, 4);
            g.fillRect(36, 40, 4, 4);

            // Gotinha escorrendo
            g.fillStyle(0x27ae60, 1);
            g.fillEllipse(44, 38, 8, 12);

            g.generateTexture('slime_new', 60, 58);
            g.destroy();
        }

        // ===== ABELHA — chave: bee_new =====
        {
            const g = this.make.graphics({ x: 0, y: 0, add: false });

            // Sombra
            g.fillStyle(0x000000, 0.22);
            g.fillEllipse(28, 54, 38, 8);

            // Asas (atrás — desenhadas primeiro)
            g.fillStyle(0xd6eaf8, 0.75);
            g.fillEllipse(14, 18, 22, 14); // asa esq superior
            g.fillEllipse(44, 18, 22, 14); // asa dir superior
            g.fillStyle(0xaed6f1, 0.6);
            g.fillEllipse(12, 28, 18, 10); // asa esq inferior
            g.fillEllipse(46, 28, 18, 10); // asa dir inferior
            // contorno das asas
            g.lineStyle(1, 0x85c1e9, 0.8);
            g.strokeEllipse(14, 18, 22, 14);
            g.strokeEllipse(44, 18, 22, 14);

            // Ferrão
            g.fillStyle(0x784212, 1);
            g.fillTriangle(44, 38, 52, 34, 56, 42);
            g.fillStyle(0x5d3a1a, 1);
            g.fillTriangle(48, 38, 55, 35, 58, 44);

            // Abdômen (oval amarelo c/ listras)
            g.fillStyle(0xf1c40f, 1);
            g.fillEllipse(28, 36, 36, 28);
            // listras pretas
            g.fillStyle(0x1a1a1a, 1);
            g.fillRect(12, 30, 32, 5);
            g.fillRect(12, 39, 32, 5);
            // máscara para manter oval
            g.fillStyle(0xf1c40f, 1);
            g.fillEllipse(28, 36, 36, 28); // redesenha o oval por cima (truque)

            // listras de novo (por cima do oval)
            g.fillStyle(0x1a1a1a, 0.7);
            g.fillRect(12, 30, 32, 4);
            g.fillRect(12, 38, 32, 4);

            // Tórax (mais escuro)
            g.fillStyle(0xd4ac0d, 1);
            g.fillEllipse(28, 24, 24, 18);
            g.fillStyle(0xf7dc6f, 1);
            g.fillEllipse(26, 22, 16, 10);

            // Cabeça
            g.fillStyle(0xf1c40f, 1);
            g.fillCircle(28, 12, 13);
            g.fillStyle(0xd4ac0d, 1);
            g.fillCircle(32, 14, 8); // sombra lateral

            // Antenas
            g.lineStyle(2, 0x1a1a1a, 1);
            g.lineBetween(22, 2, 16, -4);
            g.lineBetween(34, 2, 40, -4);
            g.fillStyle(0x1a1a1a, 1);
            g.fillCircle(16, -4, 3);
            g.fillCircle(40, -4, 3);

            // Olhos grandes expressivos
            g.fillStyle(0xffffff, 1);
            g.fillEllipse(21, 11, 13, 14);
            g.fillEllipse(35, 11, 13, 14);
            // íris
            g.fillStyle(0xe74c3c, 1);
            g.fillCircle(22, 12, 5);
            g.fillCircle(36, 12, 5);
            // pupila
            g.fillStyle(0x000000, 1);
            g.fillCircle(23, 13, 3);
            g.fillCircle(37, 13, 3);
            // brilho
            g.fillStyle(0xffffff, 1);
            g.fillCircle(24, 11, 1.5);
            g.fillCircle(38, 11, 1.5);

            // Expressão brava (sobrancelhas)
            g.lineStyle(2.5, 0x1a1a1a, 1);
            g.lineBetween(16, 5, 24, 8);   // sobrancelha esq (inclinada p/ centro)
            g.lineBetween(32, 8, 40, 5);   // sobrancelha dir

            // Ferrão (pequeno aguijão pontudo)
            g.fillStyle(0x7f8c8d, 1);
            g.fillTriangle(26, 48, 30, 48, 28, 56);

            g.generateTexture('bee_new', 58, 58);
            g.destroy();
        }
    }

    createDoorTexture() {
        const g = this.make.graphics({ x: 0, y: 0, add: false });

        // === PORTA COM PERSPECTIVA 3D ===
        const depth = 10; // profundidade lateral 3D

        // Sombra projetada no chão
        g.fillStyle(0x000000, 0.25);
        g.fillEllipse(45 + depth, 128, 80, 14);

        // Face LATERAL direita (3D depth)
        g.fillStyle(0x0d2137, 1);
        g.fillPoints([
            { x: 75,         y: 0 },
            { x: 75 + depth, y: depth },
            { x: 75 + depth, y: 125 + depth },
            { x: 75,         y: 125 }
        ], true);

        // Face INFERIOR (3D depth)
        g.fillStyle(0x0a1c2e, 1);
        g.fillPoints([
            { x: 0,          y: 125 },
            { x: 75,         y: 125 },
            { x: 75 + depth, y: 125 + depth },
            { x: depth,      y: 125 + depth }
        ], true);

        // Corpo principal da porta (frente)
        g.fillStyle(0x1e3a5f, 1);
        g.fillRoundedRect(0, 0, 75, 125, { tl: 6, tr: 6, bl: 0, br: 0 });

        // Painel interno (vidro ou painel escuro)
        g.fillStyle(0x0d6e7a, 1);
        g.fillRoundedRect(8, 10, 59, 115, 4);

        // Reflexo de luz no painel
        g.fillStyle(0x1abc9c, 0.25);
        g.fillRect(8, 10, 59, 58);
        g.fillStyle(0xffffff, 0.08);
        g.fillTriangle(8, 10, 40, 10, 8, 60);

        // Moldura superior (destaque neon)
        g.fillStyle(0x00e5ff, 1);
        g.fillRect(0, 0, 75, 10);

        // Texto "EXIT" na moldura
        // (usando linhas pois não temos fonte aqui)
        g.lineStyle(2, 0xffffff, 0.9);
        g.lineBetween(14, 4, 62, 4);

        // Maçaneta dourada 3D
        g.fillStyle(0x8B6914, 1);
        g.fillCircle(64, 65, 8);
        g.fillStyle(0xf1c40f, 1);
        g.fillCircle(62, 63, 7);
        g.fillStyle(0xfff9c4, 0.7);
        g.fillCircle(59, 60, 3);

        // Linhas de detalhe vertical na porta
        g.lineStyle(1, 0x0a4a6e, 0.6);
        g.lineBetween(37, 10, 37, 125);

        // Destaque na borda esquerda (efeito bevel 3D)
        g.lineStyle(2, 0x3a8fbf, 0.5);
        g.lineBetween(0, 0, 0, 125);

        // Highlight de luz no topo
        g.fillStyle(0xffffff, 0.2);
        g.fillRect(2, 12, 71, 3);

        g.generateTexture('door_tex', 86, 140);
        g.destroy();
    }

    createEnvironmentTextures() {
        const g = this.make.graphics({ x: 0, y: 0, add: false });
        
        // --- ONDAS ANIMADAS ---
        g.clear();
        g.fillStyle(0x00f2ff, 0.3);
        g.fillRoundedRect(0, 10, 100, 40, { tl: 20, tr: 20, bl: 0, br: 0 });
        g.lineStyle(2, 0xffffff, 0.5);
        g.lineBetween(0, 15, 100, 15);
        g.generateTexture('wave_tex', 100, 50);

        // --- COQUEIRO NEON ---
        g.clear();
        g.lineStyle(4, 0x00ff88, 1);
        g.lineBetween(25, 100, 25, 40); // Tronco
        g.lineStyle(2, 0x00ff88, 0.8);
        g.strokeCircle(25, 30, 20); // Folhas estilizadas (Círculo Neon)
        g.generateTexture('palm_tex', 50, 100);

        // --- DRONE HOLOGRÁFICO ---
        g.clear();
        g.fillStyle(0x00f2ff, 0.6);
        g.fillRoundedRect(5, 15, 30, 10, 5);
        g.fillStyle(0xffffff, 1);
        g.fillCircle(10, 10, 4);
        g.fillCircle(30, 10, 4);
        g.generateTexture('drone_tex', 40, 30);
        
        g.destroy();
    }

    createParticleTexture() {
        const g = this.make.graphics({ x: 0, y: 0, add: false });
        g.fillStyle(0xffffff, 1);
        g.fillCircle(4, 4, 4);
        g.generateTexture('particle', 8, 8);
        g.destroy();
    }
}