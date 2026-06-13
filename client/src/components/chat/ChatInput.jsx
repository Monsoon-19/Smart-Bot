import { useState, useRef, useCallback } from 'react';
import { useChat } from '../../hooks/useChat';
import { useToast } from '../../hooks/useToast';
import { uploadImage, uploadDocument } from '../../services/uploadService';
import ImagePreview from './ImagePreview';
import FilePreview from './FilePreview';

const ChatInput = () => {
  const [input, setInput] = useState('');
  const [attachedFiles, setAttachedFiles] = useState([]);
  const [uploading, setUploading] = useState(false);
  const [isDragOver, setIsDragOver] = useState(false);
  const { sendMessage, isStreaming, stopStreaming } = useChat();
  const { error: showError } = useToast();
  const textareaRef = useRef(null);
  const fileInputRef = useRef(null);
  const imageInputRef = useRef(null);

  const handleSubmit = async () => {
    if ((!input.trim() && attachedFiles.length === 0) || isStreaming) return;

    const attachments = attachedFiles.map((f) => ({
      name: f.name,
      type: f.type,
      url: f.url,
      size: f.size,
    }));

    const msg = input.trim();
    setInput('');
    setAttachedFiles([]);
    if (textareaRef.current) textareaRef.current.style.height = 'auto';

    await sendMessage(msg, attachments);
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSubmit();
    }
  };

  const handleTextareaChange = (e) => {
    setInput(e.target.value);
    // Auto-resize
    const el = e.target;
    el.style.height = 'auto';
    el.style.height = `${Math.min(el.scrollHeight, 200)}px`;
  };

  const handleFileUpload = useCallback(async (files, type) => {
    setUploading(true);
    try {
      for (const file of files) {
        let result;
        if (type === 'image') {
          const { data } = await uploadImage(file);
          result = data.file;
        } else {
          const { data } = await uploadDocument(file);
          result = data.file;
        }
        setAttachedFiles((prev) => [...prev, result]);
      }
    } catch (err) {
      showError(err.response?.data?.message || 'Upload failed');
    } finally {
      setUploading(false);
    }
  }, [showError]);

  const handleDrop = useCallback((e) => {
    e.preventDefault();
    setIsDragOver(false);
    const files = Array.from(e.dataTransfer.files);
    const images = files.filter((f) => f.type.startsWith('image/'));
    const docs = files.filter((f) => !f.type.startsWith('image/'));
    if (images.length) handleFileUpload(images, 'image');
    if (docs.length) handleFileUpload(docs, 'document');
  }, [handleFileUpload]);

  const removeFile = (idx) => {
    setAttachedFiles((prev) => prev.filter((_, i) => i !== idx));
  };

  return (
    <div className="border-t border-dark-100 dark:border-dark-800 bg-white dark:bg-dark-950 p-4">
      <div className="max-w-4xl mx-auto">
        {/* Attached files preview */}
        {attachedFiles.length > 0 && (
          <div className="flex flex-wrap gap-2 mb-3">
            {attachedFiles.map((file, i) => (
              file.type?.startsWith('image/') ? (
                <ImagePreview key={i} url={file.url} onRemove={() => removeFile(i)} />
              ) : (
                <FilePreview key={i} file={file} onRemove={() => removeFile(i)} />
              )
            ))}
          </div>
        )}

        {/* Input area */}
        <div
          className={`relative flex items-end gap-2 rounded-2xl border-2 transition-colors p-3 ${
            isDragOver ? 'border-primary-500 bg-primary-50 dark:bg-primary-950/20' : 'border-dark-200 dark:border-dark-700 focus-within:border-primary-500'
          }`}
          onDragOver={(e) => { e.preventDefault(); setIsDragOver(true); }}
          onDragLeave={() => setIsDragOver(false)}
          onDrop={handleDrop}
        >
          {/* Upload buttons */}
          <div className="flex gap-1">
            <input ref={imageInputRef} type="file" accept="image/jpeg,image/png,image/webp" className="hidden" onChange={(e) => handleFileUpload(Array.from(e.target.files), 'image')} />
            <input ref={fileInputRef} type="file" accept=".pdf,.txt,.docx" className="hidden" onChange={(e) => handleFileUpload(Array.from(e.target.files), 'document')} />
            <button
              onClick={() => imageInputRef.current?.click()}
              className="p-1.5 rounded-lg text-dark-400 hover:text-dark-600 dark:hover:text-dark-300 hover:bg-dark-100 dark:hover:bg-dark-800 transition-colors"
              title="Upload image"
              disabled={uploading}
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" /></svg>
            </button>
            <button
              onClick={() => fileInputRef.current?.click()}
              className="p-1.5 rounded-lg text-dark-400 hover:text-dark-600 dark:hover:text-dark-300 hover:bg-dark-100 dark:hover:bg-dark-800 transition-colors"
              title="Upload document"
              disabled={uploading}
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15.172 7l-6.586 6.586a2 2 0 102.828 2.828l6.414-6.586a4 4 0 00-5.656-5.656l-6.415 6.585a6 6 0 108.486 8.486L20.5 13" /></svg>
            </button>
          </div>

          {/* Textarea */}
          <textarea
            ref={textareaRef}
            value={input}
            onChange={handleTextareaChange}
            onKeyDown={handleKeyDown}
            placeholder={isDragOver ? 'Drop files here...' : 'Message AI...'}
            className="flex-1 resize-none bg-transparent text-dark-900 dark:text-dark-100 placeholder-dark-400 focus:outline-none text-[15px] max-h-[200px] py-1"
            rows={1}
            disabled={uploading}
          />

          {/* Send / Stop button */}
          {isStreaming ? (
            <button
              onClick={stopStreaming}
              className="p-2 rounded-xl bg-red-500 hover:bg-red-600 text-white transition-colors shrink-0"
              title="Stop generating"
            >
              <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24"><rect x="6" y="6" width="12" height="12" rx="2" /></svg>
            </button>
          ) : (
            <button
              onClick={handleSubmit}
              disabled={!input.trim() && attachedFiles.length === 0}
              className="p-2 rounded-xl bg-primary-600 hover:bg-primary-700 text-white transition-colors disabled:opacity-30 disabled:cursor-not-allowed shrink-0"
              title="Send message"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 19V5m0 0l-7 7m7-7l7 7" /></svg>
            </button>
          )}
        </div>

        {uploading && <p className="text-xs text-dark-400 mt-2 text-center">Uploading...</p>}
        <p className="text-xs text-dark-400 mt-2 text-center">Press Enter to send, Shift+Enter for new line</p>
      </div>
    </div>
  );
};

export default ChatInput;
