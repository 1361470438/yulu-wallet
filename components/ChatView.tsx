import React, { useState, useEffect, useRef } from 'react';
import { Send, Trash2, Bot, User, Loader2, Sparkles } from 'lucide-react';
import { Transaction, AppSettings, ChatMessage } from '../types';
import { chatWithAI } from '../services/geminiService';

interface Props {
  transactions: Transaction[];
  settings: AppSettings;
}

const STORAGE_KEY_CHAT = 'yulu_wallet_chat_history';

const INITIAL_MESSAGE: ChatMessage = {
  role: 'model',
  content: '你好！我是你的毒舌资产管理大师。我已经看过了你的账本，想聊聊你的财务状况吗？😎'
};

export const ChatView: React.FC<Props> = ({ transactions, settings }) => {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const savedChat = localStorage.getItem(STORAGE_KEY_CHAT);
    if (savedChat) {
      try {
        setMessages(JSON.parse(savedChat));
      } catch (e) {
        setMessages([INITIAL_MESSAGE]);
      }
    } else {
      // Initial welcome message
      setMessages([INITIAL_MESSAGE]);
    }
  }, []);

  useEffect(() => {
    if (messages.length > 0) {
      localStorage.setItem(STORAGE_KEY_CHAT, JSON.stringify(messages));
    }
    scrollToBottom();
  }, [messages]);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  const handleSend = async () => {
    if (!input.trim() || isLoading) return;

    const userMsg: ChatMessage = { role: 'user', content: input };
    const newHistory = [...messages, userMsg];
    
    setMessages(newHistory);
    setInput('');
    setIsLoading(true);

    try {
      const reply = await chatWithAI(newHistory, transactions, settings);
      setMessages(prev => [...prev, { role: 'model', content: reply }]);
    } catch (error) {
      console.error(error);
      setMessages(prev => [...prev, { role: 'model', content: '哎呀，我的大脑短路了，请检查网络或配置再试一次。😵‍💫' }]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleClear = () => {
    if (confirm('确定要清除对话记录吗？')) {
      // Restore to the initial welcome state
      setMessages([INITIAL_MESSAGE]);
      localStorage.setItem(STORAGE_KEY_CHAT, JSON.stringify([INITIAL_MESSAGE]));
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  return (
    <div className="flex flex-col h-full bg-white relative">
      {/* Header */}
      <div className="flex items-center justify-between p-4 border-b border-gray-100 bg-white sticky top-0 z-10">
        <div className="flex items-center gap-2">
          <div className="p-2 bg-indigo-100 rounded-full text-indigo-600">
            <Sparkles size={20} />
          </div>
          <div>
            <h2 className="font-bold text-gray-800">资产管理大师</h2>
            <p className="text-[10px] text-gray-500">毒舌但在理 • 懂你的每一笔消费</p>
          </div>
        </div>
        <button 
          onClick={handleClear}
          className="p-2 text-gray-400 hover:bg-gray-100 hover:text-red-500 rounded-full transition-colors"
          title="清除对话"
        >
          <Trash2 size={18} />
        </button>
      </div>

      {/* Messages Area */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4 pb-20 bg-slate-50">
        {messages.map((msg, idx) => (
          <div 
            key={idx} 
            className={`flex items-start gap-3 ${msg.role === 'user' ? 'flex-row-reverse' : ''}`}
          >
            <div className={`
              w-8 h-8 rounded-full flex items-center justify-center shrink-0
              ${msg.role === 'user' ? 'bg-indigo-500 text-white' : 'bg-white border border-gray-200 text-indigo-600'}
            `}>
              {msg.role === 'user' ? <User size={14} /> : <Bot size={16} />}
            </div>
            
            <div className={`
              max-w-[75%] p-3 rounded-2xl text-sm leading-relaxed shadow-sm
              ${msg.role === 'user' 
                ? 'bg-indigo-500 text-white rounded-tr-sm' 
                : 'bg-white text-gray-700 border border-gray-100 rounded-tl-sm'}
            `}>
              {msg.content}
            </div>
          </div>
        ))}
        {isLoading && (
          <div className="flex items-start gap-3">
             <div className="w-8 h-8 rounded-full bg-white border border-gray-200 text-indigo-600 flex items-center justify-center">
               <Bot size={16} />
             </div>
             <div className="bg-white p-3 rounded-2xl rounded-tl-sm shadow-sm border border-gray-100">
               <Loader2 size={16} className="animate-spin text-gray-400" />
             </div>
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Input Area */}
      <div className="p-3 bg-white border-t border-gray-100 absolute bottom-0 left-0 right-0">
        <div className="flex items-end gap-2 bg-gray-50 p-2 rounded-2xl border border-gray-200 focus-within:ring-2 focus-within:ring-indigo-100 focus-within:border-indigo-300 transition-all">
          <textarea
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="问问我对你最近消费的看法..."
            className="flex-1 bg-transparent border-none focus:ring-0 text-sm max-h-24 resize-none py-2 px-1 text-gray-700 placeholder:text-gray-400"
            rows={1}
            style={{ minHeight: '40px' }}
          />
          <button
            onClick={handleSend}
            disabled={!input.trim() || isLoading}
            className={`
              p-2 rounded-xl mb-0.5 transition-all
              ${input.trim() && !isLoading 
                ? 'bg-indigo-600 text-white hover:bg-indigo-700 shadow-md' 
                : 'bg-gray-200 text-gray-400 cursor-not-allowed'}
            `}
          >
            <Send size={18} />
          </button>
        </div>
      </div>
    </div>
  );
};