"use client";

import {
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Circle,
  Target,
} from "lucide-react";
import type { ScenarioProgress } from "@/src/domain/types";

export function ScenarioObjectivePanel({
  scenario,
  expanded,
  onExpandedChange,
  onOpenScenario,
}: {
  scenario: ScenarioProgress;
  expanded: boolean;
  onExpandedChange(expanded: boolean): void;
  onOpenScenario(): void;
}) {
  const completeCount = scenario.objectives.filter(
    (objective) => objective.complete,
  ).length;
  const hasObjectives = scenario.objectives.length > 0;
  const visibleObjectives = scenario.objectives
    .filter((objective) => !objective.complete)
    .slice(0, 3);
  const nextObjective = visibleObjectives[0] ?? scenario.objectives[0];

  return (
    <aside
      className="merged-objectives"
      data-expanded={expanded ? "true" : "false"}
      data-hud-slot="objectives"
      data-v3-asset-slot={
        expanded ? "hud.frame.objective-panel" : "hud.frame.objective-chip"
      }
      aria-label="Objetivos del escenario"
    >
      <button
        type="button"
        className="merged-objectives__toggle"
        onClick={() => onExpandedChange(!expanded)}
        aria-expanded={expanded}
        aria-controls="merged-objective-list"
      >
        <Target aria-hidden="true" />
        <span>
          <small>Primeros 30 días</small>
          <strong>
            {hasObjectives
              ? `${completeCount}/${scenario.objectives.length} metas`
              : "Escenario activo"}
          </strong>
        </span>
        <em>Día {scenario.daysCompleted + 1}</em>
        {expanded ? (
          <ChevronDown aria-hidden="true" />
        ) : (
          <ChevronUp aria-hidden="true" />
        )}
      </button>
      {expanded ? (
        <div id="merged-objective-list" className="merged-objectives__body">
          {visibleObjectives.length ? (
            <ul>
              {visibleObjectives.map((objective) => (
                <li key={objective.key}>
                  <Circle aria-hidden="true" />
                  <span>
                    <strong>{objective.label}</strong>
                    <small>{objective.detail}</small>
                  </span>
                </li>
              ))}
            </ul>
          ) : hasObjectives ? (
            <p>
              <CheckCircle2 aria-hidden="true" /> Todas las metas están listas.
            </p>
          ) : (
            <p>
              <Circle aria-hidden="true" /> Las metas aparecerán al avanzar el
              turno.
            </p>
          )}
          <button type="button" onClick={onOpenScenario}>
            Ver escenario completo
          </button>
        </div>
      ) : nextObjective ? (
        <button
          type="button"
          className="merged-objectives__next"
          onClick={onOpenScenario}
        >
          <span>{nextObjective.label}</span>
          <small>{nextObjective.detail}</small>
        </button>
      ) : null}
    </aside>
  );
}
