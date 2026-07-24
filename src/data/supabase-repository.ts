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
  private ranchIds: Partial<Record<DataMode, string>> = {};

  private async resolveRanchId(
    mode: DataMode,
    state?: GameState,
  ): Promise<string | null> {
    if (this.ranchIds[mode]) return this.ranchIds[mode]!;
    const client = getSupabaseClient();
    if (!client) throw new Error("Supabase no está configurado.");
    const {
      data: { user },
      error: userError,
    } = await client.auth.getUser();
    if (userError) throw userError;
    if (!user) {
      throw new Error(
        "Inicia sesión con el enlace mágico antes de activar la nube.",
      );
    }
    const { data: existing, error: findError } = await client
      .from("ranches")
      .select("id")
      .eq("owner_id", user.id)
      .eq("data_mode", mode)
      .order("updated_at", { ascending: false })
      .limit(1)
      .maybeSingle();
    if (findError) throw findError;
    if (existing?.id) {
      const id = String(existing.id);
      this.ranchIds[mode] = id;
      return id;
    }
    if (!state) return null;
    const { data: created, error: createError } = await client
      .from("ranches")
      .insert({
        owner_id: user.id,
        data_mode: mode,
        name: state.ranch.name,
        currency: state.ranch.currency,
        cash: state.ranch.cash,
        settings: {
          ...state.settings,
          initialCenter: state.ranch.initialCenter,
        },
      })
      .select("id")
      .single();
    if (createError) throw createError;
    const id = String(created.id);
    this.ranchIds[mode] = id;
    return id;
  }

  private async loadSnapshot(mode: DataMode) {
    const client = getSupabaseClient();
    if (!client) return null;
    const ranchId = await this.resolveRanchId(mode);
    if (!ranchId) return null;
    const { data, error } = await client
      .from("simulation_state")
      .select("snapshot")
      .eq("ranch_id", ranchId)
      .eq("data_mode", mode)
      .order("updated_at", { ascending: false })
      .limit(1)
      .maybeSingle();
    if (error) throw error;
    if (!data?.snapshot) return null;
    return parseGameState(data.snapshot);
  }

  async load() {
    return this.loadSnapshot("simulation");
  }

  async save(state: GameState) {
    const client = getSupabaseClient();
    if (!client) throw new Error("Supabase no está configurado.");
    const validated = parseGameState(state);
    const mode = validated.settings.activeDataMode;
    const ranchId = await this.resolveRanchId(mode, validated);
    if (!ranchId) throw new Error("No se pudo resolver el rancho en la nube.");
    const { error: ranchError } = await client
      .from("ranches")
      .update({
        name: validated.ranch.name,
        currency: validated.ranch.currency,
        cash: validated.ranch.cash,
        settings: {
          ...validated.settings,
          initialCenter: validated.ranch.initialCenter,
        },
      })
      .eq("id", ranchId)
      .eq("data_mode", mode);
    if (ranchError) throw ranchError;
    const { error } = await client
      .from("simulation_state")
      .upsert(toSimulationStateRow(validated, ranchId, mode), {
        onConflict: "id",
      });
    if (error) throw error;
  }

  async loadMode(mode: DataMode) {
    const state = await this.loadSnapshot(mode);
    return state ? filterStateByMode(state, mode) : null;
  }

  async clearSimulation() {
    const client = getSupabaseClient();
    if (!client) throw new Error("Supabase no está configurado.");
    const ranchId = await this.resolveRanchId("simulation");
    if (!ranchId) return;
    const { error } = await client
      .from("simulation_state")
      .delete()
      .eq("ranch_id", ranchId)
      .eq("data_mode", "simulation");
    if (error) throw error;
  }
}
