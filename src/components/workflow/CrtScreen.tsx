import type { ReactNode } from 'react';

interface CrtScreenProps {
  stageNumber: string;
  stageLabel: string;
  stageDescription?: string;
  children: ReactNode;
  className?: string;
}

export function CrtScreen({
  stageNumber,
  stageLabel,
  stageDescription,
  children,
  className,
}: CrtScreenProps) {
  return (
    <div className={`crt-screen${className ? ` ${className}` : ''}`}>
      <div className="crt-stage-badge" aria-label={`Stage ${stageNumber}: ${stageLabel}`}>
        <span className="crt-stage-badge__num">{stageNumber}</span>
        <span className="crt-stage-badge__sep" aria-hidden="true">
          /
        </span>
        <span className="crt-stage-badge__label">{stageLabel}</span>
      </div>

      <div className="crt-content">{children}</div>
      {stageDescription ? (
        <p className="crt-stage-note">{stageDescription}</p>
      ) : null}
      <div className="crt-scanlines" aria-hidden="true" />
      <div className="crt-noise" aria-hidden="true" />
      <div className="crt-vignette" aria-hidden="true" />
    </div>
  );
}
