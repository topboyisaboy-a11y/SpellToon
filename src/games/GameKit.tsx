export function GameProgress({ label, value }: { label: string; value: number }) {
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
    </div>
  );
}
