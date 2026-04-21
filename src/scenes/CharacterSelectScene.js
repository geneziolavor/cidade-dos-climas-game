import Phaser from 'phaser';
import { safeStorage } from '../utils/storage.js';

export class CharacterSelectScene extends Phaser.Scene {
    constructor() {
        super('CharacterSelectScene');
    }

    init(data) {
        this.multiplayer = data.multiplayer || false;
    }

    create() {
        const W = this.scale.width;
        const H = this.scale.height;

        this.add.rectangle(W/2, H/2, W, H, 0x020617);
        this.add.grid(W/2, H/2, W, H, 60, 60, 0x00f2ff, 0.05);

        this.add.text(W / 2, 80, 'ESCOLHA SEU HERÓI', {
            fontFamily: 'Orbitron', fontSize: '42px', fontWeight: '900', fill: '#00f2ff'
        }).setOrigin(0.5).setShadow(0, 0, '#00f2ff', 20, true, true);

        const chars = [
            { id: 'boy',   name: 'MENINO', sprite: 'hero_idle',  prefix: 'hero',  color: 0x3498db },
            { id: 'girl',  name: 'MENINA', sprite: 'girl_idle',  prefix: 'girl',  color: 0xff00ff },
            { id: 'robot', name: 'ROBÔ',   sprite: 'robot_idle', prefix: 'robot', color: 0x00ff88 },
        ];

        chars.forEach((c, i) => {
            this.createCharCard(W/2 + (i - 1) * 300, H/2 + 20, c);
        });

        const backBtn = this.add.text(W / 2, H - 60, '← VOLTAR', {
            fontFamily: 'Orbitron', fontSize: '18px', fill: '#fff'
        }).setOrigin(0.5).setInteractive({ useHandCursor: true });
        backBtn.on('pointerdown', () => this.scene.start('MenuScene'));
    }

    createCharCard(x, y, char) {
        const container = this.add.container(x, y);
        const w = 240, h = 350;

        const bg = this.add.graphics();
        bg.fillStyle(0x0f172a, 0.9);
        bg.fillRoundedRect(-w/2, -h/2, w, h, 20);
        bg.lineStyle(3, 0x1e293b, 1);
        bg.strokeRoundedRect(-w/2, -h/2, w, h, 20);

        const sprite = this.add.image(0, -50, char.sprite).setScale(3.5);
        
        const nameText = this.add.text(0, 80, char.name, {
            fontFamily: 'Orbitron', fontSize: '24px', fontWeight: '900', fill: '#fff'
        }).setOrigin(0.5);

        const selectBtn = this.add.container(0, 140);
        const sBg = this.add.graphics();
        sBg.fillStyle(char.color, 0.8);
        sBg.fillRoundedRect(-80, -25, 160, 50, 10);
        const sTxt = this.add.text(0, 0, 'SELECIONAR', {
            fontFamily: 'Orbitron', fontSize: '16px', fontWeight: '900', fill: '#fff'
        }).setOrigin(0.5);
        selectBtn.add([sBg, sTxt]);

        container.add([bg, sprite, nameText, selectBtn]);

        selectBtn.setSize(160, 50).setInteractive({ useHandCursor: true });
        
        selectBtn.on('pointerover', () => {
            bg.clear();
            bg.fillStyle(0x0f172a, 0.9);
            bg.fillRoundedRect(-w/2, -h/2, w, h, 20);
            bg.lineStyle(5, char.color, 1);
            bg.strokeRoundedRect(-w/2, -h/2, w, h, 20);
            container.setScale(1.05);
        });

        selectBtn.on('pointerout', () => {
            bg.clear();
            bg.fillStyle(0x0f172a, 0.9);
            bg.fillRoundedRect(-w/2, -h/2, w, h, 20);
            bg.lineStyle(3, 0x1e293b, 1);
            bg.strokeRoundedRect(-w/2, -h/2, w, h, 20);
            container.setScale(1);
        });

        selectBtn.on('pointerdown', () => {
            localStorage.setItem('selectedChar', JSON.stringify({ id: char.id, prefix: char.prefix }));
            this.scene.start('LevelSelectScene', { multiplayer: this.multiplayer });
        });
    }
}
