import Phaser from 'phaser';
import { safeStorage } from '../utils/storage.js';

export class MenuScene extends Phaser.Scene {
    constructor() {
        super('MenuScene');
    }

    create() {
        const W = this.scale.width;
        const H = this.scale.height;

        // 1. FUNDO PRAIA COM OVERLAY ESCURO (profundidade)
        this.add.image(W / 2, H / 2, 'praia_bg').setDisplaySize(W, H);
        this.add.rectangle(W / 2, H / 2, W, H, 0x000000, 0.45);

        // 2. CAMPO DE PARTÍCULAS / ESTRELAS (profundidade atmosférica)
        this._createStarfield(W, H);

        // 3. TÍTULO 3D EXTRUDADO (múltiplas camadas de sombra)
        const titleText = 'CIDADE DOS CLIMAS';
        for (let i = 9; i > 0; i--) {
            const shade = Math.floor((i / 9) * 0x30);
            const col   = `#${shade.toString(16).padStart(2, '0')}4040`;
            this.add.text(W / 2 + i, 120 + i, titleText, {
                fontFamily: 'Orbitron', fontSize: '54px', fontWeight: '900', fill: col
            }).setOrigin(0.5).setAlpha(0.9);
        }
        // Camada principal (topo do extrude)
        this.titleMain = this.add.text(W / 2, 120, titleText, {
            fontFamily: 'Orbitron', fontSize: '54px', fontWeight: '900', fill: '#00f2ff',
            stroke: '#004466', strokeThickness: 3
        }).setOrigin(0.5);

        // Linha decorativa sob o título
        const lineG = this.add.graphics();
        lineG.lineStyle(2, 0x00f2ff, 0.6);
        lineG.lineBetween(W / 2 - 280, 155, W / 2 + 280, 155);
        lineG.lineStyle(1, 0x00f2ff, 0.2);
        lineG.lineBetween(W / 2 - 240, 160, W / 2 + 240, 160);

        this.add.text(W / 2, 175, 'Powered by ITAGAME · CEITEC', {
            fontFamily: 'sans-serif', fontSize: '15px', fill: '#a0d8ef', fontStyle: 'italic'
        }).setOrigin(0.5).setAlpha(0.75);

        // Pulsar no título
        this.tweens.add({
            targets: this.titleMain,
            alpha: { from: 1, to: 0.82 },
            duration: 2200,
            yoyo: true, repeat: -1, ease: 'Sine.easeInOut'
        });

        // 4. PERSONAGEM 3D (sombra + glow)
        const heroShadow = this.add.ellipse(190, H - 208, 90, 20, 0x000000, 0.4);
        this.add.ellipse(190, H - 208, 70, 14, 0x00f2ff, 0.15).setBlendMode('ADD');
        this.hero = this.add.image(190, H - 260, 'hero_idle').setScale(3.2);
        this.tweens.add({
            targets: [this.hero],
            y: H - 280,
            duration: 2000, yoyo: true, repeat: -1, ease: 'Sine.easeInOut'
        });
        this.tweens.add({
            targets: heroShadow,
            scaleX: { from: 1, to: 0.75 },
            duration: 2000, yoyo: true, repeat: -1, ease: 'Sine.easeInOut'
        });

        // 5. BOTÕES 3D
        const btnX = W / 2 + 60;
        this.createMockupButton(btnX, 310, '▶  JOGAR',          0x0e7c2e, () => this.startSelection(false));
        this.createMockupButton(btnX, 400, '👥  CO-OP',          0x5b21b6, () => this.startSelection(true));
        this.createMockupButton(btnX, 490, '⚙️  CONFIGURAÇÕES',  0x0891b2, () => {});

        // 6. ONDAS ANIMADAS (fundo)
        this.waves = this.add.graphics();
        this.waveOffset = 0;

        // 7. RODAPÉ
        this.add.text(W / 2, H - 22, 'CEITEC  ·  Itapipoca  ·  2025', {
            fontFamily: 'Orbitron', fontSize: '13px', fill: '#ffffff'
        }).setOrigin(0.5).setAlpha(0.4);
    }

    _createStarfield(W, H) {
        const g = this.add.graphics().setDepth(-1);
        for (let i = 0; i < 80; i++) {
            const x = Phaser.Math.Between(0, W);
            const y = Phaser.Math.Between(0, H * 0.85);
            const r = Phaser.Math.FloatBetween(0.5, 2.2);
            const a = Phaser.Math.FloatBetween(0.15, 0.7);
            g.fillStyle(0xffffff, a);
            g.fillCircle(x, y, r);
        }
        // Partículas animadas flutuantes
        for (let i = 0; i < 18; i++) {
            const dot = this.add.circle(
                Phaser.Math.Between(0, W),
                Phaser.Math.Between(0, H * 0.9),
                Phaser.Math.FloatBetween(1, 3),
                0x00f2ff,
                Phaser.Math.FloatBetween(0.1, 0.5)
            );
            this.tweens.add({
                targets: dot,
                y: dot.y - Phaser.Math.Between(30, 90),
                alpha: 0,
                duration: Phaser.Math.Between(3000, 7000),
                delay: Phaser.Math.Between(0, 4000),
                repeat: -1,
                yoyo: false,
                onRepeat: () => {
                    dot.y = Phaser.Math.Between(H * 0.5, H * 0.9);
                    dot.x = Phaser.Math.Between(0, W);
                    dot.alpha = Phaser.Math.FloatBetween(0.1, 0.5);
                }
            });
        }
    }

    createMockupButton(x, y, label, color, callback) {
        const container = this.add.container(x, y);
        const g    = this.add.graphics();
        const side = this.add.graphics(); // face 3D lateral
        const w = 340, h = 62, depth = 8;

        // Extrair cor escura da cor principal
        const r  = (color >> 16) & 0xff;
        const g2 = (color >> 8)  & 0xff;
        const b  = color & 0xff;
        const darkColor = ((Math.max(0, r - 70) << 16) | (Math.max(0, g2 - 70) << 8) | Math.max(0, b - 70));

        const draw = (isOver, isDown) => {
            g.clear();
            side.clear();

            const baseAlpha = isOver ? 1 : 0.88;
            const mainColor = isDown ? darkColor : color;
            const oy = isDown ? depth : 0; // deslocamento ao pressionar

            // Face INFERIOR 3D (sombra lateral — só aparece quando não pressionado)
            if (!isDown) {
                side.fillStyle(darkColor, 1);
                side.fillRoundedRect(-w / 2 + depth, h / 2 - oy, w, depth, { tl: 0, tr: 0, bl: 10, br: 10 });
                side.lineStyle(1, 0x000000, 0.4);
                side.strokeRoundedRect(-w / 2 + depth, h / 2 - oy, w, depth, { tl: 0, tr: 0, bl: 10, br: 10 });
            }

            // Face PRINCIPAL (topo do botão 3D)
            g.fillStyle(mainColor, baseAlpha);
            g.fillRoundedRect(-w / 2, -h / 2 + oy, w, h, 10);

            // Bevel superior (destaque de luz)
            g.fillStyle(0xffffff, isDown ? 0 : 0.22);
            g.fillRoundedRect(-w / 2 + 2, -h / 2 + oy + 1, w - 4, 6, { tl: 9, tr: 9, bl: 0, br: 0 });

            // Bevel inferior (sombra interna)
            g.fillStyle(0x000000, 0.15);
            g.fillRoundedRect(-w / 2 + 2, h / 2 + oy - 8, w - 4, 6, { tl: 0, tr: 0, bl: 9, br: 9 });

            // Borda externa
            g.lineStyle(isOver ? 3 : 2, 0xffffff, isOver ? 0.8 : 0.3);
            g.strokeRoundedRect(-w / 2, -h / 2 + oy, w, h, 10);

            // Glow ao passar o mouse
            if (isOver && !isDown) {
                g.lineStyle(6, color, 0.35);
                g.strokeRoundedRect(-w / 2 - 3, -h / 2 + oy - 3, w + 6, h + 6, 13);
            }
        };

        draw(false, false);

        const text = this.add.text(0, 0, label, {
            fontFamily: 'Orbitron', fontSize: '22px', fontWeight: '900', fill: '#fff',
            stroke: '#000000', strokeThickness: 2
        }).setOrigin(0.5);

        container.add([side, g, text]);
        container.setSize(w, h + depth).setInteractive({ useHandCursor: true });

        container.on('pointerover', () => { draw(true, false);  container.setScale(1.04); text.setY(-2); });
        container.on('pointerout',  () => { draw(false, false); container.setScale(1);    text.setY(0); });
        container.on('pointerdown', () => { draw(true, true);   container.setScale(0.97); text.setY(depth - 2); });
        container.on('pointerup',   () => {
            draw(true, false);
            container.setScale(1.04);
            text.setY(-2);
            callback();
        });
    }

    startSelection(multi) {
        this.cameras.main.fade(500, 0, 0, 0);
        this.time.delayedCall(500, () => this.scene.start('CharacterSelectScene', { multiplayer: multi }));
    }

    update() {
        // Animação de ondas sutil no fundo
        this.waveOffset += 0.02;
        this.waves.clear();
        this.waves.lineStyle(2, 0x00f2ff, 0.1);
        for (let i = 0; i < 5; i++) {
            this.waves.beginPath();
            this.waves.moveTo(0, 600 + i * 20);
            for (let x = 0; x < 1280; x += 20) {
                this.waves.lineTo(x, 600 + i * 20 + Math.sin(this.waveOffset + x * 0.01) * 10);
            }
            this.waves.strokePath();
        }
    }
}
