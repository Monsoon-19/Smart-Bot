import { useRef, useEffect } from 'react';
import { useChat } from '../../hooks/useChat';
import MessageBubble from './MessageBubble';
import TypingIndicator from './TypingIndicator';
import EmptyState from './EmptyState';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import CodeBlock from './CodeBlock';

const ChatArea = () => {
  const { messages, isStreaming, streamingContent, activeConversation } = useChat();
  const bottomRef = useRef(null);

  // Auto-scroll to bottom
  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, streamingContent]);

  if (!activeConversation && messages.length === 0) {
    return <EmptyState />;
  }

  return (
    <div className="flex-1 overflow-y-auto">
      <div className="max-w-4xl mx-auto">
        {messages.map((msg) => (
          <MessageBubble key={msg._id} message={msg} />
        ))}

        {/* Streaming response */}
        {isStreaming && streamingContent && (
          <div className="group flex gap-4 px-4 py-6 md:px-8 lg:px-16 xl:px-32 bg-dark-50/50 dark:bg-dark-900/50 animate-fade-in">
            <div className="w-7 h-7 bg-gradient-to-br from-primary-500 to-violet-600 rounded-full flex items-center justify-center shrink-0">
              <svg className="w-4 h-4 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" /></svg>
            </div>
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2 mb-1">
                <span className="text-sm font-semibold text-dark-800 dark:text-dark-200">AI</span>
              </div>
              <div className="markdown-content text-dark-800 dark:text-dark-200 text-[15px]">
                <ReactMarkdown
                  remarkPlugins={[remarkGfm]}
                  components={{
                    code({ inline, className, children, ...props }) {
                      if (inline) return <code className={className} {...props}>{children}</code>;
                      return <CodeBlock className={className}>{children}</CodeBlock>;
                    },
                  }}
                >
                  {streamingContent}
                </ReactMarkdown>
                <span className="inline-block w-2 h-5 bg-primary-500 animate-pulse ml-0.5" />
              </div>
            </div>
          </div>
        )}

        {isStreaming && !streamingContent && <TypingIndicator />}

        <div ref={bottomRef} />
      </div>
    </div>
  );
};

export default ChatArea;
