import "@testing-library/jest-dom/vitest";
import {
  act,
  cleanup,
  fireEvent,
  render,
  screen,
  within,
} from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { createInitialGameState } from "@/src/data/seed";
import { useGameStore } from "@/src/state/game-store";

vi.mock("@/src/scene/RanchScene", () => ({
  RanchScene: ({ inputLocked }: { inputLocked?: boolean }) => (
    <div
      data-testid="mock-ranch-scene"
      data-input-locked={inputLocked ? "true" : "false"}
    />
  ),
}));

vi.mock("@/src/state/audio-controller", () => ({
  useAudioController: () => ({ play: vi.fn(), unlocked: false }),
}));

import GameApp from "@/src/components/GameApp";

describe("V3 persistent shell", () => {
  afterEach(() => cleanup());

  beforeEach(() => {
    vi.stubGlobal("scrollTo", vi.fn());
    window.history.replaceState({}, "", "/");
    Object.defineProperty(window, "innerWidth", {
      configurable: true,
      value: 1_440,
    });
    Object.defineProperty(window, "innerHeight", {
      configurable: true,
      value: 900,
    });
    const game = createInitialGameState();
    game.settings.onboardingDismissed = true;
    useGameStore.setState({
      game,
      hydrated: true,
      route: "ranch",
      selection: null,
      onboardingOpen: false,
      confirmSaleId: null,
      buildUi: { active: false, type: "feeder", rotation: 0 },
      toast: null,
    });
  });

  it("keeps the exact ranch scene mounted while management overlays open", () => {
    render(<GameApp />);
    const initialScene = screen.getByTestId("mock-ranch-scene");
    const sidebar = document.querySelector(".sidebar");
    expect(sidebar).not.toBeNull();
    fireEvent.click(
      within(sidebar as HTMLElement).getByRole("button", {
        name: "Gestión",
      }),
    );
    const tasksButton = within(sidebar as HTMLElement).getByRole("button", {
      name: /^Tareas/,
    });
    tasksButton.focus();
    fireEvent.click(tasksButton);
    expect(screen.getByTestId("v3-management-window")).toBeVisible();
    expect(
      initialScene.isSameNode(screen.getByTestId("mock-ranch-scene")),
    ).toBe(true);
    expect(screen.getByTestId("mock-ranch-scene")).toHaveAttribute(
      "data-input-locked",
      "false",
    );
    expect(screen.getByTestId("v3-management-window")).toHaveAttribute(
      "aria-modal",
      "false",
    );
  });

  it("switches comparison HUDs without remounting the ranch scene", () => {
    window.history.replaceState({}, "", "/?hud=current");
    render(<GameApp />);
    const initialScene = screen.getByTestId("mock-ranch-scene");
    expect(screen.getByTestId("game-shell")).toHaveAttribute(
      "data-hud-variant",
      "current",
    );
    expect(
      screen.queryByRole("complementary", { name: "Objetivos del escenario" }),
    ).not.toBeInTheDocument();

    act(() => {
      window.history.replaceState({}, "", "/?hud=merged");
      window.dispatchEvent(new PopStateEvent("popstate"));
    });

    expect(screen.getByTestId("game-shell")).toHaveAttribute(
      "data-hud-variant",
      "merged",
    );
    expect(
      screen.getByRole("complementary", { name: "Objetivos del escenario" }),
    ).toBeVisible();
    expect(
      initialScene.isSameNode(screen.getByTestId("mock-ranch-scene")),
    ).toBe(true);
  });

  it("closes a nonblocking surface with Escape and restores launcher focus", () => {
    render(<GameApp />);
    const sidebar = document.querySelector(".sidebar");
    expect(sidebar).not.toBeNull();
    fireEvent.click(
      within(sidebar as HTMLElement).getByRole("button", {
        name: "Gestión",
      }),
    );
    const cattleButton = within(sidebar as HTMLElement).getByRole("button", {
      name: "Ganado",
    });
    cattleButton.focus();
    fireEvent.click(cattleButton);
    expect(screen.getByTestId("v3-management-window")).toBeVisible();
    act(() => fireEvent.keyDown(window, { key: "Escape" }));
    expect(
      screen.queryByTestId("v3-management-window"),
    ).not.toBeInTheDocument();
    expect(screen.getByTestId("mock-ranch-scene")).toHaveAttribute(
      "data-input-locked",
      "false",
    );
    expect(cattleButton).toHaveFocus();
  });

  it("gates portrait input and restores the same scene and simulation in landscape", () => {
    render(<GameApp />);
    const initialScene = screen.getByTestId("mock-ranch-scene");
    const initialGame = useGameStore.getState().game;

    act(() => {
      Object.defineProperty(window, "innerWidth", {
        configurable: true,
        value: 390,
      });
      Object.defineProperty(window, "innerHeight", {
        configurable: true,
        value: 844,
      });
      fireEvent(window, new Event("resize"));
    });

    expect(screen.getByTestId("v31-orientation-gate")).toBeVisible();
    expect(screen.getByTestId("mock-ranch-scene")).toHaveAttribute(
      "data-input-locked",
      "true",
    );
    expect(useGameStore.getState().game).toBe(initialGame);

    act(() => {
      Object.defineProperty(window, "innerWidth", {
        configurable: true,
        value: 844,
      });
      Object.defineProperty(window, "innerHeight", {
        configurable: true,
        value: 390,
      });
      fireEvent(window, new Event("resize"));
    });

    expect(screen.queryByTestId("v31-orientation-gate")).toBeNull();
    expect(
      initialScene.isSameNode(screen.getByTestId("mock-ranch-scene")),
    ).toBe(true);
    expect(useGameStore.getState().game).toBe(initialGame);
    expect(screen.getByTestId("mock-ranch-scene")).toHaveAttribute(
      "data-input-locked",
      "false",
    );
  });

  it("gates camera input for the blocking sale confirmation", () => {
    useGameStore.setState({
      selection: { kind: "animal", id: "animal-cow-1" },
    });
    render(<GameApp />);
    const sellButtons = screen.getAllByRole("button", { name: "Vender" });
    fireEvent.click(sellButtons[0]);
    expect(
      screen.getByRole("heading", { name: "¿Confirmar venta?" }),
    ).toBeVisible();
    expect(screen.getByTestId("mock-ranch-scene")).toHaveAttribute(
      "data-input-locked",
      "true",
    );
  });
});
