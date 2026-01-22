// src/Messages.tsx
import type { Message } from "ably";
import { useChannel } from "ably/react";
import { useEffect, useMemo, useState } from "react";
import { getRoleFromToken, getUserIdFromToken } from "./utils/jwt";

function MessageView({ message }: { message: Message }) {
  const isMine = message.clientId === "my-first-client";
  return (
    <p
      className={`py-1 px-2 shadow-sm ${
        isMine ? "bg-green-100 text-gray-800" : "bg-blue-50 text-gray-800"
      }`}
    >
      {message.data.content}
    </p>
  );
}

export function Messages({
  channelName,
  token,
}: {
  channelName: string;
  token: string;
}) {
  const [messages, setMessages] = useState<Message[]>([]);
  const [inputValue, setInputValue] = useState("");

  // Extract role from token
  const userRole = useMemo(() => getRoleFromToken(token), [token]);

  // Subscribe to messages on the current channel
  const { publish } = useChannel(
    channelName || "",
    "message.new",
    (message) => {
      console.log(
        "new message in conversation channel",
        channelName,
        "current user = ",
        getUserIdFromToken(token),
        message
      );

      setMessages((prevMessages) => [...prevMessages, message]);
    }
  );

  // Reset messages when channel changes
  useEffect(() => {
    setMessages([]);
  }, [channelName]);

  const handlePublish = () => {
    if (!inputValue.trim() || !channelName) return;

    publish({
      name: "message.new",
      data: {
        content: inputValue.trim(),
        senderRole: userRole,
      },
    }).catch((err) => console.error("Error publishing message", err));

    setInputValue("");
  };

  return (
    <div className="flex flex-col h-full">
      <div className="flex-1 overflow-y-auto p-4 space-y-2">
        {messages.map((msg: Message) => (
          <MessageView key={msg.id} message={msg} />
        ))}
      </div>
      <div className="border-t p-4 flex gap-2">
        <input
          type="text"
          placeholder="Type your message..."
          className="flex-1 px-4 py-2 border rounded bg-black"
          value={inputValue}
          onChange={(e) => setInputValue(e.target.value)}
          onKeyDown={(event) => {
            if (event.key === "Enter") {
              handlePublish();
            }
          }}
        />
        <button
          className="bg-blue-500 text-white px-4 h-10 flex items-center justify-center rounded hover:bg-blue-600 transition-colors"
          onClick={handlePublish}
        >
          Publish
        </button>
      </div>
    </div>
  );
}
