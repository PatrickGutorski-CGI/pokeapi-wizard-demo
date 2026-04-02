import { FilterCriteria, SavedFilter } from "@pokemon-wizard/shared";
import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";
import { immer } from "zustand/middleware/immer";

export interface ActiveFilterDraft {
  name: string;
  criteria: FilterCriteria;
}

export interface PokemonFiltersStoreState {
  savedFilters: SavedFilter[];
  activeFilterDraft: ActiveFilterDraft;
}

interface PokemonFiltersStoreActions {
  resetCurrentFilterDraft: () => void;
  updateFilterName: (name: string) => void;
  updateFilterCriteria: (criteria: FilterCriteria) => void;
  createFilter: (draft: ActiveFilterDraft) => SavedFilter;
  loadFilter: (id: string) => SavedFilter | null;
  prepareCopiedFilterDraft: (id: string) => ActiveFilterDraft | null;
  resetAll: () => void;
}

type PokemonFiltersStore = PokemonFiltersStoreState &
  PokemonFiltersStoreActions;
type PersistedPokemonFiltersState = Pick<
  PokemonFiltersStoreState,
  "savedFilters"
>;

function createEmptyFilterDraft(): ActiveFilterDraft {
  return {
    name: "",
    criteria: {},
  };
}

const initialState: PokemonFiltersStoreState = {
  savedFilters: [],
  activeFilterDraft: createEmptyFilterDraft(),
};

const noopStorage: Storage = {
  getItem: () => null,
  setItem: () => undefined,
  removeItem: () => undefined,
  clear: () => undefined,
  key: () => null,
  length: 0,
};

const persistStorage = createJSONStorage<PersistedPokemonFiltersState>(() =>
  typeof window === "undefined" ? noopStorage : window.localStorage,
);

export const usePokemonFiltersStore = create<PokemonFiltersStore>()(
  persist(
    immer((set, get) => ({
      ...initialState,
      resetCurrentFilterDraft: () => {
        set((state) => {
          state.activeFilterDraft = createEmptyFilterDraft();
        });
      },
      updateFilterName: (name) => {
        set((state) => {
          state.activeFilterDraft.name = name;
        });
      },
      updateFilterCriteria: (criteria) => {
        set((state) => {
          state.activeFilterDraft.criteria = criteria;
        });
      },
      createFilter: (draft) => {
        const now = new Date().toISOString();
        const filter: SavedFilter = {
          id: crypto.randomUUID(),
          name: draft.name.trim(),
          criteria: draft.criteria,
          createdAt: now,
          updatedAt: now,
        };

        set((state) => {
          state.savedFilters.unshift(filter);
          state.activeFilterDraft = {
            name: filter.name,
            criteria: filter.criteria,
          };
        });

        return filter;
      },
      loadFilter: (id) => {
        const source =
          get().savedFilters.find((filter) => filter.id === id) ?? null;
        if (!source) {
          return null;
        }

        set((state) => {
          state.activeFilterDraft = {
            name: source.name,
            criteria: source.criteria,
          };
        });

        return source;
      },
      prepareCopiedFilterDraft: (id) => {
        const source =
          get().savedFilters.find((filter) => filter.id === id) ?? null;
        if (!source) {
          return null;
        }

        const copiedDraft: ActiveFilterDraft = {
          name: `${source.name} Copy`,
          criteria: source.criteria,
        };

        set((state) => {
          state.activeFilterDraft = copiedDraft;
        });

        return copiedDraft;
      },
      resetAll: () => {
        set(() => ({
          ...initialState,
          activeFilterDraft: createEmptyFilterDraft(),
        }));
      },
    })),
    {
      name: "pokemon-wizard-store",
      storage: persistStorage,
      partialize: (state) => ({
        savedFilters: state.savedFilters,
      }),
      merge: (persistedState, currentState) => ({
        ...currentState,
        ...(persistedState as PersistedPokemonFiltersState),
      }),
    },
  ),
);
