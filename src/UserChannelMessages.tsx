// src/UserChannelMessages.tsx
import type { Message } from "ably";
import { useChannel } from "ably/react";
import { useState } from "react";

function MessageView({ message }: { message: Message }) {
  const payload =
    typeof message.data.data === "string"
      ? JSON.parse(message.data.data)
      : message.data.data;

  return (
    <div className="p-3 mb-2 bg-yellow-50 border-l-4 border-yellow-400 rounded">
      {/* <p className="text-sm text-gray-600 mb-1">User Channel Message</p> */}
      <p className="text-gray-800">{payload.content}</p>;
      {message.data.timestamp && (
        <p className="text-xs text-gray-500 mt-1">
          {new Date(message.data.timestamp).toLocaleTimeString()}
        </p>
      )}
    </div>
  );
}

export function UserChannelMessages({ userId }: { userId: string }) {
  const [messages, setMessages] = useState<Message[]>([]);
  const userChannelName = `user_${userId}`;

  // Subscribe to the user channel
  useChannel(userChannelName, "conversation.new_message", (message) => {
    console.log("message", message);

    setMessages((prevMessages) => [...prevMessages, message]);
  });

  return (
    <div className="flex flex-col h-full">
      <div className="p-4 border-b">
        <h3 className="text-md font-semibold text-gray-700">
          User Channel Messages ({userChannelName})
        </h3>
        <p className="text-sm text-gray-500">
          Messages received on user channel
        </p>
      </div>
      <div className="flex-1 overflow-y-auto p-4 space-y-2">
        {messages.length === 0 ? (
          <div className="text-center text-gray-500 mt-8">
            No messages on user channel yet
          </div>
        ) : (
          messages.map((msg: Message) => (
            <MessageView key={msg.id} message={msg} />
          ))
        )}
      </div>
    </div>
  );
}
