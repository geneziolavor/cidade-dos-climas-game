export const GAME_CONFIG = {
    // Física
    GRAVITY: 800,
    JUMP_VELOCITY: -550,
    DOUBLE_JUMP_MULTIPLIER: 1.1,
    PLAYER_SPEED: 320,
    BOUNCE: 0.1,
    
    // Dash
    DASH_SPEED: 2000,
    DASH_DURATION: 150,
    DASH_COOLDOWN: 800,
    DASH_COST: 10,
    
    // Coletáveis
    TOTAL_KEYS: 3,
    TOTAL_QUIZZES: 3,
    KEY_SCORE: 100,
    QUIZ_SCORE: 200,
    ENEMY_KILL_SCORE: 50,
    DOOR_COMPLETE_SCORE: 500,
    
    // Jogador
    MAX_LIVES: 3,
    PLAYER_SCALE: 1.3,
    PLAYER_BODY_WIDTH: 28,
    PLAYER_BODY_HEIGHT: 48,
    PLAYER_BODY_OFFSET_X: 18,
    PLAYER_BODY_OFFSET_Y: 12,
    
    // Inimigos
    ENEMY_SCALE: 1.5,
    ENEMY_PATROL_DURATION: 2000,
    ENEMY_PATROL_VARIANCE: 600,
    ENEMY_PATROL_DISTANCE: 150,
    
    // Mundo
    WORLD_WIDTH: 5000,
    WORLD_HEIGHT: 600,
    
    // Câmera
    CAMERA_LERP_X: 0.08,
    CAMERA_LERP_Y: 0.08,
    
    // UI
    HUD_X: 20,
    HUD_Y: 15,
    HUD_WIDTH: 300,
    HUD_HEIGHT: 65,
    
    // Quiz
    QUIZ_TOTAL_QUESTIONS: 5,
    QUIZ_BONUS_PER_CORRECT: 100,
    
    // Efeitos
    PARTICLE_FREQUENCY: 50,
    PARTICLE_LIFESPAN: 600,
    INVINCIBLE_DURATION: 800,
    DOOR_HINT_DURATION: 2000,
    BANNER_DISPLAY_DURATION: 2500,
    BANNER_FADE_DURATION: 500,
    
    // Cores por nível
    LEVEL_COLORS: {
        1: { platform: 0x00f2ff, bgTint: 0xbbccff, particle: 0x00f2ff, name: '🌊 PRAIA — NÍVEL 1', bg: 'praia_new', plat_tex: 'plat_futuristic' },
        2: { platform: 0x00ff88, bgTint: 0x99ffcc, particle: 0x00ff88, name: '🌿 SERRA — NÍVEL 2', bg: 'serra_new', plat_tex: 'plat_futuristic' },
        3: { platform: 0xffaa00, bgTint: 0xffcc99, particle: 0xffaa00, name: '☀️ SERTÃO — NÍVEL 3', bg: 'sertao_new', plat_tex: 'plat_futuristic' }
    }
};
