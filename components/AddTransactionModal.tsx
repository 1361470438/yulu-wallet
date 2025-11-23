import React, { useState, useRef, useEffect } from 'react';
import { X, Mic, Image as ImageIcon, Send, Loader2, Camera } from 'lucide-react';
import { parseTransactionWithAI } from '../services/geminiService';
import { Transaction, TransactionType, AppSettings } from '../types';

interface Props {
  isOpen: boolean;
  onClose: () => void;
  onSave: (transaction: Transaction) => void;
  settings: AppSettings;
}

export const AddTransactionModal: React.FC<Props> = ({ isOpen, onClose, onSave, settings }) => {
  const [text, setText] = useState('');
  const [isListening, setIsListening] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [previewImage, setPreviewImage] = useState<string | null>(null);
  
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Reset state when opened
  useEffect(() => {
    if (isOpen) {
      setText('');
      setPreviewImage(null);
      setIsProcessing(false);
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const handleVoiceInput = () => {
    // Simple Web Speech API Implementation
    if (!('webkitSpeechRecognition' in window) && !('SpeechRecognition' in window)) {
      alert('您的浏览器不支持语音输入');
      return;
    }

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    const recognition = new SpeechRecognition();
    recognition.lang = 'zh-CN';
    recognition.continuous = false;
    
    recognition.onstart = () => setIsListening(true);
    
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    recognition.onresult = (event: any) => {
      const transcript = event.results[0][0].transcript;
      setText(prev => prev + (prev ? ' ' : '') + transcript);
      setIsListening(false);
    };

    recognition.onerror = () => setIsListening(false);
    recognition.onend = () => setIsListening(false);

    recognition.start();
  };

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setPreviewImage(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSubmit = async () => {
    if (!text && !previewImage) return;

    setIsProcessing(true);
    try {
      // Pass settings to the service
      const result = await parseTransactionWithAI(text, previewImage || undefined, settings);
      
      const newTransaction: Transaction = {
        id: crypto.randomUUID(),
        amount: result.amount,
        category: result.category,
        merchant: result.merchant,
        date: result.date,
        description: result.description,
        type: TransactionType.EXPENSE,
        aiReply: result.reply,
        imageUrl: previewImage || undefined
      };

      onSave(newTransaction);
      onClose();
    } catch (error) {
      console.error(error);
      alert('AI 解析失败，请检查网络或配置');
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/50 backdrop-blur-sm transition-opacity">
      <div className="bg-white w-full max-w-md sm:rounded-2xl rounded-t-2xl shadow-2xl p-6 animate-in slide-in-from-bottom duration-300">
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-xl font-bold text-gray-800">记一笔</h2>
          <button onClick={onClose} className="p-2 bg-gray-100 rounded-full hover:bg-gray-200">
            <X size={20} className="text-gray-600" />
          </button>
        </div>

        {/* Image Preview */}
        {previewImage && (
          <div className="mb-4 relative rounded-lg overflow-hidden h-32 w-full bg-gray-50 border border-gray-200">
            <img src={previewImage} alt="Receipt" className="w-full h-full object-cover" />
            <button 
              onClick={() => setPreviewImage(null)}
              className="absolute top-2 right-2 bg-black/60 text-white p-1 rounded-full"
            >
              <X size={14} />
            </button>
          </div>
        )}

        {/* Text Input */}
        <div className="relative mb-4">
          <textarea
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder="输入如: '今天中午在麦当劳吃了35元' 或上传票据..."
            className="w-full p-4 bg-gray-50 rounded-xl border-none focus:ring-2 focus:ring-indigo-500 min-h-[100px] resize-none text-gray-700"
          />
        </div>

        {/* Action Buttons */}
        <div className="flex items-center gap-3">
          <button 
            onClick={handleVoiceInput}
            className={`p-3 rounded-full transition-colors ${isListening ? 'bg-red-500 text-white animate-pulse' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'}`}
            title="语音输入"
          >
            <Mic size={22} />
          </button>
          
          <button 
            onClick={() => fileInputRef.current?.click()}
            className="p-3 bg-gray-100 text-gray-600 rounded-full hover:bg-gray-200"
            title="上传图片"
          >
            <Camera size={22} />
          </button>
          <input 
            type="file" 
            ref={fileInputRef} 
            className="hidden" 
            accept="image/*"
            onChange={handleImageUpload}
          />

          <button 
            onClick={handleSubmit}
            disabled={isProcessing || (!text && !previewImage)}
            className="flex-1 bg-indigo-600 text-white p-3 rounded-xl font-semibold shadow-lg hover:bg-indigo-700 disabled:opacity-50 disabled:cursor-not-allowed flex justify-center items-center gap-2"
          >
            {isProcessing ? (
              <>
                <Loader2 size={20} className="animate-spin" />
                AI 解析中...
              </>
            ) : (
              <>
                <Send size={18} />
                生成账单
              </>
            )}
          </button>
        </div>
        
        <p className="mt-4 text-xs text-center text-gray-400">
          Powered by Gemini 2.5 Flash • 支持语音、文字、票据识别
        </p>
      </div>
    </div>
  );
};