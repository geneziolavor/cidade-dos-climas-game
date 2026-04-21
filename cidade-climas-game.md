# Projeto: Cidade dos Climas (Clone)

O objetivo é criar um jogo de plataforma 2D educativo inspirado no original "Cidade dos Climas", focado na geografia de Itapipoca e desafios matemáticos.

## User Review Required

> [!IMPORTANT]
> **Tecnologia Eleita:** Utilizaremos **Phaser 3** com **Vite** para um desenvolvimento ágil e alta performance em navegadores (Desktop e Mobile).
> 
> **Geração de Assets:** Como não temos os arquivos originais, eu gerarei as artes (cenários, personagens e itens) usando IA. Você prefere um estilo **Pixel Art** (mais clássico/retro) ou **Ilustrado Digital** (mais moderno/limpo)?

## Proposed Changes

### 1. Fundação do Projeto
- Configurar ambiente de desenvolvimento com **Vite**.
- Estruturar o projeto com pastas para `assets`, `scenes`, e `scripts`.

### 2. Estrutura de Cenas (Phaser Scenes)
#### [NEW] `scenes/BootScene.js` (ou .ts)
- Carregamento inicial de recursos vitais.
#### [NEW] `scenes/PreloadScene.js`
- Carregar spritesheets, imagens de fundo e áudios.
#### [NEW] `scenes/MenuScene.js`
- Tela inicial com botões "Iniciar" e "Créditos".
#### [NEW] `scenes/GameScene.js`
- Lógica principal: movimentação do jogador, física, câmera seguindo o herói.
#### [NEW] `scenes/QuizScene.js`
- Overlay de perguntas matemáticas que pausa o `GameScene`.

### 3. Componentes do Jogo
#### [NEW] `entities/Player.js`
- Classe para gerenciar animações de andar/pular e entrada de teclado/toque.
#### [NEW] `managers/QuizManager.js`
- Banco de questões matemáticas e lógica de validação de respostas.

### 4. Níveis (Climas)
- **Nível 1 (Serra):** Plataformas verdes, neblina leve, abelhas como inimigos.
- **Nível 2 (Sertão):** Cenário árido, cactos, pedras rolando.
- **Nível 3 (Praia):** Areia, coqueiros, água e barcos.

## Open Questions

- **Nível Educativo:** As perguntas matemáticas devem ser para qual faixa etária (ex: 7-10 anos, fundamental I)?
- **Sistema de Salvamento:** O jogo deve salvar o progresso localmente (LocalStorage) ou ser uma sessão única?
- **Sons:** Deseja que eu gere efeitos sonoros básicos ou apenas as artes visuais por enquanto?

## Verification Plan

### Automated Tests
- Validar se a resposta correta no quiz libera o jogador.
- Checar se a queda em buracos reseta a posição ou retira vida.

### Manual Verification
- Testar a responsividade dos controles "Touch" no simulador de celular do navegador.
- Verificar se as transições entre os 3 climas ocorrem sem erros de memória.
