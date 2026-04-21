# Plano de Estabilização Final: Cidade dos Climas

## 🔴 Diagnóstico de Falha Crítica
1. **Travamento de Tela:** Ocorre na transição para o `GameScene` devido a conflitos de áudio e referências de física não inicializadas.
2. **Personagem Imóvel:** A lógica de `acceleration` vs `drag` que configurei está muito pesada ou não está detectando as teclas corretamente devido à padronização dos inputs.

## 🛠️ Fase 1: Motor e Física (Agente Debugger)
- **Reverter para Velocidade Direta:** Em vez de `acceleration` (aceleração), usaremos `velocity` direta para garantir que o herói responda instantaneamente ao clique do usuário.
- **Detector de Teclado Seguro:** Simplificar a captura de teclas para usar apenas um método padrão, evitando o erro de "tecla não definida".

## 🎨 Fase 2: Visual e Transição (Agente Frontend)
- **Asset Fallback:** Gerar o Herói Procedural ANTES de qualquer transição para evitar a tela preta.
- **Transição "Flash":** Remover delays desnecessários entre as telas.

## 🏁 Fase 3: Validação
- Testar cada tecla (Seta Esquerda, Seta Direita, Cima, Espaço).
- Garantir que o HP e as Chaves apareçam no HUD.

---
**Status:** Aguardando Aprovação para iniciar a Implementação Total agora.
