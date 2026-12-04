import { create } from 'zustand'

interface PlaygroundState {
  count: number
  increment: () => void
  decrement: () => void
}

export const usePlaygroundStore = create<PlaygroundState>((set) => ({
  count: 1,
  increment: () => set((state) => ({ count: Math.min(state.count + 1, 12) })),
  decrement: () => set((state) => ({ count: Math.max(state.count - 1, 0) })),
}))
