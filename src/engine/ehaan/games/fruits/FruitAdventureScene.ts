
import { BaseGameScene } from '../../shell/game/BaseGameScene';
import { chime, buzz, speak } from '../../shell/audio/feedback';
import { FONT, TEXT_DARK, glyphText } from '../../shell/ui/theme';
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

  constructor() {
    super('FruitAdventure');
  }

  protected buildLayout(): void {
    this.inputLocked = false;

    const W = this.scale.width;
    const H = this.scale.height;
    const min = Math.min(W, H);

    this.addTitle('African Fruits Adventure');

    const question = this.createQuestion();

    this.add.text(
      W / 2,
      H * 0.16,
      this.getQuestionText(question.type),
      {
        fontFamily: FONT,
        fontSize: `${Math.round(min * 0.045)}px`,
        color: TEXT_DARK,
        fontStyle: '700',
        align: 'center',
        wordWrap: { width: W * 0.9 },
      },
    ).setOrigin(0.5);

    if (question.type === 'count') {
      this.showCountedFruits(question, W, H, min);
    } else {
      glyphText(
        this,
        W / 2,
        H * 0.37,
        question.fruit.emoji,
        Math.round(min * 0.23),
      );

      if (question.type !== 'identify') {
        this.add.text(
          W / 2,
          H * 0.53,
          question.fruit.name,
          {
            fontFamily: FONT,
            fontSize: `${Math.round(min * 0.04)}px`,
            color: TEXT_DARK,
            fontStyle: '700',
          },
        ).setOrigin(0.5);
      }
    }

    this.showOptions(question, W, H, min);
  }

  private showCountedFruits(
    question: FruitQuestion,
    W: number,
    H: number,
    min: number,
  ): void {
    const amount = Number(question.answer);
    const spacing = Math.min(min * 0.17, W * 0.78 / amount);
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
    const cardW = W * 0.39;
    const cardH = Math.min(H * 0.105, min * 0.15);
    const gapX = W * 0.055;
    const gapY = H * 0.025;
    const startY = H * 0.68;

    question.options.forEach((option, index) => {
      const col = index % columns;
      const row = Math.floor(index / columns);

      const x =
        W / 2 +
        (col === 0 ? -1 : 1) * (cardW + gapX) / 2;

      const y = startY + row * (cardH + gapY);

      const card = this.add.container(x, y);

      const bg = this.add.graphics();
      bg.fillStyle(0xffffff, 1);
      bg.fillRoundedRect(
        -cardW / 2,
        -cardH / 2,
        cardW,
        cardH,
        18,
      );

      bg.lineStyle(4, 0xffd6b0, 1);
      bg.strokeRoundedRect(
        -cardW / 2,
        -cardH / 2,
        cardW,
        cardH,
        18,
      );

      const label = this.add.text(0, 0, option, {
        fontFamily: FONT,
        fontSize: `${Math.round(min * 0.033)}px`,
        color: TEXT_DARK,
        fontStyle: '700',
        align: 'center',
        wordWrap: { width: cardW * 0.85 },
      }).setOrigin(0.5);

      card.add([bg, label]);
      card.setSize(cardW, cardH);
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

      this.add.text(
        this.scale.width / 2,
        this.scale.height * 0.53,
        question.fruit.fact,
        {
          fontFamily: FONT,
          fontSize: `${Math.round(Math.min(
            this.scale.width,
            this.scale.height,
          ) * 0.035)}px`,
          color: '#009e73',
          fontStyle: '700',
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
