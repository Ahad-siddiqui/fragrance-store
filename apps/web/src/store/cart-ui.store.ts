// Zustand store — UI-only cart state (drawer open/closed). Cart data itself
// is server state owned by TanStack Query, never duplicated here.
import { create } from 'zustand';

interface CartUiState {
  isOpen: boolean;
  open: () => void;
  close: () => void;
}

export const useCartUiStore = create<CartUiState>((set) => ({
  isOpen: false,
  open: () => set({ isOpen: true }),
  close: () => set({ isOpen: false }),
}));
