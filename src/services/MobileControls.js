/**
 * Controles Mobile para o jogo
 * Cria botões touch para mobile (esquerda, direita, pulo, dash)
 */
export class MobileControls {
    constructor(scene) {
        this.scene = scene;
        this.buttons = [];
        this.isActive = this._isMobile();
        
        if (this.isActive) {
            this._createButtons();
        }
    }

    _isMobile() {
        return /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent) 
            || window.innerWidth < 1024;
    }

    _createButtons() {
        const W = this.scene.scale.width;
        const H = this.scene.scale.height;
        const btnSize = 70;
        const padding = 20;
        const bottomY = H - padding - btnSize / 2;

        // Botão Esquerda (←)
        this._createButton(
            padding + btnSize / 2, 
            bottomY, 
            btnSize, 
            '⬅️', 
            () => {
                this.scene.cursors.left.isDown = true;
                this.scene.player.setVelocityX(-this.scene.player.speed || 320);
            },
            () => {
                this.scene.cursors.left.isDown = false;
                if (!this.scene.cursors.right.isDown) {
                    this.scene.player.setVelocityX(0);
                }
            }
        );

        // Botão Direita (→)
        this._createButton(
            padding + btnSize * 1.5, 
            bottomY, 
            btnSize, 
            '➡️', 
            () => {
                this.scene.cursors.right.isDown = true;
                this.scene.player.setVelocityX(this.scene.player.speed || 320);
            },
            () => {
                this.scene.cursors.right.isDown = false;
                if (!this.scene.cursors.left.isDown) {
                    this.scene.player.setVelocityX(0);
                }
            }
        );

        // Botão Pulo (↑)
        this._createButton(
            W - padding - btnSize * 1.5, 
            bottomY, 
            btnSize, 
            '⬆️', 
            () => {
                this._handleJump();
            }
        );

        // Botão Dash (⚡)
        this._createButton(
            W - padding - btnSize / 2, 
            bottomY, 
            btnSize, 
            '⚡', 
            () => {
                this._handleDash();
            },
            null,
            0xe67e22
        );
    }

    _handleJump() {
        const { player } = this.scene;
        const onGround = player.body.blocked.down;
        const jumpVel = -550;

        if (onGround) {
            this.scene.canDblJump = true;
            player.setVelocityY(jumpVel);
            this.scene.emitParticles(player.x, player.y + 40, 0xffffff);
            this.scene.audio.playJump();
            if (player.isNewHero) player.play('hero_jump');
        } else if (this.scene.canDblJump) {
            player.setVelocityY(jumpVel * 1.1);
            this.scene.canDblJump = false;
            this.scene.cameras.main.shake(100, 0.004);
            this.scene.emitParticles(player.x, player.y + 40, 0xf1c40f);
            this.scene.audio.playJump();

            this.scene.tweens.add({
                targets: player,
                scaleX: player.scaleX * 0.8,
                scaleY: player.scaleY * 1.2,
                duration: 100,
                yoyo: true
            });
        }
    }

    _handleDash() {
        const { player, score, isDashing, dashCooldown } = this.scene;
        
        if (!isDashing && !dashCooldown && score >= 10) {
            this.scene.isDashing = true;
            this.scene.dashCooldown = true;
            this.scene.score -= 10;
            const dashDir = player.flipX ? -1 : 1;
            player.setVelocityX(dashDir * 2000);
            player.body.allowGravity = false;
            player.setAlpha(0.6);

            this.scene.cameras.main.flash(100, 255, 255, 255, 0.2);
            this.scene.audio.playDash();
            this.scene.updateHUD();

            this.scene.time.delayedCall(150, () => {
                player.setVelocityX(dashDir * 320);
                player.body.allowGravity = true;
                player.setAlpha(1);
                this.scene.time.delayedCall(800, () => { 
                    this.scene.isDashing = false; 
                    this.scene.dashCooldown = false;
                });
            });
        }
    }

    _createButton(x, y, size, text, onPress, onRelease, color = 0x3498db) {
        // Fundo do botão
        const bg = this.scene.add.rectangle(x, y, size, size, color, 0.6)
            .setStrokeStyle(3, 0xffffff, 0.5)
            .setScrollFactor(0)
            .setDepth(100)
            .setInteractive();

        // Texto/ícone do botão
        const label = this.scene.add.text(x, y, text, {
            fontSize: `${size * 0.5}px`,
            fontFamily: '"Inter", sans-serif'
        })
        .setOrigin(0.5)
        .setScrollFactor(0)
        .setDepth(101);

        // Eventos touch
        bg.on('pointerdown', () => {
            bg.setFillStyle(color, 0.9);
            if (onPress) onPress();
        });

        bg.on('pointerup', () => {
            bg.setFillStyle(color, 0.6);
            if (onRelease) onRelease();
        });

        bg.on('pointerout', () => {
            bg.setFillStyle(color, 0.6);
            if (onRelease) onRelease();
        });

        this.buttons.push(bg, label);
    }

    destroy() {
        this.buttons.forEach(btn => {
            if (btn && btn.destroy) btn.destroy();
        });
        this.buttons = [];
    }
}
