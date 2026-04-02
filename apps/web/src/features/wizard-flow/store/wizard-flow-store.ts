import { create } from "zustand";

interface WizardFlowStoreState {
  selectedPokemonName: string | null;
}

interface WizardFlowStoreActions {
  setSelectedPokemonName: (name: string | null) => void;
  resetAll: () => void;
}

type WizardFlowStore = WizardFlowStoreState & WizardFlowStoreActions;

const initialState: WizardFlowStoreState = {
  selectedPokemonName: null,
};

export const useWizardFlowStore = create<WizardFlowStore>((set) => ({
  ...initialState,
  setSelectedPokemonName: (name) => {
    set((state) => ({
      ...state,
      selectedPokemonName: name,
    }));
  },
  resetAll: () => {
    set(initialState);
  },
}));

export function getSelectedPokemonName() {
  return useWizardFlowStore.getState().selectedPokemonName;
}
