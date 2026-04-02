import { act, renderHook, waitFor } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { useWizardFlowStore } from "@features/wizard-flow";

import { useStepOneWizardController } from "./use-step-one-wizard-controller";
import { usePokemonFiltersStore } from "../store/pokemon-filters-store";

const mockUsePokemonTypes = vi.fn();
const mockUsePokemonSearch = vi.fn();
const mockGoNext = vi.fn();

vi.mock("./use-pokemon-search", () => ({
  WIZARD_PAGE_SIZE: 12,
  usePokemonTypes: () => mockUsePokemonTypes(),
  usePokemonSearch: (...args: unknown[]) => mockUsePokemonSearch(...args),
}));

vi.mock("@features/wizard-flow", async () => {
  const actual = await vi.importActual<typeof import("@features/wizard-flow")>(
    "@features/wizard-flow",
  );

  return {
    ...actual,
    useWizardNavigation: () => ({
      canGoNext: false,
      goNext: mockGoNext,
      goBack: vi.fn(),
    }),
  };
});

describe("useStepOneWizardController", () => {
  beforeEach(() => {
    usePokemonFiltersStore.getState().resetAll();
    useWizardFlowStore.getState().resetAll();
    localStorage.clear();

    mockUsePokemonTypes.mockReturnValue({
      data: { types: ["fire", "water", "grass"] },
      error: null,
    });

    mockUsePokemonSearch.mockReturnValue({
      data: {
        items: [],
        cursor: 0,
        nextCursor: 12,
        total: 1,
        hasMore: true,
      },
      isPending: false,
      isFetching: false,
      error: null,
    });

    mockGoNext.mockResolvedValue({ ok: true });
  });

  it("reuses and copies selected filter with expected store transitions", () => {
    const created = usePokemonFiltersStore.getState().createFilter({
      name: "Fire Team",
      criteria: { type: "fire", size: "small" },
    });

    usePokemonFiltersStore.getState().updateFilterName("Scratch");
    const initialSavedFilters =
      usePokemonFiltersStore.getState().savedFilters.length;

    const { result } = renderHook(() => useStepOneWizardController());

    act(() => {
      result.current.setSelectedSavedFilterId(created.id);
    });

    act(() => {
      result.current.handleReuseFilter();
    });

    expect(usePokemonFiltersStore.getState().activeFilterDraft.name).toBe(
      "Fire Team",
    );

    act(() => {
      result.current.handleCopyFilter();
    });

    expect(usePokemonFiltersStore.getState().savedFilters).toHaveLength(
      initialSavedFilters,
    );
    expect(usePokemonFiltersStore.getState().activeFilterDraft.name).toBe(
      "Fire Team Copy",
    );
    expect(
      usePokemonFiltersStore.getState().activeFilterDraft.criteria,
    ).toEqual({
      type: "fire",
      size: "small",
    });
  });

  it("exposes canSaveFilter only when draft is valid and save creates profile", () => {
    const { result } = renderHook(() => useStepOneWizardController());

    expect(result.current.canSaveFilter).toBe(false);
    const beforeSaveCount =
      usePokemonFiltersStore.getState().savedFilters.length;

    act(() => {
      result.current.handleSaveNewFilter();
    });

    expect(usePokemonFiltersStore.getState().savedFilters).toHaveLength(
      beforeSaveCount,
    );
    expect(result.current.validationErrorKey).toBeDefined();

    act(() => {
      result.current.handleFilterNameChange("Valid Draft");
      result.current.handleTypeChange("fire");
    });

    expect(result.current.canSaveFilter).toBe(true);
    expect(result.current.validationErrorKey).toBeUndefined();

    act(() => {
      result.current.handleSaveNewFilter();
    });

    expect(usePokemonFiltersStore.getState().savedFilters).toHaveLength(
      beforeSaveCount + 1,
    );
  });

  it("resets pagination cursor when criteria changes", async () => {
    usePokemonFiltersStore.getState().updateFilterCriteria({ type: "fire" });

    const { result } = renderHook(() => useStepOneWizardController());

    act(() => {
      result.current.handleNextPage();
    });

    expect(result.current.cursor).toBe(12);

    act(() => {
      result.current.handleTypeChange("water");
    });

    await waitFor(() => {
      expect(result.current.cursor).toBe(0);
    });
  });

  it("exposes next-step validation error when navigation is rejected", async () => {
    mockGoNext.mockResolvedValue({
      ok: false,
      errorKey: "errors.navigationSelectPokemon",
    });

    const { result } = renderHook(() => useStepOneWizardController());

    await act(async () => {
      await result.current.handleGoNext();
    });

    expect(result.current.validationErrorKey).toBe(
      "errors.navigationSelectPokemon",
    );
  });

  it("clears stale save error when editing draft fields", () => {
    const { result } = renderHook(() => useStepOneWizardController());

    act(() => {
      result.current.handleSaveNewFilter();
    });

    expect(result.current.validationErrorKey).toBeDefined();

    act(() => {
      result.current.handleFilterNameChange("Edited Name");
    });

    expect(result.current.validationErrorKey).toBeUndefined();
  });

  it("maps search status into initial and background loading states", () => {
    usePokemonFiltersStore.getState().updateFilterCriteria({ type: "fire" });

    mockUsePokemonSearch.mockReturnValueOnce({
      data: undefined,
      isPending: true,
      isFetching: true,
      error: null,
    });

    const first = renderHook(() => useStepOneWizardController());

    expect(first.result.current.searchIsInitialLoading).toBe(true);
    expect(first.result.current.searchIsPageFetching).toBe(false);

    first.unmount();

    mockUsePokemonSearch.mockReturnValueOnce({
      data: {
        items: [],
        cursor: 0,
        nextCursor: 12,
        total: 1,
        hasMore: true,
      },
      isPending: false,
      isFetching: true,
      error: null,
    });

    const second = renderHook(() => useStepOneWizardController());

    expect(second.result.current.searchIsInitialLoading).toBe(false);
    expect(second.result.current.searchIsPageFetching).toBe(true);
  });

  it("suppresses stale query data when criteria is empty", () => {
    mockUsePokemonSearch.mockReturnValue({
      data: {
        items: [
          {
            id: 25,
            name: "pikachu",
            displayName: "Pikachu",
            imageUrl: "https://img.example/pikachu.png",
            types: ["electric"],
            heightDecimeters: 4,
            weightHectograms: 60,
            size: "small",
          },
        ],
        cursor: 12,
        nextCursor: 24,
        total: 30,
        hasMore: true,
      },
      isPending: false,
      isFetching: false,
      error: new Error("stale cached error"),
    });

    const { result } = renderHook(() => useStepOneWizardController());

    expect(result.current.hasCriteria).toBe(false);
    expect(result.current.searchItems).toEqual([]);
    expect(result.current.searchHasMore).toBe(false);
    expect(result.current.searchErrorKey).toBeUndefined();
  });

  it("derives selected pokemon summary from current result page item", () => {
    mockUsePokemonSearch.mockReturnValue({
      data: {
        items: [
          {
            id: 25,
            name: "pikachu",
            displayName: "Pikachu",
            imageUrl: "https://img.example/pikachu.png",
            types: ["electric"],
            heightDecimeters: 4,
            weightHectograms: 60,
            size: "small",
          },
        ],
        cursor: 0,
        nextCursor: 12,
        total: 30,
        hasMore: true,
      },
      isPending: false,
      isFetching: false,
      error: null,
    });

    usePokemonFiltersStore
      .getState()
      .updateFilterCriteria({ type: "electric" });
    useWizardFlowStore.getState().setSelectedPokemonName("pikachu");

    const { result } = renderHook(() => useStepOneWizardController());

    expect(result.current.selectedPokemonSummary).toEqual({
      displayName: "Pikachu",
      types: ["electric"],
      size: "small",
    });
  });

  it("falls back to formatted selected name when item is not in current page", () => {
    mockUsePokemonSearch.mockReturnValue({
      data: {
        items: [],
        cursor: 12,
        nextCursor: 24,
        total: 30,
        hasMore: true,
      },
      isPending: false,
      isFetching: false,
      error: null,
    });

    usePokemonFiltersStore
      .getState()
      .updateFilterCriteria({ type: "electric" });
    useWizardFlowStore.getState().setSelectedPokemonName("mr-mime");

    const { result } = renderHook(() => useStepOneWizardController());

    expect(result.current.selectedPokemonSummary).toEqual({
      displayName: "Mr Mime",
      types: [],
      size: undefined,
    });
  });

  it("resets working draft, selected saved filter, and stale validation errors", () => {
    mockUsePokemonSearch.mockReturnValue({
      data: {
        items: [
          {
            id: 7,
            name: "squirtle",
            displayName: "Squirtle",
            imageUrl: "https://img.example/squirtle.png",
            types: ["water"],
            heightDecimeters: 5,
            weightHectograms: 90,
            size: "small",
          },
        ],
        cursor: 0,
        nextCursor: 12,
        total: 30,
        hasMore: true,
      },
      isPending: false,
      isFetching: false,
      error: null,
    });

    usePokemonFiltersStore.getState().updateFilterName("My Draft");
    usePokemonFiltersStore.getState().updateFilterCriteria({
      type: "water",
      size: "medium",
    });
    useWizardFlowStore.getState().setSelectedPokemonName("squirtle");

    const { result } = renderHook(() => useStepOneWizardController());

    act(() => {
      result.current.handleReuseFilter();
      result.current.setSelectedSavedFilterId("saved-filter-id");
    });

    expect(result.current.validationErrorKey).toBeDefined();
    expect(result.current.selectedSavedFilterId).toBe("saved-filter-id");
    expect(result.current.searchItems).toHaveLength(1);
    expect(result.current.searchHasMore).toBe(true);
    expect(result.current.selectedPokemonSummary).toEqual({
      displayName: "Squirtle",
      types: ["water"],
      size: "small",
    });

    act(() => {
      result.current.handleResetCurrentFilter();
    });

    expect(result.current.selectedSavedFilterId).toBe("");
    expect(result.current.validationErrorKey).toBeUndefined();
    expect(useWizardFlowStore.getState().selectedPokemonName).toBeNull();
    expect(usePokemonFiltersStore.getState().activeFilterDraft).toEqual({
      name: "",
      criteria: {},
    });
    expect(result.current.searchItems).toEqual([]);
    expect(result.current.searchHasMore).toBe(false);
    expect(result.current.searchErrorKey).toBeUndefined();
    expect(result.current.selectedPokemonSummary).toBeNull();
  });
});
