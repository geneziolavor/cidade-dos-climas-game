import Phaser from 'phaser';
import { safeStorage } from '../utils/storage.js';

export class TutorialScene extends Phaser.Scene {
    constructor() {
        super('TutorialScene');
    }

    init(data) {
        this.onNextScene = data.onNextScene || 'LevelSelectScene';
    }

    create() {
        const W = this.scale.width;
        const H = this.scale.height;

        // Criar textura de partícula se não existir
        if (!this.textures.exists('particle')) {
            const g = this.make.graphics({ x: 0, y: 0, add: false });
            g.fillStyle(0xffffff, 1);
            g.fillCircle(4, 4, 4);
            g.generateTexture('particle', 8, 8);
            g.destroy();
        }

        // Background escuro
        this.add.rectangle(W / 2, H / 2, W, H, 0x0f172a, 0.95);

        // Partículas decorativas
        this.add.particles(0, 0, 'particle', {
            x: { min: 0, max: W },
            y: { min: 0, max: H },
            speed: { min: 5, max: 20 },
            scale: { start: 0.1, end: 0.5 },
            alpha: { start: 0.1, end: 0.6 },
            lifespan: 4000,
            frequency: 100,
            blendMode: 'ADD'
        });

        // Título
        this.add.text(W / 2, 50, '🎮 COMO JOGAR', {
            fontFamily: '"Inter", sans-serif', fontSize: '48px', fontWeight: '900',
            fill: '#00f2ff', stroke: '#000', strokeThickness: 8
        }).setOrigin(0.5);

        // Instruções em cards (MAIS COMPACTOS PARA CABER EM 600px)
        const instructions = [
            { icon: '⌨️', title: 'MOVIMENTO', desc: 'Use ← → ou A/D para mover', color: '#3498db' },
            { icon: '⬆️', title: 'PULO', desc: 'Use ↑ ou W para pular (pulo duplo!)', color: '#27ae60' },
            { icon: '⚡', title: 'DASH', desc: 'Pressione SHIFT para dash (-10 pts)', color: '#e67e22' },
            { icon: '🔑', title: 'COLETE CHAVES', desc: 'Pegue 3 chaves para abrir a porta', color: '#f1c40f' },
            { icon: '📐', title: 'DESAFIOS', desc: 'Resolva contas para avançar', color: '#9b59b6' },
            { icon: '🐝', title: 'INIMIGOS', desc: 'Pule neles para derrotá-los!', color: '#e74c3c' }
        ];

        instructions.forEach((inst, i) => {
            const y = 115 + i * 55; // Espaçamento reduzido de 70 para 55
            
            // Card background (Mais fino)
            this.add.rectangle(W / 2, y, W - 150, 45, 0x1e293b, 0.8)
                .setStrokeStyle(2, inst.color, 0.6);

            // Ícone e Texto
            this.add.text(120, y, inst.icon, { fontSize: '24px' }).setOrigin(0.5);
            this.add.text(160, y, `${inst.title}:`, {
                fontFamily: '"Inter", sans-serif', fontSize: '15px', fontWeight: '900',
                fill: inst.color
            }).setOrigin(0, 0.5);

            this.add.text(320, y, inst.desc, {
                fontFamily: '"Inter", sans-serif', fontSize: '13px',
                fill: '#bdc3c7'
            }).setOrigin(0, 0.5);
        });

        // Checkbox "Não mostrar novamente"
        const checkboxY = 470; // Posição fixa segura
        const checkboxX = W / 2 - 130;

        const dontShowAgain = safeStorage.getJSON('dontShowTutorial', false);

        this.checkboxBg = this.add.rectangle(checkboxX, checkboxY, 20, 20, 
            dontShowAgain ? 0x00f2ff : 0x34495e, 0.9)
            .setStrokeStyle(2, 0xffffff, 0.5)
            .setInteractive({ useHandCursor: true });

        this.checkmark = this.add.text(checkboxX, checkboxY, '✓', {
            fontSize: '16px', fontWeight: '900', fill: '#000'
        }).setOrigin(0.5).setVisible(dontShowAgain);

        this.add.text(checkboxX + 25, checkboxY, 'Não mostrar novamente', {
            fontFamily: '"Inter", sans-serif', fontSize: '14px', fill: '#bdc3c7'
        }).setOrigin(0, 0.5);

        let isChecked = dontShowAgain;

        this.checkboxBg.on('pointerdown', () => {
            isChecked = !isChecked;
            this.checkboxBg.setFillStyle(isChecked ? 0x00f2ff : 0x34495e, 0.9);
            this.checkmark.setVisible(isChecked);
            safeStorage.setJSON('dontShowTutorial', isChecked);
        });

        // Botão começar
        const btnY = 530; // Garante que fica visível acima dos 600px
        const startBtn = this.add.text(W / 2, btnY, '▶ COMEÇAR MISSÃO', {
            fontFamily: '"Inter", sans-serif', fontSize: '24px', fontWeight: '900', fill: '#000',
            backgroundColor: '#00f2ff', padding: { x: 30, y: 12 }
        }).setOrigin(0.5).setInteractive({ useHandCursor: true });

        startBtn.on('pointerover', () => startBtn.setScale(1.1));
        startBtn.on('pointerout', () => startBtn.setScale(1.0));
        startBtn.on('pointerdown', () => {
            this.cameras.main.fade(400, 0, 0, 0);
            this.time.delayedCall(400, () => this.scene.start(this.onNextScene));
        });

        // Pular tutorial (Texto menor)
        const skipBtn = this.add.text(W - 100, 50, 'PULAR ⏩', {
            fontFamily: '"Inter", sans-serif', fontSize: '14px', fontWeight: '700', fill: '#bdc3c7'
        }).setOrigin(0.5).setInteractive({ useHandCursor: true });

        skipBtn.on('pointerdown', () => {
            this.cameras.main.fade(300, 0, 0, 0);
            this.time.delayedCall(300, () => this.scene.start(this.onNextScene));
        });
    }
}
