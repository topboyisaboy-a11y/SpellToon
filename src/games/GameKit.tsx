import { useEffect, useRef, type ReactNode } from 'react';

/** The little sand island that every picture in a game sits on. */
export function IslandArt({ children }: { children: ReactNode }) {
  return (
    <div className="game-art">
      <div className="game-island">{children}</div>
    </div>
  );
}

export function FruitPicture({ fruit }: { fruit: { emoji: string; name: string; localName: string } }) {
  return (
    <>
      <span className="game-emoji" aria-hidden="true">{fruit.emoji}</span>
      <strong>{fruit.name}</strong>
      <small>{fruit.localName}</small>
    </>
  );
}

export function GameProgress({ label, value, score }: { label: string; value: number; score?: number }) {
  return (
    <div className="game-progress">
      <span>{label}</span>
      <div
        className="game-progress-track"
        role="progressbar"
        aria-label={label}
        aria-valuenow={Math.round(value * 100)}
      >
        <div style={{ width: `${value * 100}%` }} />
      </div>
      {score !== undefined && <span aria-label={`Score ${score}`}>⭐ {score}</span>}
    </div>
  );
}

interface QuizBoardProps {
  /** What is being counted, such as "Animal" in "Animal 2 of 8". */
  noun: string;
  index: number;
  total: number;
  score: number;
  tabs?: ReactNode;
  art: ReactNode;
  title: string;
  prompt?: string;
  hint?: string;
  options: string[];
  /** Something to show before an option's text, such as a colour swatch. */
  optionArt?: (option: string) => ReactNode;
  selected: string[];
  correct: string[];
  checked: boolean;
  onChoose: (option: string) => void;
  onCheck: () => void;
  onNext: () => void;
  onPrevious?: () => void;
  checkLabel?: string;
  nextLabel: string;
  feedbackTitle: string;
  /** Shown under the feedback title once the answer is checked. */
  children: ReactNode;
}

export function QuizBoard(props: QuizBoardProps) {
  const { index, total, selected, correct, checked } = props;
  const checkedAt = useRef(0);
  const ask = useRef<HTMLElement>(null);

  // on small screens the feedback can push the right answer out of view
  useEffect(() => {
    const box = ask.current;
    const answer = checked && box?.querySelector('.is-correct');
    if (!box || !answer) return;
    const hidden = answer.getBoundingClientRect().bottom + 8 - box.getBoundingClientRect().bottom;
    if (hidden > 0) box.scrollTop += hidden;
  }, [checked, index]);

  const right = selected.length === correct.length && selected.every((option) => correct.includes(option));

  function press() {
    if (!checked) {
      checkedAt.current = performance.now();
      props.onCheck();
    } else if (performance.now() - checkedAt.current > 500) {
      // a double tap on "Check" must not skip past the answer
      props.onNext();
    }
  }

  return (
    <div className="quiz">
      <GameProgress label={`${props.noun} ${index + 1} of ${total}`} value={(index + 1) / total} score={props.score} />
      {props.tabs}

      <IslandArt key={`art-${index}-${props.title}`}>{props.art}</IslandArt>

      <section ref={ask} className="quiz-ask" key={`ask-${index}-${props.title}`}>
        <h2>{props.title}</h2>
        {props.prompt && <p className="quiz-prompt">{props.prompt}</p>}
        {props.hint && <p className="quiz-hint">{props.hint}</p>}

        <div className="game-options">
          {props.options.map((option) => {
            const chosen = selected.includes(option);
            const answer = checked && correct.includes(option);
            const wrong = checked && chosen && !answer;
            return (
              <button
                type="button"
                key={option}
                className={`game-option${chosen ? ' is-selected' : ''}${answer ? ' is-correct' : ''}${wrong ? ' is-wrong' : ''}`}
                aria-pressed={chosen}
                disabled={checked}
                onClick={() => props.onChoose(option)}
              >
                {props.optionArt?.(option)}
                <span>{option}</span>
                {answer && <span aria-label="right answer">✓</span>}
                {wrong && <span aria-label="not this one">✕</span>}
              </button>
            );
          })}
        </div>
      </section>

      <div className="game-dock">
        <div aria-live="polite">
          {checked && (
            <div className={`game-feedback${right ? ' is-right' : ''}`}>
              <strong>{props.feedbackTitle}</strong>
              {props.children}
            </div>
          )}
        </div>
        <div className="game-actions">
          {props.onPrevious && index > 0 && (
            <button type="button" className="game-button is-quiet" onClick={props.onPrevious}>
              Previous
            </button>
          )}
          <button type="button" className="game-button" disabled={!checked && selected.length === 0} onClick={press}>
            {checked ? props.nextLabel : props.checkLabel ?? 'Check answer'}
          </button>
        </div>
      </div>
    </div>
  );
}

interface GameResultProps {
  emoji: string;
  title: string;
  score?: number;
  total?: number;
  children: ReactNode;
  againLabel: string;
  onAgain: () => void;
  exitLabel?: string;
  onExit?: () => void;
}

export function GameResult(props: GameResultProps) {
  return (
    <section className="game-result">
      <IslandArt>
        <span className="game-emoji" aria-hidden="true">{props.emoji}</span>
      </IslandArt>
      <h2>{props.title}</h2>
      {props.total !== undefined && (
        <p className="game-score">⭐ {props.score} out of {props.total}</p>
      )}
      <div className="game-result-text">{props.children}</div>
      <div className="game-actions">
        <button type="button" className="game-button" onClick={props.onAgain}>{props.againLabel}</button>
        {props.onExit && (
          <button type="button" className="game-button is-quiet" onClick={props.onExit}>{props.exitLabel}</button>
        )}
      </div>
    </section>
  );
}
