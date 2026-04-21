/**
 * Serviço centralizado de áudio
 * Gerencia playback de sons do jogo com verificações de segurança
 */
export class AudioService {
    constructor(scene) {
        this.scene = scene;
    }

    /**
     * Toca um som com verificações de segurança
     * @param {string} key - Chave do som
     * @param {object} config - Configurações adicionais (volume, etc)
     */
    play(key, config = {}) {
        // Verifica se som está habilitado
        if (localStorage.getItem('soundEnabled') === 'false') {
            return;
        }

        // Verifica se o scene tem sistema de som
        if (!this.scene || !this.scene.sound) {
            return;
        }

        // Verifica se o som existe
        if (!this.scene.sound.get(key)) {
            return;
        }

        // Toca o som com configurações padrão + custom
        const finalConfig = { volume: 0.7, ...config };
        try {
            this.scene.sound.play(key, finalConfig);
        } catch (e) {
            // Silenciosamente ignora erros de playback
        }
    }

    /**
     * Toca som de coleta de item
     */
    playPickup() {
        this.play('pickup');
    }

    /**
     * Toca som de pulo
     */
    playJump() {
        this.play('jump');
    }

    /**
     * Toca som de dano
     */
    playDamage() {
        this.play('damage');
    }

    /**
     * Toca som de resposta correta
     */
    playCorrect() {
        this.play('correct');
    }

    /**
     * Toca som de resposta errada
     */
    playWrong() {
        this.play('wrong');
    }

    /**
     * Toca som de morte de inimigo
     */
    playKill() {
        this.play('kill');
    }

    /**
     * Toca som de nível completo
     */
    playLevelComplete() {
        this.play('level_complete');
    }

    /**
     * Toca som de dash
     */
    playDash() {
        this.play('dash', { volume: 0.5 });
    }

    /**
     * Toca som de checkpoint
     */
    playCheckpoint() {
        this.play('pickup', { volume: 0.8 });
    }
}
