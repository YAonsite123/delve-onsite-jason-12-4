import { create } from 'zustand'

interface RoomState {
  saveStatus: 'saved' | 'saving' | 'idle';
  setSaveStatus: (status: 'saved' | 'saving' | 'idle') => void;
}

export const useRoomStore = create<RoomState>((set) => ({
  saveStatus: 'idle',
  setSaveStatus: (status) => set({ saveStatus: status }),
}))

