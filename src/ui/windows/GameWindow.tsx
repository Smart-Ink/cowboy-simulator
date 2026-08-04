"use client";

import {
  forwardRef,
  type ButtonHTMLAttributes,
  type HTMLAttributes,
  type SelectHTMLAttributes,
  type ReactNode,
  useEffect,
  useId,
  useRef,
} from "react";
import { Maximize2, Minimize2, SlidersHorizontal, X } from "lucide-react";

export function GameWindow({
  title,
  eyebrow,
  children,
  onClose,
  className = "",
  blocking = true,
  expanded = false,
  onExpandedChange,
}: {
  title: string;
  eyebrow?: string;
  children: ReactNode;
  onClose(): void;
  className?: string;
  blocking?: boolean;
  expanded?: boolean;
  onExpandedChange?(expanded: boolean): void;
}) {
  const surface = useRef<HTMLElement>(null);
  const titleId = useId();
  useEffect(() => {
    const opener =
      document.activeElement instanceof HTMLElement
        ? document.activeElement
        : null;
    surface.current?.focus({ preventScroll: true });
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;
      event.preventDefault();
      onClose();
    };
    window.addEventListener("keydown", closeOnEscape);
    return () => {
      window.removeEventListener("keydown", closeOnEscape);
      opener?.focus({ preventScroll: true });
    };
  }, [onClose]);

  return (
    <section
      ref={surface}
      className={`v3-game-window ${className}`.trim()}
      role="dialog"
      aria-modal={blocking}
      aria-labelledby={titleId}
      data-blocking={blocking ? "true" : "false"}
      data-expanded={expanded ? "true" : "false"}
      data-hud-slot={blocking ? undefined : "overlay"}
      data-v3-asset-slot="ui.frame.primary-overlay"
      data-testid="v3-management-window"
      tabIndex={-1}
    >
      <GameWindowHeader>
        <span>
          {eyebrow ? <small>{eyebrow}</small> : null}
          <strong id={titleId}>{title}</strong>
        </span>
        <span className="v3-game-window__actions">
          {onExpandedChange ? (
            <GameIconButton
              onClick={() => onExpandedChange(!expanded)}
              aria-label={expanded ? `Contraer ${title}` : `Ampliar ${title}`}
              aria-pressed={expanded}
            >
              {expanded ? (
                <Minimize2 aria-hidden="true" />
              ) : (
                <Maximize2 aria-hidden="true" />
              )}
            </GameIconButton>
          ) : null}
          <GameIconButton onClick={onClose} aria-label={`Cerrar ${title}`}>
            <X aria-hidden="true" />
          </GameIconButton>
        </span>
      </GameWindowHeader>
      <div className="v3-game-window__content">{children}</div>
    </section>
  );
}

export function GameModal({
  title,
  children,
  onClose,
}: {
  title: string;
  children: ReactNode;
  onClose(): void;
}) {
  return (
    <div className="v3-modal-backdrop" role="presentation">
      <GameWindow
        title={title}
        className="v3-game-window--modal"
        onClose={onClose}
      >
        {children}
      </GameWindow>
    </div>
  );
}

export const GameButton = forwardRef<
  HTMLButtonElement,
  ButtonHTMLAttributes<HTMLButtonElement> & {
    tone?: "primary" | "secondary" | "danger";
  }
>(function GameButton({ className = "", tone = "secondary", ...props }, ref) {
  return (
    <button
      ref={ref}
      className={`v3-game-button v3-game-button--${tone} ${className}`.trim()}
      data-v3-asset-slot={`ui.button.${tone}.normal`}
      {...props}
    />
  );
});

export function GameTab({
  active,
  className = "",
  ...props
}: ButtonHTMLAttributes<HTMLButtonElement> & { active: boolean }) {
  return (
    <button
      type="button"
      className={`v3-game-tab ${active ? "is-active" : ""} ${className}`.trim()}
      aria-current={active ? "page" : undefined}
      data-v3-asset-slot={active ? "ui.tab.active" : "ui.tab.normal"}
      {...props}
    />
  );
}

export function ResourceBadge({
  label,
  value,
  icon,
  tone = "normal",
  onClick,
  className = "",
}: {
  label: string;
  value: string;
  icon: ReactNode;
  tone?: "normal" | "warning" | "critical";
  onClick?(): void;
  className?: string;
}) {
  const content = (
    <>
      <span className="v3-resource-badge__icon">{icon}</span>
      <span>
        <small>{label}</small>
        <strong>{value}</strong>
      </span>
    </>
  );
  return onClick ? (
    <button
      type="button"
      className={`v3-resource-badge v3-resource-badge--${tone} ${className}`.trim()}
      data-v3-asset-slot="ui.badge.resource"
      onClick={onClick}
    >
      {content}
    </button>
  ) : (
    <div
      className={`v3-resource-badge v3-resource-badge--${tone} ${className}`.trim()}
      data-v3-asset-slot="ui.badge.resource"
    >
      {content}
    </div>
  );
}

export function StatusChip({
  tone = "neutral",
  children,
  ...props
}: HTMLAttributes<HTMLSpanElement> & {
  tone?: "neutral" | "simulation" | "real" | "success" | "warning";
}) {
  return (
    <span
      className={`v3-status-chip v3-status-chip--${tone}`}
      data-v3-asset-slot="ui.badge.status"
      {...props}
    >
      {children}
    </span>
  );
}

export function ProgressBar({
  value,
  label,
  dangerHigh = false,
}: {
  value: number;
  label: string;
  dangerHigh?: boolean;
}) {
  const clamped = Math.max(0, Math.min(100, value));
  const tone = dangerHigh
    ? clamped >= 70
      ? "danger"
      : clamped >= 45
        ? "warning"
        : "good"
    : clamped < 35
      ? "danger"
      : clamped < 60
        ? "warning"
        : "good";
  return (
    <span
      className="v3-progress"
      role="progressbar"
      aria-label={label}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={Math.round(clamped)}
      data-v3-asset-slot="ui.progress.standard"
    >
      <i
        className={`v3-progress__fill v3-progress__fill--${tone}`}
        style={{ width: `${Math.max(2, clamped)}%` }}
      />
    </span>
  );
}

export function TooltipFrame({
  children,
  ...props
}: HTMLAttributes<HTMLSpanElement>) {
  return (
    <span className="v3-tooltip-frame" role="tooltip" {...props}>
      {children}
    </span>
  );
}

export function ContextActionButton({
  reason,
  children,
  ...props
}: ButtonHTMLAttributes<HTMLButtonElement> & { reason?: string }) {
  return (
    <span className="v3-context-action">
      <GameButton {...props}>{children}</GameButton>
      {props.disabled && reason ? <TooltipFrame>{reason}</TooltipFrame> : null}
    </span>
  );
}

export function NotificationFrame({
  tone,
  children,
  ...props
}: HTMLAttributes<HTMLDivElement> & {
  tone: "success" | "error" | "info";
}) {
  return (
    <div
      className={`v3-notification v3-notification--${tone}`}
      role="status"
      data-v3-asset-slot={`ui.notification.${tone === "error" ? "warning" : tone}`}
      {...props}
    >
      {children}
    </div>
  );
}

export function GameSurface({
  className = "",
  ...props
}: HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={`v32-game-surface ${className}`.trim()}
      data-v3-asset-slot="ui.frame.secondary-overlay"
      {...props}
    />
  );
}

export function GameWindowHeader({
  className = "",
  ...props
}: HTMLAttributes<HTMLElement>) {
  return (
    <header
      className={`v3-game-window__header v32-game-window-header ${className}`.trim()}
      data-v3-asset-slot="ui.frame.window-header"
      {...props}
    />
  );
}

export function GameSection({
  className = "",
  ...props
}: HTMLAttributes<HTMLElement>) {
  return (
    <section
      className={`v32-game-section ${className}`.trim()}
      data-v3-asset-slot="ui.frame.game-section"
      {...props}
    />
  );
}

export function GameToolbar({
  className = "",
  ...props
}: HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={`v32-game-toolbar ${className}`.trim()}
      data-v3-asset-slot="ui.frame.game-toolbar"
      {...props}
    />
  );
}

export function GameFilterPopover({
  summary = "Filtros",
  children,
  className = "",
}: {
  summary?: string;
  children: ReactNode;
  className?: string;
}) {
  return (
    <details
      className={`v32-filter-popover ${className}`.trim()}
      data-v3-asset-slot="ui.frame.filter-popover"
    >
      <summary>
        <SlidersHorizontal aria-hidden="true" />
        {summary}
      </summary>
      {children}
    </details>
  );
}

export function GameListRow({
  className = "",
  ...props
}: HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={`v32-game-list-row ${className}`.trim()}
      data-v3-asset-slot="ui.frame.list-row"
      {...props}
    />
  );
}

export function GameDataChip({
  className = "",
  ...props
}: HTMLAttributes<HTMLSpanElement>) {
  return (
    <span
      className={`v32-data-chip ${className}`.trim()}
      data-v3-asset-slot="ui.badge.status"
      {...props}
    />
  );
}

export const GamePrimaryButton = forwardRef<
  HTMLButtonElement,
  ButtonHTMLAttributes<HTMLButtonElement>
>(function GamePrimaryButton({ className = "", ...props }, ref) {
  return (
    <GameButton
      ref={ref}
      tone="primary"
      className={`v32-primary-button ${className}`.trim()}
      {...props}
    />
  );
});

export const GameSecondaryButton = forwardRef<
  HTMLButtonElement,
  ButtonHTMLAttributes<HTMLButtonElement>
>(function GameSecondaryButton({ className = "", ...props }, ref) {
  return (
    <GameButton
      ref={ref}
      tone="secondary"
      className={`v32-secondary-button ${className}`.trim()}
      {...props}
    />
  );
});

export const GameDangerButton = forwardRef<
  HTMLButtonElement,
  ButtonHTMLAttributes<HTMLButtonElement>
>(function GameDangerButton({ className = "", ...props }, ref) {
  return (
    <GameButton
      ref={ref}
      tone="danger"
      className={`v32-danger-button ${className}`.trim()}
      {...props}
    />
  );
});

export const GameIconButton = forwardRef<
  HTMLButtonElement,
  ButtonHTMLAttributes<HTMLButtonElement>
>(function GameIconButton({ className = "", type = "button", ...props }, ref) {
  return (
    <button
      ref={ref}
      type={type}
      className={`v3-icon-button v32-icon-button ${className}`.trim()}
      data-v3-asset-slot="ui.button.icon.normal"
      {...props}
    />
  );
});

export function GameProgress(props: Parameters<typeof ProgressBar>[0]) {
  return <ProgressBar {...props} />;
}

export function GameModalActions({
  className = "",
  ...props
}: HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={`v32-modal-actions ${className}`.trim()}
      data-v3-asset-slot="ui.frame.modal-actions"
      {...props}
    />
  );
}

export function GameSelect({
  className = "",
  ...props
}: SelectHTMLAttributes<HTMLSelectElement>) {
  return (
    <select
      className={`v32-game-select ${className}`.trim()}
      data-v3-asset-slot="ui.frame.select"
      {...props}
    />
  );
}
