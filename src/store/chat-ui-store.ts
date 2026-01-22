// src/store/chat-ui.store.ts
import { create } from "zustand";

interface ActiveConversation {
  conversationId: string;
  userId: string;
}

interface ChatUIState {
  activeConversations: ActiveConversation[];
  setActiveConversation: (id: string, userId: string) => void;
}

export const useChatStore = create<ChatUIState>((set) => ({
  activeConversations: [],

  setActiveConversation: (id: string, userId: string) =>
    set((state) => {
      // Check if this conversation already exists for this user
      const exists = state.activeConversations.some(
        (conv) => conv.conversationId === id && conv.userId === userId
      );

      if (exists) {
        // Conversation already exists, return state as is
        return state;
      }

      // Push new entry for this user's active conversation
      return {
        activeConversations: [
          ...state.activeConversations,
          {
            conversationId: id,
            userId,
          },
        ],
      };
    }),
}));
