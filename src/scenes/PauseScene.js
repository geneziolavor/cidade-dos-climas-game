import Phaser from 'phaser';

export class PauseScene extends Phaser.Scene {
    constructor() {
        super('PauseScene');
    }

    create() {
        const W = this.scale.width;
        const H = this.scale.height;

        // Overlay Semi-transparente
        this.add.rectangle(W/2, H/2, W, H, 0x000000, 0.7);

        // Painel Glassmorphism
        const panelX = W / 2, panelY = H / 2;
        const w = 400, h = 450;
        
        const g = this.add.graphics();
        g.lineStyle(2, 0x00f2ff, 1);
        g.fillStyle(0x020617, 0.9);
        g.fillRoundedRect(panelX - w/2, panelY - h/2, w, h, 15);
        g.strokeRoundedRect(panelX - w/2, panelY - h/2, w, h, 15);

        this.add.text(panelX, panelY - 180, '⏸ JOGO PAUSADO', {
            fontFamily: 'Orbitron', fontSize: '32px', fontWeight: '900', fill: '#00f2ff'
        }).setOrigin(0.5);

        // Botões (Estilo Mockup Imagem 5)
        this.createMockupButton(panelX, panelY - 50, '▶ CONTINUAR', 0x22c55e, () => {
            this.scene.resume('GameScene');
            const gs = this.scene.get('GameScene');
            if(gs) gs.pauseMenuActive = false;
            this.scene.stop();
        });

        this.createMockupButton(panelX, panelY + 50, '🔄 REINICIAR', 0x3b82f6, () => {
            this.scene.stop('GameScene');
            this.scene.start('GameScene', { level: this.scene.get('GameScene').level });
            this.scene.stop();
        });

        this.createMockupButton(panelX, panelY + 150, '🚪 SAIR DO JOGO', 0xef4444, () => {
            this.scene.stop('GameScene');
            this.scene.start('MenuScene');
            this.scene.stop();
        });
    }

    createMockupButton(x, y, label, color, callback) {
        const container = this.add.container(x, y);
        const g = this.add.graphics();
        const w = 300, h = 70;

        const draw = (isOver) => {
            g.clear();
            g.fillStyle(color, isOver ? 1 : 0.8);
            g.fillRoundedRect(-w/2, -h/2, w, h, 10);
            g.lineStyle(2, 0xffffff, 0.5);
            g.strokeRoundedRect(-w/2, -h/2, w, h, 10);
        };

        draw(false);
        const text = this.add.text(0, 0, label, {
            fontFamily: 'Orbitron', fontSize: '20px', fontWeight: '900', fill: '#fff'
        }).setOrigin(0.5);

        container.add([g, text]);
        container.setSize(w, h).setInteractive({ useHandCursor: true });
        container.on('pointerover', () => { draw(true); container.setScale(1.05); });
        container.on('pointerout', () => { draw(false); container.setScale(1); });
        container.on('pointerdown', callback);
    }
}
