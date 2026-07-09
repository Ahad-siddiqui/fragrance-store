// Zustand store — transient filter-panel UI state (mobile drawer visibility).
// Actual filter values live in the URL, not here.
import { create } from 'zustand';

interface FiltersUiState {
  isPanelOpen: boolean;
  togglePanel: () => void;
}

export const useFiltersUiStore = create<FiltersUiState>((set) => ({
  isPanelOpen: false,
  togglePanel: () => set((s) => ({ isPanelOpen: !s.isPanelOpen })),
}));
