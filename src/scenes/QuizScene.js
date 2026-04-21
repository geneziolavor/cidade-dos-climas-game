import Phaser from 'phaser';

export class QuizScene extends Phaser.Scene {
    constructor() {
        super('QuizScene');
    }

    init(data) {
        this.level = data.level || 1;
        this.onCorrect = data.onCorrect;
        this.onWrong = data.onWrong;
        this.currentQuestion = this.generateQuestion();
    }

    generateQuestion() {
        const ops = ['+', '-', '×'];
        const op = ops[Phaser.Math.Between(0, ops.length - 1)];
        let a, b, answer, question;

        if (op === '+') {
            a = Phaser.Math.Between(5, 15);
            b = Phaser.Math.Between(5, 15);
            answer = a + b;
            question = `${a} + ${b}`;
        } else if (op === '-') {
            a = Phaser.Math.Between(20, 40);
            b = Phaser.Math.Between(5, 15);
            answer = a - b;
            question = `${a} - ${b}`;
        } else {
            a = Phaser.Math.Between(2, 9);
            b = Phaser.Math.Between(2, 9);
            answer = a * b;
            question = `${a} × ${b}`;
        }

        let options = [answer];
        while(options.length < 3) {
            let fake = answer + Phaser.Math.Between(-5, 5);
            if (fake !== answer && fake > 0 && !options.includes(fake)) options.push(fake);
        }
        return { question, answer, options: Phaser.Utils.Array.Shuffle(options) };
    }

    create() {
        const W = this.scale.width;
        const H = this.scale.height;

        this.add.rectangle(W/2, H/2, W, H, 0x000000, 0.6);

        // Painel Flutuante (Estilo Mockup Imagem 3/4)
        const panel = this.add.container(W/2, H/2 - 50);
        
        const g = this.add.graphics();
        g.fillStyle(0x020617, 0.9);
        g.lineStyle(3, 0x00f2ff, 1);
        g.fillRoundedRect(-250, -100, 500, 250, 20);
        g.strokeRoundedRect(-250, -100, 500, 250, 20);

        const qText = this.add.text(0, -20, `${this.currentQuestion.question} = ?`, {
            fontFamily: 'Orbitron', fontSize: '64px', fontWeight: '900', fill: '#fff'
        }).setOrigin(0.5);

        panel.add([g, qText]);

        // Opções de Resposta
        this.currentQuestion.options.forEach((opt, i) => {
            const x = W/2 + (i - 1) * 160;
            const y = H/2 + 100;
            const colors = [0x22c55e, 0x5b21b6, 0xef4444];
            this.createAnswerButton(x, y, opt, colors[i]);
        });

        // Rodapé de Dica
        this.add.text(W/2, H - 40, '⬅️ VOCÊ PODE BATER DE QUALQUER LADO! ➡️', {
            fontFamily: 'Orbitron', fontSize: '16px', fontWeight: '700', fill: '#00f2ff'
        }).setOrigin(0.5).setAlpha(0.8);
    }

    createAnswerButton(x, y, value, color) {
        const container = this.add.container(x, y);
        const g = this.add.graphics();
        g.fillStyle(color, 0.9);
        g.lineStyle(2, 0xffffff, 0.5);
        g.fillRoundedRect(-60, -35, 120, 70, 10);
        g.strokeRoundedRect(-60, -35, 120, 70, 10);

        const txt = this.add.text(0, 0, value.toString(), {
            fontFamily: 'Orbitron', fontSize: '32px', fontWeight: '900', fill: '#fff'
        }).setOrigin(0.5);

        container.add([g, txt]);
        container.setSize(120, 70).setInteractive({ useHandCursor: true });
        
        container.on('pointerdown', () => this.handleResult(value === this.currentQuestion.answer));
    }

    handleResult(isCorrect) {
        const W = this.scale.width;
        const H = this.scale.height;
        
        const feedback = this.add.container(W/2, H/2 + 250);
        const g = this.add.graphics();
        const color = isCorrect ? 0x22c55e : 0xef4444;
        
        g.fillStyle(color, 0.9);
        g.fillRoundedRect(-200, -40, 400, 80, 15);
        g.lineStyle(3, 0xffffff, 0.6);
        g.strokeRoundedRect(-200, -40, 400, 80, 15);
        
        const txt = this.add.text(0, 0, isCorrect ? '✔️ CORRETO!' : '❌ ERRADO!', {
            fontFamily: 'Orbitron', fontSize: '32px', fontWeight: '900', fill: '#fff'
        }).setOrigin(0.5);
        
        feedback.add([g, txt]);
        feedback.setScale(0);
        this.tweens.add({ targets: feedback, scale: 1, duration: 300, ease: 'Back.easeOut' });

        if (!isCorrect) {
            const hint = this.add.text(W/2, H/2 + 340, `DICA: ${this.currentQuestion.question} = ${this.currentQuestion.answer}`, {
                fontFamily: 'sans-serif', fontSize: '18px', fill: '#fff', backgroundColor: '#000', padding: 5
            }).setOrigin(0.5);
        }

        this.time.delayedCall(1500, () => {
            if (isCorrect) {
                if (this.onCorrect) this.onCorrect();
            } else {
                if (this.onWrong) this.onWrong();
            }
            this.scene.stop();
        });
    }
}