import Phaser from 'phaser';
import { BaseGameScene } from '../../shell/game/BaseGameScene';
import { chime, buzz, speak } from '../../shell/audio/feedback';
import { FONT, INK, INK_NUM, glyphText } from '../../shell/ui/theme';
import { FRUITS, type Fruit } from './fruitData';

type QuestionType =
  | 'identify'
  | 'colour'
  | 'inside'
  | 'shape'
  | 'grows'
  | 'count';

interface FruitQuestion {
  type: QuestionType;
  fruit: Fruit;
  answer: string;
  options: string[];
}

export class FruitAdventureScene extends BaseGameScene {
  private correctCount = 0;
  private inputLocked = false;
  private cards: Phaser.GameObjects.Container[] = [];

  constructor() {
    super('FruitAdventure');
  }

  protected buildLayout(): void {
    this.inputLocked = false;

    const W = this.scale.width;
    const H = this.scale.height;
    const min = Math.min(W, H);

    const question = this.createQuestion();

    this.addTitle(this.getQuestionText(question.type));
    this.drawIsland(W, H);

    if (question.type === 'count') {
      this.showCountedFruits(question, W, H, min);
    } else {
      glyphText(
        this,
        W / 2,
        H * 0.36,
        question.fruit.emoji,
        Math.round(Math.min(min * 0.27, H * 0.2)),
      );

      if (question.type !== 'identify') {
        this.add.text(
          W / 2,
          H * 0.505,
          question.fruit.name,
          {
            fontFamily: FONT,
            fontSize: `${Math.round(Math.max(18, min * 0.045))}px`,
            color: INK,
            fontStyle: '800',
          },
        ).setOrigin(0.5);
      }
    }

    this.showOptions(question, W, H, min);
  }

  /** The same sand island, foam and shallows as the rest of the app. */
  private drawIsland(W: number, H: number): void {
    const ry = H * 0.2;
    const rx = Math.min(W * 0.4, ry * 1.9);
    const g = this.add.graphics();
    for (const [grow, color] of [[26, 0x7fe3ea], [15, 0xa9f3ee], [7, 0xffffff], [0, 0xffe9b8]]) {
      g.fillStyle(color, 1);
      g.fillEllipse(W / 2, H * 0.39, (rx + grow) * 2, (ry + grow * 0.8) * 2, 64);
    }
  }

  private showCountedFruits(
    question: FruitQuestion,
    W: number,
    H: number,
    min: number,
  ): void {
    const amount = Number(question.answer);
    const spacing = Math.min(min * 0.17, W * 0.7 / amount);
    const startX = W / 2 - ((amount - 1) * spacing) / 2;
    const size = Math.round(Math.min(min * 0.14, spacing * 0.85));

    for (let i = 0; i < amount; i++) {
      glyphText(
        this,
        startX + i * spacing,
        H * 0.39,
        question.fruit.emoji,
        size,
      );
    }
  }

  private createQuestion(): FruitQuestion {
    const types: QuestionType[] = [
      'identify',
      'colour',
      'inside',
      'shape',
      'grows',
      'count',
    ];

    const type = types[Math.floor(Math.random() * types.length)];
    const fruit = FRUITS[Math.floor(Math.random() * FRUITS.length)];

    let answer = '';
    let pool: string[] = [];

    switch (type) {
      case 'identify':
        answer = fruit.name;
        pool = FRUITS.map(item => item.name);
        break;

      case 'colour':
        answer = this.pickColour(fruit.outsideColor);
        pool = ['Green', 'Yellow', 'Red', 'Orange', 'Brown', 'Purple'];
        break;

      case 'inside':
        answer = this.pickColour(fruit.insideColor);
        pool = ['White', 'Yellow', 'Orange', 'Pink', 'Red', 'Cream'];
        break;

      case 'shape':
        answer = fruit.shape;
        pool = [
          'Round',
          'Oval',
          'Long and curved',
          'Pear-shaped',
          'Curved pod',
        ];
        break;

      case 'grows':
        answer = fruit.growsOn;
        pool = [
          'A tree',
          'A palm tree',
          'A low plant',
          'A vine on the ground',
          'A pawpaw plant',
        ];
        break;

      case 'count':
        answer = String(2 + Math.floor(Math.random() * 4));
        pool = ['1', '2', '3', '4', '5'];
        break;
    }

    return {
      type,
      fruit,
      answer,
      options: this.makeOptions(pool, answer),
    };
  }

  private pickColour(colours: string): string {
    const choices = colours
      .split(/,|\s+or\s+/i)
      .map(value => value.trim())
      .filter(Boolean);

    return choices[Math.floor(Math.random() * choices.length)];
  }

  private makeOptions(pool: string[], answer: string): string[] {
    const distractors = this.shuffle(
      [...new Set(pool)].filter(option => option !== answer),
    ).slice(0, 3);

    return this.shuffle([...distractors, answer]);
  }

  private getQuestionText(type: QuestionType): string {
    const questions: Record<QuestionType, string> = {
      identify: 'What fruit is this?',
      colour: 'What colour is the outside?',
      inside: 'What colour is inside?',
      shape: 'What shape is the fruit?',
      grows: 'Where does this fruit grow?',
      count: 'How many fruits can you see?',
    };

    return questions[type];
  }

  private showOptions(
    question: FruitQuestion,
    W: number,
    H: number,
    min: number,
  ): void {
    const columns = 2;
    const cardW = Math.min(W * 0.43, 420);
    const cardH = Math.min(H * 0.115, 72);
    const gapX = Math.min(W * 0.04, 20);
    const gapY = H * 0.03;
    const startY = H * 0.75;

    this.cards = [];
    question.options.forEach((option, index) => {
      const col = index % columns;
      const row = Math.floor(index / columns);

      const x =
        W / 2 +
        (col === 0 ? -1 : 1) * (cardW + gapX) / 2;

      const y = startY + row * (cardH + gapY);

      const card = this.add.container(x, y);

      const bg = this.add.graphics();
      const box = [-cardW / 2, -cardH / 2, cardW, cardH, 18] as const;
      bg.fillStyle(INK_NUM, 1);
      bg.fillRoundedRect(box[0], box[1] + 4, cardW, cardH, 18);
      bg.fillStyle(0xffffff, 1);
      bg.fillRoundedRect(...box);
      bg.lineStyle(3, INK_NUM, 1);
      bg.strokeRoundedRect(...box);

      const label = this.add.text(0, 0, option, {
        fontFamily: FONT,
        fontSize: `${Math.round(Phaser.Math.Clamp(min * 0.036, 17, 24))}px`,
        color: INK,
        fontStyle: '800',
        align: 'center',
        wordWrap: { width: cardW * 0.85 },
      }).setOrigin(0.5);

      card.add([bg, label]);
      card.setSize(cardW, cardH);
      this.cards.push(card);
      card.setInteractive({ useHandCursor: true });

      card.on('pointerover', () => {
        if (!this.inputLocked) card.setScale(1.04);
      });

      card.on('pointerout', () => card.setScale(1));

      card.on('pointerdown', () => {
        this.handleAnswer(card, option, question);
      });
    });
  }

  private handleAnswer(
    card: Phaser.GameObjects.Container,
    selected: string,
    question: FruitQuestion,
  ): void {
    if (this.inputLocked) return;

    if (selected === question.answer) {
      this.inputLocked = true;

      chime();
      speak(selected);
      this.pop(card);

      // the right answer takes centre stage and makes room for the fact
      for (const other of this.cards) other.setVisible(other === card);
      card.setPosition(this.scale.width / 2, this.scale.height * 0.73);

      this.add.text(
        this.scale.width / 2,
        this.scale.height * 0.88,
        question.fruit.fact,
        {
          fontFamily: FONT,
          fontSize: `${Math.round(Phaser.Math.Clamp(
            Math.min(this.scale.width, this.scale.height) * 0.04,
            17,
            26,
          ))}px`,
          color: INK,
          fontStyle: '800',
          align: 'center',
          wordWrap: { width: this.scale.width * 0.85 },
        },
      ).setOrigin(0.5);

      this.correctCount++;

      if (this.correctCount % 5 === 0) {
        this.time.delayedCall(1800, () => {
          this.celebrate(['🥭', '🍍', '🍉', '⭐', '🎉']);
        });
      } else {
        this.time.delayedCall(1800, () => this.rebuild());
      }
    } else {
      buzz();
      this.wiggle(card);
    }
  }
}
