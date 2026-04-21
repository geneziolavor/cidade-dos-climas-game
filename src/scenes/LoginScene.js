import Phaser from 'phaser';
import { safeStorage } from '../utils/storage.js';

export class LoginScene extends Phaser.Scene {
    constructor() {
        super('LoginScene');
    }

    create() {
        console.log('LoginScene: create() iniciado');
        const width = this.scale.width;
        const height = this.scale.height;

        // BACKGROUND MODERNO
        const bg = this.add.image(width / 2, height / 2, 'praia_new')
            .setDisplaySize(width, height)
            .setAlpha(0.6); // Aumentado de 0.4 para 0.6
        
        const overlay = this.add.rectangle(width / 2, height / 2, width, height, 0x0f172a, 0.4); // Reduzido de 0.7 para 0.4

        // Partículas de fundo (Refatorado para segurança Phaser 3.80+)
        this.particles = this.add.particles(0, 0, 'particle', {
            x: { min: 0, max: width },
            y: { min: 0, max: height },
            speed: { min: 5, max: 20 },
            scale: { start: 0.1, end: 0.6 },
            alpha: { start: 0.1, end: 0.4 },
            lifespan: 5000,
            frequency: 100,
            blendMode: 'ADD'
        });

        const panelX = width / 2;
        const panelY = height / 2 - 30;

        // PAINEL GLASSMORPHISM
        const panel = this.add.rectangle(panelX, panelY, 400, 420, 0x1e293b, 0.85)
            .setStrokeStyle(2, 0x00f2ff, 0.5);
        this.add.rectangle(panelX, panelY, 400, 420, 0x000000, 0.2); // Sombra interna

        this.add.text(panelX, panelY - 175, '🛰️', { fontSize: '64px' }).setOrigin(0.5);

        this.add.text(panelX, panelY - 110, 'PORTAL DO ALUNO', {
            fontFamily: '"Inter", sans-serif', fontSize: '32px', fontWeight: '900', 
            fill: '#00f2ff', stroke: '#000', strokeThickness: 6
        }).setOrigin(0.5);

        this.add.text(panelX, panelY - 70, 'CEITEC GAME: CIDADE DOS 3 CLIMAS', {
            fontFamily: '"Inter", sans-serif', fontSize: '16px', fontWeight: '800', 
            fill: '#ffaa00', letterSpacing: 2
        }).setOrigin(0.5);

        this.add.text(panelX - 160, panelY - 10, 'NOME DO ALUNO', {
            fontFamily: '"Inter", sans-serif', fontSize: '14px', fontWeight: '700', fill: '#bdc3c7'
        }).setOrigin(0, 0.5);

        this.usernameInput = this.add.text(panelX, panelY + 25, 'Digite seu nome...', {
            fontFamily: '"Inter", sans-serif', fontSize: '20px', fill: '#7f8c8d',
            backgroundColor: '#2c3e50', padding: { x: 20, y: 15 },
            fixedWidth: 340
        }).setOrigin(0.5).setInteractive({ useHandCursor: true });

        this.usernameText = '';
        this.isTyping = false;

        this.usernameInput.on('pointerdown', () => {
            this.isTyping = true;
            this.usernameInput.setText('');
            this.usernameInput.setStyle({ fill: '#ffffff' });
            this.showKeyboard();
        });

        const btnY = panelY + 130;
        
        const startBtn = this.add.text(panelX, btnY, 'INICIAR MISSÃO 🚀', {
            fontFamily: '"Inter", sans-serif', fontSize: '24px', fontWeight: '900', fill: '#000',
            backgroundColor: '#00f2ff', padding: { x: 40, y: 15 }
        }).setOrigin(0.5).setInteractive({ useHandCursor: true });

        startBtn.on('pointerover', () => {
            startBtn.setScale(1.1);
            startBtn.setStyle({ backgroundColor: '#ffffff', fill: '#00f2ff' });
        });
        startBtn.on('pointerout', () => {
            startBtn.setScale(1.0);
            startBtn.setStyle({ backgroundColor: '#00f2ff', fill: '#000' });
        });
        startBtn.on('pointerdown', () => this.tryLogin());

        this.messageText = this.add.text(panelX, btnY + 70, '', {
            fontFamily: '"Inter", sans-serif', fontSize: '15px', fontWeight: '800', fill: '#00ff00'
        }).setOrigin(0.5);

        const rankingBtn = this.add.text(panelX, btnY + 110, '🏆 CLASSIFICAÇÃO GLOBAL', {
            fontFamily: '"Inter", sans-serif', fontSize: '16px', fontWeight: '900', fill: '#ffffff',
            backgroundColor: '#6366f1', padding: { x: 20, y: 10 }
        }).setOrigin(0.5).setInteractive({ useHandCursor: true });

        rankingBtn.on('pointerover', () => rankingBtn.setStyle({ backgroundColor: '#818cf8', scale: 1.05 }));
        rankingBtn.on('pointerout', () => rankingBtn.setStyle({ backgroundColor: '#6366f1', scale: 1.0 }));
        rankingBtn.on('pointerdown', () => this.showRanking());

        this.htmlInput = null;
    }

    showKeyboard() {
        if (this.htmlInput) {
            this.htmlInput.remove();
        }

        this.htmlInput = document.createElement('input');
        this.htmlInput.type = 'text';
        this.htmlInput.placeholder = 'Digite seu nome...';
        this.htmlInput.style.cssText = `
            position: fixed;
            bottom: 100px;
            left: 50%;
            transform: translateX(-50%);
            padding: 18px 30px;
            font-size: 24px;
            border: 4px solid #00f2ff;
            border-radius: 15px;
            background: #1e293b;
            color: white;
            z-index: 9999;
            outline: none;
            text-align: center;
            width: 350px;
            box-shadow: 0 0 20px rgba(0, 242, 255, 0.4);
            font-family: 'Inter', sans-serif;
        `;
        document.body.appendChild(this.htmlInput);
        this.htmlInput.focus();

        this.htmlInput.oninput = () => {
            this.usernameText = this.htmlInput.value;
            this.usernameInput.setText(this.usernameText || 'Digite seu nome...');
            this.usernameInput.setStyle({ fill: this.usernameText ? '#ffffff' : '#7f8c8d' });
        };

        this.htmlInput.onkeydown = (e) => {
            if (e.key === 'Enter') this.closeKeyboard();
        };

        this.htmlInput.onblur = () => this.closeKeyboard();
    }

    closeKeyboard() {
        if (this.htmlInput) {
            try {
                // Verificação dupla para evitar erro NotFoundError
                if (this.htmlInput.parentNode) {
                    this.htmlInput.parentNode.removeChild(this.htmlInput);
                }
            } catch (e) {
                console.warn('[LoginScene] Erro ao remover input:', e);
            }
            this.htmlInput = null;
        }
        this.isTyping = false;
    }

    tryLogin() {
        this.closeKeyboard();
        
        if (!this.usernameText) {
            this.showMessage('Por favor, digite seu nome!', '#e74c3c');
            return;
        }

        const users = safeStorage.getJSON('gameUsers', []);
        let user = users.find(u => u.username.toLowerCase() === this.usernameText.toLowerCase());

        if (!user) {
            user = {
                username: this.usernameText,
                totalScore: 0
            };
            users.push(user);
            safeStorage.setJSON('gameUsers', users);
        }

        safeStorage.setJSON('currentUser', user);
        localStorage.setItem('totalScore', (user.totalScore || 0).toString());
        if (!localStorage.getItem('unlockedLevels')) {
            localStorage.setItem('unlockedLevels', '[1]');
        }
        this.showMessage('Bem-vindo, ' + user.username + '!', '#27ae60');
        
        this.time.delayedCall(800, () => {
            this.cameras.main.fade(400, 0, 0, 0);
            this.time.delayedCall(400, () => this.scene.start('MenuScene'));
        });
    }

    showMessage(text, color) {
        this.messageText.setText(text);
        this.messageText.setStyle({ fill: color });
    }

    showRanking() {
        this.closeKeyboard();

        const users = safeStorage.getJSON('gameUsers', []);
        const sorted = users.sort((a, b) => b.totalScore - a.totalScore).slice(0, 10);
        
        const W = this.scale.width;
        const H = this.scale.height;
        
        const overlay = this.add.rectangle(W/2, H/2, W, H, 0x000000, 0.9).setInteractive({ useHandCursor: true });
        
        const modalBox = this.add.rectangle(W/2, H/2, 480, 420, 0x1a252f)
            .setStrokeStyle(4, 0xf1c40f);
        
        this.add.text(W/2, H/2 - 160, '🏆 RANKING TOP 10', {
            fontFamily: '"Inter", sans-serif', fontSize: '28px', fontWeight: '900', fill: '#f1c40f'
        }).setOrigin(0.5);
        
        let yPos = H/2 - 100;
        if (sorted.length === 0) {
            this.add.text(W/2, yPos, 'Nenhum jogador cadastrado', {
                fontFamily: '"Inter", sans-serif', fontSize: '18px', fill: '#ffffff'
            }).setOrigin(0.5);
        } else {
            sorted.forEach((u, i) => {
                const prefix = i === 0 ? '🥇' : i === 1 ? '🥈' : i === 2 ? '🥉' : '  ';
                const posX = i < 3 ? 20 : 40;
                
                this.add.text(W/2 - 150 + posX, yPos, `${prefix} ${u.username}`, {
                    fontFamily: '"Inter", sans-serif', fontSize: '16px', fill: '#ffffff'
                }).setOrigin(0, 0.5);
                this.add.text(W/2 + 80, yPos, `${u.totalScore} pts`, {
                    fontFamily: '"Inter", sans-serif', fontSize: '16px', fontWeight: '700', fill: '#f1c40f'
                }).setOrigin(0, 0.5);
                yPos += 30;
            });
        }
        
        const closeBtn = this.add.text(W/2, H/2 + 150, 'FECHAR', {
            fontFamily: '"Inter", sans-serif', fontSize: '18px', fontWeight: '900', fill: '#ffffff',
            backgroundColor: '#e74c3c', padding: { x: 20, y: 10 }
        }).setOrigin(0.5).setInteractive({ useHandCursor: true });
        
        closeBtn.on('pointerover', () => closeBtn.setStyle({ fill: '#f1c40f' }));
        closeBtn.on('pointerout', () => closeBtn.setStyle({ fill: '#ffffff' }));
        closeBtn.on('pointerdown', () => {
            overlay.destroy();
            modalBox.destroy();
            closeBtn.destroy();
        });
    }
}