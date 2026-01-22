// src/App.tsx
import { ChannelProvider } from "ably/react";
import { ConnectionState } from "./ConnectionState";
import { Messages } from "./Messages";
import { ChatList } from "./ChatList";
import { useMemo, useState } from "react";
import { getUserIdFromToken } from "./utils/jwt";
import { UserChannelMessages } from "./UserChannelMessages";
import { useChatStore } from "./store/chat-ui-store";

function App({ userLabel, token }: { userLabel?: string; token: string }) {
  const [selectedChatId, setSelectedChatId] = useState<string | null>(null);

  const setActiveConversation = useChatStore((s) => s.setActiveConversation);

  // Extract user ID from token
  const userId = useMemo(() => getUserIdFromToken(token), [token]);

  const chatSelectionHandler = (chatId: string, userId: string) => {
    setSelectedChatId(chatId);
    setActiveConversation(chatId, userId);
  };

  return (
    <div className="flex bg-white flex-col h-full  border-blue-500 rounded-lg overflow-hidden mx-auto font-sans">
      <div className="flex h-full">
        {/* Chat List Sidebar */}
        <ChatList
          selectedChatId={selectedChatId}
          onSelectChat={chatSelectionHandler}
          token={token}
          userId={userId ?? ""}
        />

        {/* Main Content Area */}
        <div className="flex-1 flex flex-col">
          <div className="p-4 border-b">
            <h2 className="text-lg font-semibold text-blue-500">{userLabel}</h2>
            <ConnectionState />
          </div>

          {userId && (
            <div className="w-80 border-l border-gray-200">
              <ChannelProvider channelName={`user_${userId}`}>
                <UserChannelMessages userId={userId} />
              </ChannelProvider>
            </div>
          )}

          <div className="flex-1 overflow-auto">
            {selectedChatId ? (
              <ChannelProvider channelName={selectedChatId}>
                <Messages channelName={selectedChatId} token={token} />
              </ChannelProvider>
            ) : (
              <div className="p-4 text-gray-500">
                Select a chat to view messages
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

export default App;
