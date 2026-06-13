import { createContext, useState, useCallback, useRef } from 'react';
import * as chatService from '../services/chatService';

export const ChatContext = createContext(null);

export const ChatProvider = ({ children }) => {
  const [conversations, setConversations] = useState([]);
  const [activeConversation, setActiveConversation] = useState(null);
  const [messages, setMessages] = useState([]);
  const [isStreaming, setIsStreaming] = useState(false);
  const [streamingContent, setStreamingContent] = useState('');
  const [loading, setLoading] = useState(false);
  const [pagination, setPagination] = useState({ totalPages: 1, totalCount: 0, currentPage: 1 });
  const abortControllerRef = useRef(null);

  const fetchConversations = useCallback(async (params = {}) => {
    try {
      setLoading(true);
      const { data } = await chatService.getConversations(params);
      if (params.page && params.page > 1) {
        setConversations((prev) => [...prev, ...data.conversations]);
      } else {
        setConversations(data.conversations);
      }
      setPagination({ totalPages: data.totalPages, totalCount: data.totalCount, currentPage: data.currentPage });
    } catch (error) {
      console.error('Failed to fetch conversations:', error);
    } finally {
      setLoading(false);
    }
  }, []);

  const fetchMessages = useCallback(async (conversationId) => {
    try {
      const { data } = await chatService.getMessages(conversationId);
      setMessages(data);
    } catch (error) {
      console.error('Failed to fetch messages:', error);
    }
  }, []);

  const selectConversation = useCallback(async (conversation) => {
    setActiveConversation(conversation);
    if (conversation) {
      await fetchMessages(conversation._id);
    } else {
      setMessages([]);
    }
  }, [fetchMessages]);

  const sendMessage = useCallback(async (content, attachments = []) => {
    let conversationId = activeConversation?._id;

    // Optimistically add user message
    const tempUserMsg = {
      _id: `temp-${Date.now()}`,
      role: 'user',
      content,
      attachments,
      timestamp: new Date().toISOString(),
    };
    setMessages((prev) => [...prev, tempUserMsg]);
    setIsStreaming(true);
    setStreamingContent('');

    const abortController = new AbortController();
    abortControllerRef.current = abortController;

    try {
      const response = await chatService.sendMessageStream(
        { conversationId, content, attachments },
        abortController.signal,
      );

      const reader = response.body.getReader();
      const decoder = new TextDecoder();
      let fullContent = '';
      let newConversationId = conversationId;

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;

        const chunk = decoder.decode(value);
        const lines = chunk.split('\n');

        for (const line of lines) {
          if (!line.startsWith('data: ')) continue;
          const data = line.slice(6);
          if (data === '[DONE]') continue;

          try {
            const parsed = JSON.parse(data);

            if (parsed.type === 'meta') {
              newConversationId = parsed.conversationId;
              // Replace temp user message ID
              if (parsed.userMessageId) {
                setMessages((prev) => prev.map((m) => m._id === tempUserMsg._id ? { ...m, _id: parsed.userMessageId } : m));
              }
            } else if (parsed.type === 'content') {
              fullContent += parsed.content;
              setStreamingContent(fullContent);
            } else if (parsed.type === 'done') {
              // Add assistant message
              setMessages((prev) => [...prev, {
                _id: parsed.messageId,
                role: 'assistant',
                content: fullContent,
                timestamp: new Date().toISOString(),
              }]);
              setStreamingContent('');
            } else if (parsed.type === 'title') {
              // Update conversation title
              setActiveConversation((prev) => prev ? { ...prev, title: parsed.title } : prev);
              setConversations((prev) => prev.map((c) => c._id === newConversationId ? { ...c, title: parsed.title } : c));
            } else if (parsed.type === 'error') {
              console.error('Stream error:', parsed.message);
              // Show error as an assistant message so user can see it
              setMessages((prev) => [...prev, {
                _id: `error-${Date.now()}`,
                role: 'assistant',
                content: `⚠️ **Error:** ${parsed.message}`,
                timestamp: new Date().toISOString(),
              }]);
              setStreamingContent('');
            } else if (parsed.type === 'stopped') {
              if (fullContent) {
                setMessages((prev) => [...prev, {
                  _id: `stopped-${Date.now()}`,
                  role: 'assistant',
                  content: fullContent,
                  timestamp: new Date().toISOString(),
                }]);
              }
              setStreamingContent('');
            }
          } catch {
            // Skip malformed JSON
          }
        }
      }

      // If conversation was auto-created, update state
      if (!conversationId && newConversationId) {
        const newConv = { _id: newConversationId, title: 'New Chat', updatedAt: new Date().toISOString() };
        setActiveConversation((prev) => ({ ...newConv, ...prev, _id: newConversationId }));
        setConversations((prev) => [newConv, ...prev]);
      }

      // Refresh conversations to get updated order
      fetchConversations();
    } catch (error) {
      if (error.name !== 'AbortError') {
        console.error('Send message failed:', error);
      }
    } finally {
      setIsStreaming(false);
      setStreamingContent('');
      abortControllerRef.current = null;
    }
  }, [activeConversation, fetchConversations]);

  const stopStreaming = useCallback(() => {
    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
    }
  }, []);

  const regenerateMessage = useCallback(async (messageId) => {
    setIsStreaming(true);
    setStreamingContent('');

    const abortController = new AbortController();
    abortControllerRef.current = abortController;

    // Remove the old assistant response following this message
    setMessages((prev) => {
      const idx = prev.findIndex((m) => m._id === messageId);
      if (idx === -1) return prev;
      return prev.slice(0, idx + 1);
    });

    try {
      const response = await chatService.regenerateStream(messageId, abortController.signal);
      const reader = response.body.getReader();
      const decoder = new TextDecoder();
      let fullContent = '';

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;

        const chunk = decoder.decode(value);
        const lines = chunk.split('\n');

        for (const line of lines) {
          if (!line.startsWith('data: ')) continue;
          const data = line.slice(6);
          if (data === '[DONE]') continue;

          try {
            const parsed = JSON.parse(data);
            if (parsed.type === 'content') {
              fullContent += parsed.content;
              setStreamingContent(fullContent);
            } else if (parsed.type === 'done') {
              setMessages((prev) => [...prev, {
                _id: parsed.messageId,
                role: 'assistant',
                content: fullContent,
                timestamp: new Date().toISOString(),
              }]);
              setStreamingContent('');
            }
          } catch { /* skip */ }
        }
      }
    } catch (error) {
      if (error.name !== 'AbortError') console.error('Regenerate failed:', error);
    } finally {
      setIsStreaming(false);
      setStreamingContent('');
      abortControllerRef.current = null;
    }
  }, []);

  const editMsg = useCallback(async (messageId, newContent) => {
    await chatService.editMessage(messageId, newContent);
    // Refresh messages to get the updated state (edits + truncation)
    if (activeConversation) {
      await fetchMessages(activeConversation._id);
    }
  }, [activeConversation, fetchMessages]);

  const deleteMsg = useCallback(async (messageId) => {
    await chatService.deleteMessage(messageId);
    setMessages((prev) => prev.filter((m) => m._id !== messageId));
  }, []);

  const createNewChat = useCallback(() => {
    setActiveConversation(null);
    setMessages([]);
  }, []);

  const removeConversation = useCallback(async (id) => {
    await chatService.deleteConversation(id);
    setConversations((prev) => prev.filter((c) => c._id !== id));
    if (activeConversation?._id === id) {
      setActiveConversation(null);
      setMessages([]);
    }
  }, [activeConversation]);

  const renameConversation = useCallback(async (id, title) => {
    await chatService.updateConversation(id, { title });
    setConversations((prev) => prev.map((c) => c._id === id ? { ...c, title } : c));
    if (activeConversation?._id === id) {
      setActiveConversation((prev) => ({ ...prev, title }));
    }
  }, [activeConversation]);

  const clearAll = useCallback(async () => {
    await chatService.deleteAllConversations();
    setConversations([]);
    setActiveConversation(null);
    setMessages([]);
  }, []);

  return (
    <ChatContext.Provider value={{
      conversations, activeConversation, messages, isStreaming, streamingContent,
      loading, pagination, fetchConversations, selectConversation, sendMessage,
      stopStreaming, regenerateMessage, editMsg, deleteMsg, createNewChat,
      removeConversation, renameConversation, clearAll,
    }}>
      {children}
    </ChatContext.Provider>
  );
};
