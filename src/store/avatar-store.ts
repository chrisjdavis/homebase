import { create } from 'zustand'

interface AvatarStore {
  avatarUrl: string | null
  updateAvatar: (url: string | null) => void
}

export const useAvatarStore = create<AvatarStore>()((set) => ({
  avatarUrl: null,
  updateAvatar: (url: string | null) => set({ avatarUrl: url }),
})) 