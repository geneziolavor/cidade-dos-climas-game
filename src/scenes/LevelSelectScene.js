import Phaser from 'phaser';
import { safeStorage } from '../utils/storage.js';

export class LevelSelectScene extends Phaser.Scene {
    constructor() {
        super('LevelSelectScene');
    }

    init(data) {
        this.multiplayer = data.multiplayer || false;
    }

    create() {
        const W = this.scale.width;
        const H = this.scale.height;

        this.add.rectangle(W/2, H/2, W, H, 0x020617);
        const grid = this.add.grid(W/2, H/2, W, H, 60, 60, 0x00f2ff, 0.05);

        this.add.text(W / 2, 80, 'SELECIONE SUA MISSÃO', {
            fontFamily: 'Orbitron', fontSize: '42px', fontWeight: '900', fill: '#00f2ff'
        }).setOrigin(0.5);

        const totalPoints = safeStorage.getJSON('totalScore', 120);
        this.add.text(W - 100, 80, `⭐ ${totalPoints} PTS`, {
            fontFamily: 'Orbitron', fontSize: '18px', fill: '#f1c40f'
        }).setOrigin(0.5);

        const unlocked = safeStorage.getJSON('unlockedLevels', [1]);
        
        // CARDS DE MISSÃO (NOMES CORRIGIDOS: PRAIA, SERRA, SERTÃO)
        this.createLevelCard(W/2 - 300, H/2 + 20, 1, 'PRAIA', 'COSTA ATLÂNTICA', true, 0);
        this.createLevelCard(W/2, H/2 + 20, 2, 'SERRA', 'VALES VERDES', unlocked.includes(2), 250);
        this.createLevelCard(W/2 + 300, H/2 + 20, 3, 'SERTÃO', 'SOL DO MEIO-DIA', unlocked.includes(3), 500);

        // BOTÃO VOLTAR
        const backBtn = this.add.text(W / 2, H - 60, '← VOLTAR AO MENU PRINCIPAL', {
            fontFamily: 'Orbitron', fontSize: '18px', fill: '#00f2ff'
        }).setOrigin(0.5).setInteractive({ useHandCursor: true });
        
        backBtn.on('pointerdown', () => this.scene.start('MenuScene'));
    }

    createLevelCard(x, y, level, title, sub, isUnlocked, req) {
        const container = this.add.container(x, y);
        const w = 260, h = 400;
        
        const bg = this.add.graphics();
        bg.fillStyle(0x0f172a, 0.9);
        bg.fillRoundedRect(-w/2, -h/2, w, h, 15);
        bg.lineStyle(3, isUnlocked ? 0x00f2ff : 0x475569, 1);
        bg.strokeRoundedRect(-w/2, -h/2, w, h, 15);

        // Thumbnail (Foto Real)
        const keys = ['', 'thumb_praia', 'thumb_serra', 'thumb_sertao'];
        const thumb = this.add.image(0, -80, keys[level]).setDisplaySize(w - 20, 180);
        
        if (!isUnlocked) {
            thumb.setTint(0x333333); // Escurece se estiver bloqueado
            this.add.text(0, -80, '🔒', { fontSize: '64px' }).setOrigin(0.5).setAlpha(0.6);
        }

        // TÍTULO (CONTRASTE AUMENTADO)
        const titleTxt = this.add.text(0, 50, `${level}. ${title}`, {
            fontFamily: 'Orbitron', fontSize: '24px', fontWeight: '900', 
            fill: isUnlocked ? '#ffffff' : '#94a3b8' // Branco para ativo, Cinza Claro para bloqueado
        }).setOrigin(0.5);

        // SUBTÍTULO
        const subTxt = this.add.text(0, 90, isUnlocked ? sub : 'BLOQUEADO', {
            fontFamily: 'sans-serif', fontSize: '16px', fontWeight: '700',
            fill: isUnlocked ? '#00f2ff' : '#64748b'
        }).setOrigin(0.5);

        container.add([bg, thumb, titleTxt, subTxt]);

        if (isUnlocked) {
            const startBtn = this.add.container(0, 160);
            const sBg = this.add.graphics();
            sBg.fillStyle(0x00f2ff, 1);
            sBg.fillRoundedRect(-80, -25, 160, 50, 10);
            const sText = this.add.text(0, 0, '▶ INICIAR', {
                fontFamily: 'Orbitron', fontSize: '18px', fontWeight: '900', fill: '#000'
            }).setOrigin(0.5);
            startBtn.add([sBg, sText]);
            container.add(startBtn);

            startBtn.setSize(160, 50).setInteractive({ useHandCursor: true });
            startBtn.on('pointerover', () => startBtn.setScale(1.1));
            startBtn.on('pointerout', () => startBtn.setScale(1));
            startBtn.on('pointerdown', () => {
                this.scene.start('GameScene', { level, multiplayer: this.multiplayer });
            });
        } else {
            const reqText = this.add.text(0, 150, `NECESSÁRIO\n⭐ ${req} PTS`, {
                fontFamily: 'Orbitron', fontSize: '15px', fontWeight: '900', 
                fill: '#f1c40f', align: 'center'
            }).setOrigin(0.5);
            container.add(reqText);
        }
    }
}
