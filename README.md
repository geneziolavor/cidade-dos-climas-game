# 🎮 Cidade dos Climas - Itapipoca

> Jogo educativo de plataforma 2D desenvolvido com **Phaser 3** + **Vite**
> 
> 🌊 Praia | 🌿 Serra | ☀️ Sertão - Explore os 3 climas de Itapipoca e resolva desafios matemáticos!

## 🚀 Demo Online

- **PythonAnywhere**: https://seu-usuario.pythonanywhere.com
- **Vercel**: https://cidade-climas.vercel.app
- **Netlify**: https://cidade-climas.netlify.app

---

## ✨ Melhorias Implementadas

### 🐛 **Correções de Bugs Críticos**
- ✅ Bug do dash (`isDashing` não inicializado) - **CORRIGIDO**
- ✅ Personagem sempre o mesmo (ignora seleção) - **CORRIGIDO**
- ✅ Textura de partícula duplicada - **CORRIGIDO**
- ✅ Sistema de localStorage seguro com tratamento de erros - **IMPLEMENTADO**

### 🎮 **Novas Funcionalidades**
- ✅ **Tutorial Interativo** - Tela de instruções com opção "não mostrar novamente"
- ✅ **Controles Mobile** - Botões touch para jogar em celulares (← → ↑ ⚡)
- ✅ **Checkpoints** - 3 pontos de save intermediários por fase
- ✅ **Sistema de Dash** - Com cooldown visual e som exclusivo
- ✅ **Animação de Morte** - Efeito visual aprimorado (rotação + fade)
- ✅ **Confetti de Vitória** - 50 partículas coloridas ao completar o jogo
- ✅ **AudioService Centralizado** - Sistema de áudio robusto e reutilizável

### 🎨 **Melhorias Visuais**
- ✅ Parallax scrolling modernizado
- ✅ Partículas temáticas por nível
- ✅ Efeitos de "squish" no pulo
- ✅ Flash e shake em ações importantes
- ✅ Glassmorphism em todas as UIs

### 🏗️ **Melhorias Técnicas**
- ✅ Configuração centralizada (`config.js`)
- ✅ Utilitário de storage seguro (`safeStorage`)
- ✅ Código modular e organizado
- ✅ Build otimizado com Vite + Terser
- ✅ Suporte mobile completo (touch + responsive)

---

## 📦 Instalação e Deploy

### 🖥️ **Rodar Localmente**

```bash
# Instalar dependências
npm install

# Rodar em modo de desenvolvimento
npm run dev

# Abrir em: http://localhost:3000
```

### 🌐 **Deploy Online**

#### Opção 1: PythonAnywhere (Requer configuração)
```bash
# Fazer build
npm run build

# Fazer upload da pasta dist/ para PythonAnywhere
# Veja guia completo em: deploy/pythonanywhere/README.md
```

#### Opção 2: Vercel (Recomendado - Mais fácil!)
```bash
# Deploy em 1 comando
npx vercel --prod

# Pronto! URL gerado automaticamente
```

#### Opção 3: Netlify (Drag & Drop)
```bash
npm run build
# Acesse: https://app.netlify.com/drop
# Arraste a pasta dist/
```

#### Opção 4: GitHub Pages
```bash
npm run build
npx gh-pages -d dist

# Acesse: https://seu-usuario.github.io/jogojavascritp
```

---

## 🎮 Como Jogar

### Controles Desktop
| Tecla | Ação |
|-------|------|
| ← → ou A/D | Mover |
| ↑ ou W | Pular (pulo duplo!) |
| SHIFT | Dash (gasta 10 pontos) |

### Controles Mobile
- **Botões na tela**: ⬅️ ➡️ ⬆️ ⚡
- Aparecem automaticamente em dispositivos móveis

### Objetivos
1. 🔑 Coletar 3 chaves espalhadas pela fase
2. 📐 Resolver 3 desafios matemáticos
3. 🚪 Chegar à porta final
4. 🐝 Pular nos inimigos para derrotá-los
5. ❤️ Você tem 3 vidas - use checkpoints!

---

## 🏗️ Estrutura do Projeto

```
jogojavascritp/
├── src/
│   ├── main.js                 # Configuração do Phaser
│   ├── config.js               # Configurações centralizadas
│   ├── scenes/                 # Cenas do jogo
│   │   ├── PreloadScene.js     # Carregamento de assets
│   │   ├── LoginScene.js       # Tela de login
│   │   ├── MenuScene.js        # Menu principal
│   │   ├── LevelSelectScene.js # Seleção de níveis
│   │   ├── TutorialScene.js    # Tutorial interativo
│   │   ├── GameScene.js        # Gameplay principal
│   │   └── QuizScene.js        # Quiz matemático
│   ├── services/               # Serviços
│   │   ├── AudioService.js     # Sistema de áudio
│   │   └── MobileControls.js   # Controles mobile
│   └── utils/
│       └── storage.js          # Utilitário de storage
├── public/
│   └── assets/                 # Assets do jogo (sprites, backgrounds)
├── deploy/                     # Scripts de deploy
│   ├── pythonanywhere/         # Guia e config PythonAnywhere
│   ├── build.sh                # Script de build (Linux/Mac)
│   └── build.bat               # Script de build (Windows)
├── dist/                       # Build output (gerado automaticamente)
├── package.json
└── vite.config.js
```

---

## 🛠️ Tecnologias Utilizadas

- **Phaser 3.80** - Engine de jogos 2D
- **Vite 8** - Build tool ultrarrápida
- **JavaScript ES6+** - Linguagem
- **LocalStorage** - Persistência de dados
- **Terser** - Minificação otimizada

---

## 📊 Progresso de Desenvolvimento

| Tarefa | Status |
|--------|--------|
| Correção de bugs críticos | ✅ Concluído |
| Sistema de configuração | ✅ Concluído |
| Sistema de storage seguro | ✅ Concluído |
| AudioService | ✅ Concluído |
| Tutorial interativo | ✅ Concluído |
| Controles mobile | ✅ Concluído |
| Checkpoints | ✅ Concluído |
| Animação de morte | ✅ Concluído |
| Confetti de vitória | ✅ Concluído |
| Dash com cooldown | ✅ Concluído |
| Deploy PythonAnywhere | ✅ Concluído |
| Build otimizado | ✅ Concluído |

---

## 🎯 Roadmap Futuro

- [ ] Mais tipos de inimigos por nível
- [ ] Power-ups (escudo, velocidade, magnetismo)
- [ ] Timer por fase para desafio
- [ ] Conquistas e badges
- [ ] Música de fundo
- [ ] Modo cooperativo 2 players
- [ ] Mais fases e climas
- [ ] Integração com Firebase para ranking global

---

## 🐛 Troubleshooting

### Jogo não carrega
```bash
# Limpar cache e reinstalar
rm -rf node_modules dist
npm install
npm run build
```

### Erro de áudio
- Verifique se o navegador permite autoplay
- Toggle som no menu (🔊/🔇)

### Mobile não funciona
- Use Chrome/Safari (melhor compatibilidade)
- Recarregue a página

---

## 📝 Licença

Projeto educacional - uso livre para fins de aprendizado.

---

## 👨‍💻 Desenvolvido por

**Equipe CEITEC**  
Jogo educativo para ensino de matemática e geografia  
Focado nos climas de Itapipoca (Praia, Sertão, Serra)

---

## 📞 Suporte

- **Issues**: Abra uma issue no GitHub
- **Email**: suporte@ceitec.com
- **Docs**: Veja documentação em `deploy/pythonanywhere/README.md`

---

<div align="center">

**🎮 Pronto para jogar?** Execute `npm run dev` e divirta-se!

[⬆️ Voltar ao topo](#-cidade-dos-climas---itapipoca)

</div>
