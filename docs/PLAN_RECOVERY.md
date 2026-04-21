# Plano de Recuperação: Cidade dos Climas

## 🔴 Problema Atual
O usuário relata que as telas "travam" e o jogo não abre após as últimas atualizações.

## 🔍 Fase 1: Diagnóstico (Explorer & Debugger)
1. **Auditoria de Sintaxe:** Verificar se restam chaves `{}` duplicadas ou classes mal formadas em `GameScene.js`, `LevelSelectScene.js` e `QuizScene.js`.
2. **Ciclo de Vida do Phaser:** Validar se o `main.js` está carregando as cenas na ordem correta.
3. **Carregamento de Assets:** Verificar se os links externos (Phaser Labs) estão causando "blocking" ou delay excessivo na inicialização.

## 🛠️ Fase 2: Correção (Frontend Specialist)
1. **Unificação de Lógica:** Garantir que não existam definições globais conflitantes.
2. **Otimização de Escala:** Ajustar o `Scale Manager` para garantir que o canvas seja criado sem erros de dimensão.
3. **Fallback Cinza:** Adicionar tratamento de erro (`catch`) no carregamento de qualquer asset para que o jogo abra mesmo sem som/imagem.

## ✅ Fase 3: Validação (Test Engineer)
1. **Mock de Execução:** Simular a transição Menu -> Seleção -> Jogo.
2. **Verificação de Console:** Limpar todos os warnings e errors do console do desenvolvedor.

---
**Status:** Aguardando Aprovação do Usuário para iniciar a Fase 2.
