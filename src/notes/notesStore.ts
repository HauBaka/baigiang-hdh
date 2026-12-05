import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { idbStorage } from '@/lib/idbStorage'

interface NotesState {
  hydrated: boolean
  open: boolean
  height: number
  userNotes: Record<string, string>

  setHydrated: (v: boolean) => void
  toggleOpen: (force?: boolean) => void
  setHeight: (h: number) => void
  setUserNote: (slideId: string, text: string) => void
}

export const useNotesStore = create<NotesState>()(
  persist(
    (set) => ({
      hydrated: false,
      open: false,
      height: 236,
      userNotes: {},

      setHydrated: (v) => set({ hydrated: v }),
      toggleOpen: (force) =>
        set((s) => ({ open: force !== undefined ? force : !s.open })),
      setHeight: (h) => set({ height: Math.min(480, Math.max(150, Math.round(h))) }),
      setUserNote: (slideId, text) =>
        set((s) => ({ userNotes: { ...s.userNotes, [slideId]: text } })),
    }),
    {
      name: 'baigiang-notes-v1',
      storage: idbStorage,
      partialize: (state) => ({
        userNotes: state.userNotes,
        height: state.height,
      }),
      onRehydrateStorage: () => (state) => {
        state?.setHydrated(true)
      },
    },
  ),
)
