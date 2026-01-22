import type { Message } from "ably";

export interface ChatMessage extends Message {
  status: string;
}
