import type { ReactNode } from 'react';

interface CrtScreenProps {
  stageNumber: string;
  stageLabel: string;
  children: ReactNode;
  className?: string;
}

export function CrtScreen({
  stageNumber,
  stageLabel,
  children,
  className,
}: CrtScreenProps) {
  return (
    <div className={`crt-shell${className ? ` ${className}` : ''}`}>
      <div className="crt-topbar">
        <div className="crt-dots" aria-hidden="true">
          <span className="crt-dot" />
          <span className="crt-dot" />
          <span className="crt-dot" />
        </div>
        <span className="crt-stage-badge">
          <span className="crt-stage-badge__num">{stageNumber}</span>
          <span className="crt-stage-badge__sep" aria-hidden="true">
            /
          </span>
          <span className="crt-stage-badge__label">{stageLabel}</span>
        </span>
      </div>

      <div className="crt-viewport">
        <div className="crt-content">{children}</div>
        <div className="crt-scanlines" aria-hidden="true" />
        <div className="crt-noise" aria-hidden="true" />
        <div className="crt-vignette" aria-hidden="true" />
      </div>
    </div>
  );
}
