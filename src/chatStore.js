import { createContext, useContext } from 'react'
import { createStore, useStore } from 'zustand'

export const ChatContext = createContext(null)

export function useChatStore() {
  return useStore(useContext(ChatContext))
}

export const createChatStore = () => createStore((set) => ({
  currentChannelId: null,
  selectChannel: (currentChannelId) => set({ currentChannelId }),
  modal: null,
  setModal: (modal) => set({ modal }),
}))
