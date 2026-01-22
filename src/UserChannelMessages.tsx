// src/UserChannelMessages.tsx
import type { Message } from "ably";
import { useAbly, useChannel } from "ably/react";
import { useState } from "react";
import { useChatStore } from "./store/chat-ui-store";

function MessageView({ message }: { message: Message }) {
  // const payload =
  //   typeof message.data.data === "string"
  //     ? JSON.parse(message.data.data)
  //     : message.data.data;

  return (
    <div className="p-3 mb-2 bg-yellow-50 border-l-4 border-yellow-400 rounded">
      {/* <p className="text-sm text-gray-600 mb-1">User Channel Message</p> */}
      <p className="text-gray-800">{message.data.content}</p>;
      {message.timestamp && (
        <p className="text-xs text-gray-500 mt-1">
          {new Date(message.timestamp).toLocaleTimeString()}
        </p>
      )}
    </div>
  );
}

export function UserChannelMessages({ userId }: { userId: string }) {
  const [messages, setMessages] = useState<Message[]>([]);
  const activeConversations = useChatStore((s) => s.activeConversations);
  const userChannelName = `user_${userId}`;

  const ably = useAbly();

  // Subscribe to the user channel
  useChannel(userChannelName, "message.new", (message) => {
    console.log(
      "new message in user channel" + userChannelName,
      "current user",
      userId,
      message
    );

    const conversationChannel = `conversation_${message.data.conversationId}`;

    ably.channels.get(conversationChannel).publish({
      name: "message.delivered",
      data: {
        recipientId: userId,
        messageId: message.data.id,
      },
    });

    setMessages((prevMessages) => [...prevMessages, message]);
  });

  useChannel(userChannelName, "message.persisted", (message) => {
    console.log(
      "message persisted event in user channel" + userChannelName,
      message
    );

    const conversationChannel = `conversation_${message.data.conversationId}`;

    // Find if this conversation is active for the current user
    const activeConversation = activeConversations.find(
      (conv) =>
        conv.conversationId === conversationChannel && conv.userId === userId
    );

    console.log(
      "active conversation",
      activeConversation?.conversationId,
      "conversation channel",
      conversationChannel,
      "activated userId",
      activeConversation?.userId,
      "current user",
      userId
    );

    // Send seen events
    // Rules for sending seen events
    // 1. Current user is not the sender of the message.
    // 2. Current user's active conversation equals the conversation in which persist event came.
    // 3. The activator of conversation equals the current user id. (This check is not required for single user in 1 app)
    if (
      message.data.senderId !== userId &&
      activeConversation &&
      activeConversation.conversationId === conversationChannel &&
      activeConversation.userId === userId
    ) {
      console.log("publishing seen for user", userId);

      ably.channels.get(conversationChannel).publish({
        name: "message.seen",
        data: {
          recipientId: userId,
          messageId: message.data.id,
        },
      });
    } else {
      console.log("skipping seen publish for ", userId);
    }
  });

  useChannel(userChannelName, "message.delivered", (message) => {
    if (message.data.senderId === userId) {
      console.log(
        "received message delivered event" + userChannelName,
        "current user",
        userId,
        message
      );
    }
  });

  useChannel(userChannelName, "message.seen", (message) => {
    if (message.data.senderId === userId) {
      console.log(
        "received message seen event" + userChannelName,
        "current user",
        userId,
        message
      );
    }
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
