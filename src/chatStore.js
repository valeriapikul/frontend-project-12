import { create } from 'zustand'

export const useChatStore = create((set) => ({
  currentChannelId: null,
  selectChannel: (currentChannelId) => set({ currentChannelId }),
  modal: null,
  setModal: (modal) => set({ modal }),
}))
