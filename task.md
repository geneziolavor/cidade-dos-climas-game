# Implementação Lógica do Jogo Cidade dos Climas

## Requisitos Baseados no Áudio do Usuário

### 1. Sistema de Cenas
- [x] **Painel Inicial (Menu):** 
    - Título: "Cidade dos Climas de Itapipoca" ou "Jogo 3 Climas".
    - Botão "Play".
- [x] **Página de Seleção de Níveis:**
    - Botão Home (Voltar para o Menu).
    - Toggle de Som (Ativar/Desativar).
    - Seleção de Níveis 1, 2, 3 com cadeados (locks).
    - Nível 1: Praia (Beach).
    - Nível 2: Sertão (Backlands).
    - Nível 3: Serra (Mountain).

### 2. Mecânicas de Gameplay
- [x] **Vidas:** O jogador começa com 3 vidas.
- [x] **Combate:** Pular em cima dos inimigos mata-os e concede pontos.
- [x] **Itens Colecionáveis:** 
    - 3 Chaves (Necessárias para completar a fase).
    - Tangram/Itens Matemáticos com contas (+, -, *).
- [x] **Progressão:** Para passar de fase o jogador deve:
    - Resolver todas as continhas matemáticas (Tangrams).
    - Pegar as 3 chaves.
- [x] **Porta de Saída:** Surge após coletar as chaves e resolver as contas.

### 3. Ambientação por Nível
- [x] **Fase 1 - Praia:** Personagens e inimigos (abelha, etc.) com temática de praia.
- [x] **Fase 2 - Sertão:** Ambientação e personagens do sertão.
- [x] **Fase 3 - Serra:** Ambientação e personagens da serra.

## Plano de Trabalho

### Fase 1: Interface e Estrutura [COMPLETO]
1.  [x] Criar `LevelSelectScene.js`.
2.  [x] Atualizar `MenuScene.js` para redirecionar para a seleção de níveis.
3.  [x] Atualizar `main.js` para incluir a nova cena.

### Fase 2: Refatoração do GameScene [COMPLETO]
1.  [x] Inverter a ordem dos níveis (Nível 1 agora será Praia).
2.  [x] Adicionar lógica de matar inimigos ao pular neles.
3.  [x] Implementar sistema de 3 chaves.
4.  [x] Substituir diamantes pelos itens matemáticos (Tangrams).

### Fase 3: Lógica Matemática [COMPLETO]
1.  [x] Criar um sistema de popup ou integrar melhor a `QuizScene` para os Tangrams coletados.
2.  [x] Garantir que a porta só abra ao cumprir os dois objetivos.

### Fase 4: Polimento Visual e Assets [COMPLETO]
1.  [x] Melhorar as texturas procedurais na `PreloadScene` para representar chaves e tangrams (Remover artefatos).
2.  [x] Ajustar os fundos e cores para cada clima.
