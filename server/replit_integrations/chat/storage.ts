import { conversations, messages } from "@shared/schema";

export interface IChatStorage {
  getConversation(id: number): Promise<typeof conversations.$inferSelect | undefined>;
  getAllConversations(): Promise<(typeof conversations.$inferSelect)[]>;
  createConversation(title: string): Promise<typeof conversations.$inferSelect>;
  deleteConversation(id: number): Promise<void>;
  getMessagesByConversation(conversationId: number): Promise<(typeof messages.$inferSelect)[]>;
  createMessage(conversationId: number, role: string, content: string): Promise<typeof messages.$inferSelect>;
}

export class MemChatStorage implements IChatStorage {
  private conversations: (typeof conversations.$inferSelect)[] = [];
  private messages: (typeof messages.$inferSelect)[] = [];
  private currentIds = { conversations: 1, messages: 1 };

  async getConversation(id: number) {
    return this.conversations.find(c => c.id === id);
  }

  async getAllConversations() {
    return [...this.conversations].sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime());
  }

  async createConversation(title: string) {
    const conversation: typeof conversations.$inferSelect = {
      id: this.currentIds.conversations++,
      title,
      createdAt: new Date()
    };
    this.conversations.push(conversation);
    return conversation;
  }

  async deleteConversation(id: number) {
    this.messages = this.messages.filter(m => m.conversationId !== id);
    this.conversations = this.conversations.filter(c => c.id !== id);
  }

  async getMessagesByConversation(conversationId: number) {
    return this.messages
      .filter(m => m.conversationId === conversationId)
      .sort((a, b) => a.createdAt.getTime() - b.createdAt.getTime());
  }

  async createMessage(conversationId: number, role: string, content: string) {
    const message: typeof messages.$inferSelect = {
      id: this.currentIds.messages++,
      conversationId,
      role,
      content,
      createdAt: new Date()
    };
    this.messages.push(message);
    return message;
  }
}

export const chatStorage: IChatStorage = new MemChatStorage();

