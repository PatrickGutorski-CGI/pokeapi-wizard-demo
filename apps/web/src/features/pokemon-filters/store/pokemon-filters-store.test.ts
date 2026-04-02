import { beforeEach, describe, expect, it } from "vitest";

import { usePokemonFiltersStore } from "./pokemon-filters-store";

describe("usePokemonFiltersStore", () => {
  beforeEach(() => {
    usePokemonFiltersStore.getState().resetAll();
    localStorage.clear();
  });

  it("creates and loads a new filter", () => {
    const created = usePokemonFiltersStore.getState().createFilter({
      name: "Fire Squad",
      criteria: { type: "fire", size: "small" },
    });

    expect(usePokemonFiltersStore.getState().savedFilters).toHaveLength(1);
    expect(created.name).toBe("Fire Squad");

    usePokemonFiltersStore.getState().loadFilter(created.id);
    expect(
      usePokemonFiltersStore.getState().activeFilterDraft.criteria.type,
    ).toBe("fire");
  });

  it("copies an existing filter into editable draft without saving", () => {
    const created = usePokemonFiltersStore.getState().createFilter({
      name: "Rock Team",
      criteria: { type: "rock" },
    });

    const copiedDraft = usePokemonFiltersStore
      .getState()
      .prepareCopiedFilterDraft(created.id);

    expect(copiedDraft).not.toBeNull();
    expect(usePokemonFiltersStore.getState().savedFilters).toHaveLength(1);
    expect(usePokemonFiltersStore.getState().activeFilterDraft.name).toBe(
      "Rock Team Copy",
    );
    expect(
      usePokemonFiltersStore.getState().activeFilterDraft.criteria.type,
    ).toBe("rock");
  });

  it("saves copied draft only after explicit save", () => {
    const created = usePokemonFiltersStore.getState().createFilter({
      name: "Water Team",
      criteria: { type: "water", size: "large" },
    });

    usePokemonFiltersStore.getState().prepareCopiedFilterDraft(created.id);
    const draft = usePokemonFiltersStore.getState().activeFilterDraft;
    usePokemonFiltersStore.getState().createFilter(draft);

    expect(usePokemonFiltersStore.getState().savedFilters).toHaveLength(2);
    expect(usePokemonFiltersStore.getState().savedFilters[0]).toBeDefined();
    expect(usePokemonFiltersStore.getState().savedFilters[0]!.name).toBe(
      "Water Team Copy",
    );
  });

  it("resets current filter draft without touching saved filters", () => {
    usePokemonFiltersStore.getState().createFilter({
      name: "Persisted Filter",
      criteria: { type: "electric", size: "small" },
    });
    usePokemonFiltersStore.getState().updateFilterName("Working Draft");
    usePokemonFiltersStore.getState().updateFilterCriteria({
      type: "grass",
      size: "medium",
    });

    usePokemonFiltersStore.getState().resetCurrentFilterDraft();

    const state = usePokemonFiltersStore.getState();
    expect(state.savedFilters).toHaveLength(1);
    expect(state.activeFilterDraft).toEqual({ name: "", criteria: {} });
  });

  it("persists only saved filters and not draft state", () => {
    usePokemonFiltersStore.getState().createFilter({
      name: "Persisted Team",
      criteria: { type: "grass", size: "small" },
    });
    usePokemonFiltersStore.getState().updateFilterName("Unsaved Draft Name");

    const storageRaw = localStorage.getItem("pokemon-wizard-store");
    expect(storageRaw).not.toBeNull();

    const storage = JSON.parse(storageRaw as string);
    expect(storage.state.savedFilters).toHaveLength(1);
    expect(storage.state.activeFilterDraft).toBeUndefined();
  });
});
