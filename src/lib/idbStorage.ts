import { del, get, set } from 'idb-keyval'
import { createJSONStorage, type StateStorage } from 'zustand/middleware'

const memFallback = new Map<string, string>()

const idbRawStorage: StateStorage = {
  getItem: async (name: string): Promise<string | null> => {
    try {
      const value = await get<string>(name)
      return value ?? null
    } catch {
      if (typeof localStorage !== 'undefined') return localStorage.getItem(name)
      return memFallback.get(name) ?? null
    }
  },
  setItem: async (name: string, value: string): Promise<void> => {
    try {
      await set(name, value)
    } catch {
      if (typeof localStorage !== 'undefined') localStorage.setItem(name, value)
      else memFallback.set(name, value)
    }
  },
  removeItem: async (name: string): Promise<void> => {
    try {
      await del(name)
    } catch {
      if (typeof localStorage !== 'undefined') localStorage.removeItem(name)
      else memFallback.delete(name)
    }
  },
}

export const idbStorage = createJSONStorage(() => idbRawStorage)
