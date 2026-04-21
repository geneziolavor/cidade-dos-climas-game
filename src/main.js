import Phaser from 'phaser';
import { PreloadScene } from './scenes/PreloadScene.js';
import { LoginScene } from './scenes/LoginScene.js';
import { MenuScene } from './scenes/MenuScene.js';
import { LevelSelectScene } from './scenes/LevelSelectScene.js';
import { GameScene } from './scenes/GameScene.js';
import { QuizScene } from './scenes/QuizScene.js';
import { TutorialScene } from './scenes/TutorialScene.js';
import { PauseScene } from './scenes/PauseScene.js';
import { CharacterSelectScene } from './scenes/CharacterSelectScene.js';

console.log('🎮 [Boot] Iniciando Cidade dos Climas...');

// Super-Patch Robusto: Blinda o Arcade Physics contra objetos indefinidos
(function() {
    const checkWorld = setInterval(() => {
        if (window.Phaser && Phaser.Physics && Phaser.Physics.Arcade && Phaser.Physics.Arcade.World) {
            const worldProto = Phaser.Physics.Arcade.World.prototype;
            const originalCollide = worldProto.collideObjects;
            
            worldProto.collideObjects = function(obj1, obj2, collideCallback, processCallback, callbackContext, overlapOnly) {
                if (!obj1 || !obj2 || (obj1.active === false) || (obj2.active === false)) return false;
                try {
                    return originalCollide.call(this, obj1, obj2, collideCallback, processCallback, callbackContext, overlapOnly);
                } catch (e) {
                    return false;
                }
            };
            clearInterval(checkWorld);
            console.log('🛡️ [Física] Super-Patch ativado com sucesso.');
        }
    }, 100);
})();

// Listener de Erro Global (Versão Simplificada)
window.onerror = (msg) => {
    console.error('💥 ERRO:', msg);
    const container = document.getElementById('game-container');
    if (container) {
        container.innerHTML = `<div style="color:white;background:red;padding:10px;">${msg}</div>`;
    }
};

const config = {
    type: Phaser.AUTO,
    scale: {
        mode: Phaser.Scale.FIT,
        autoCenter: Phaser.Scale.CENTER_BOTH,
        width: 1024,
        height: 600
    },
    parent: 'game-container',
    backgroundColor: '#1a1a2e',
    physics: {
        default: 'arcade',
        arcade: {
            gravity: { y: 800 },
            debug: false
        }
    },
    scene: [PreloadScene, LoginScene, MenuScene, CharacterSelectScene, LevelSelectScene, TutorialScene, GameScene, QuizScene, PauseScene],
    render: {
        pixelArt: false,
        roundPixels: true
    }
};

window.addEventListener('load', () => {
    try {
        console.log('🚀 [Boot] Criando instância Phaser.Game...');
        new Phaser.Game(config);
    } catch (e) {
        console.error('❌ Falha Crítica no Phaser:', e);
    }
});
