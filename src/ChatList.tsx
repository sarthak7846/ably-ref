// src/ChatList.tsx
import { useState, useEffect } from "react";

interface Chat {
  _id: string;
  type: string;
  unreadCount: number;
  lastMessage: string;
  lastMessageTimestamp: string;
  // Add other fields based on your API response
}

export function ChatList({
  selectedChatId,
  onSelectChat,
  token,
  userId,
}: {
  selectedChatId: string | null;
  onSelectChat: (chatId: string, userId: string) => void;
  token: string;
  userId: string;
}) {
  const [chats, setChats] = useState<Chat[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchChats = async () => {
      try {
        setLoading(true);
        const response = await fetch(
          `${import.meta.env.VITE_BACKEND_URL}/chat`,
          {
            headers: {
              Authorization: `Bearer ${token}`,
            },
          }
        );

        if (!response.ok) throw new Error("Failed to fetch chats");

        const data = await response.json();
        console.log("data", data);

        setChats(data.data); // Adjust based on your API response structure
      } catch (err) {
        setError(err instanceof Error ? err.message : "Failed to load chats");
      } finally {
        setLoading(false);
      }
    };

    fetchChats();
  }, []);

  if (loading) return <div>Loading chats...</div>;
  if (error) return <div>Error: {error}</div>;

  return (
    <div className="flex flex-col border-r border-gray-200 p-4">
      <h3 className="font-semibold mb-4 text-black">Chats</h3>
      <h3 className="font-semibold mb-4 text-red-700">
        Selected={selectedChatId}
      </h3>
      <div className="flex flex-col overflow-auto space-y-2">
        {chats.map((chat) => (
          <button
            key={chat._id}
            onClick={() => onSelectChat(`conversation_${chat._id}`, userId)}
            className={`w-64 text-left p-2 rounded ${
              selectedChatId === `conversation_${chat._id}`
                ? "bg-red-300 text-blue-800"
                : "hover:bg-gray-100"
            }`}
          >
            {chat._id} <br></br>
            {chat.type}
          </button>
        ))}
      </div>
    </div>
  );
}
