import type { DataMode, GameState } from "@/src/domain/types";
import { parseGameState } from "@/src/domain/validation";
import { filterStateByMode, type RanchRepository } from "./repository";
import { getSupabaseClient } from "./supabase-client";
import { toSimulationStateRow } from "./supabase-mappers";

/**
 * Cloud adapter for authenticated ranch owners. The relational migration keeps
 * every entity queryable; the `simulation_state.snapshot` column is the
 * transactional session aggregate used by the MVP repository contract.
 */
export class SupabaseRanchRepository implements RanchRepository {
  constructor(private readonly ranchId: string) {}

  async load() {
    const client = getSupabaseClient();
    if (!client) return null;
    const { data, error } = await client
      .from("simulation_state")
      .select("snapshot")
      .eq("ranch_id", this.ranchId)
      .order("updated_at", { ascending: false })
      .limit(1)
      .maybeSingle();
    if (error) throw error;
    if (!data?.snapshot) return null;
    return parseGameState(data.snapshot);
  }

  async save(state: GameState) {
    const client = getSupabaseClient();
    if (!client) throw new Error("Supabase no está configurado.");
    const validated = parseGameState(state);
    const { error } = await client
      .from("simulation_state")
      .upsert(
        toSimulationStateRow(
          validated,
          this.ranchId,
          state.settings.activeDataMode,
        ),
        { onConflict: "id" },
      );
    if (error) throw error;
  }

  async loadMode(mode: DataMode) {
    const state = await this.load();
    return state ? filterStateByMode(state, mode) : null;
  }

  async clearSimulation() {
    const client = getSupabaseClient();
    if (!client) throw new Error("Supabase no está configurado.");
    const { error } = await client
      .from("simulation_state")
      .delete()
      .eq("ranch_id", this.ranchId)
      .eq("data_mode", "simulation");
    if (error) throw error;
  }
}
