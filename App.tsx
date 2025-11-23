import React, { useState, useEffect } from 'react';
import { Plus, Wallet, PieChart, List, Settings, RotateCcw, Save, Search, Check, MessageCircle } from 'lucide-react';
import { Transaction, TransactionType, AppSettings, Tab } from './types';
import { TransactionItem } from './components/TransactionItem';
import { AnalysisCharts } from './components/Charts';
import { AddTransactionModal } from './components/AddTransactionModal';
import { EditTransactionModal } from './components/EditTransactionModal';
import { ChatView } from './components/ChatView';

const STORAGE_KEY = 'yulu_wallet_data';
const SETTINGS_KEY = 'yulu_wallet_settings';

const DEFAULT_SETTINGS: AppSettings = {
  apiKey: '',
  baseUrl: '',
  modelName: ''
};

const App: React.FC = () => {
  const [activeTab, setActiveTab] = useState<Tab>(Tab.HOME);
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isSaveSuccessOpen, setIsSaveSuccessOpen] = useState(false);
  
  // Search & Edit State
  const [searchQuery, setSearchQuery] = useState('');
  const [editingTransaction, setEditingTransaction] = useState<Transaction | null>(null);

  // Settings State
  const [settings, setSettings] = useState<AppSettings>(DEFAULT_SETTINGS);
  const [tempSettings, setTempSettings] = useState<AppSettings>(DEFAULT_SETTINGS);

  // Load data & settings
  useEffect(() => {
    const savedData = localStorage.getItem(STORAGE_KEY);
    if (savedData) {
      try {
        setTransactions(JSON.parse(savedData));
      } catch (e) {
        console.error("Failed to load data", e);
      }
    }

    const savedSettings = localStorage.getItem(SETTINGS_KEY);
    if (savedSettings) {
      try {
        const parsed = JSON.parse(savedSettings);
        setSettings(parsed);
        setTempSettings(parsed);
      } catch (e) {
        console.error("Failed to load settings", e);
      }
    }
  }, []);

  // Save data
  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(transactions));
  }, [transactions]);

  const handleSaveTransaction = (newTx: Transaction) => {
    setTransactions(prev => [newTx, ...prev]);
  };

  const handleUpdateTransaction = (updatedTx: Transaction) => {
    setTransactions(prev => prev.map(t => t.id === updatedTx.id ? updatedTx : t));
    setEditingTransaction(null);
  };

  const handleDeleteTransaction = (id: string) => {
    setTransactions(prev => prev.filter(t => t.id !== id));
    setEditingTransaction(null);
  };

  const handleSaveSettings = () => {
    setSettings(tempSettings);
    localStorage.setItem(SETTINGS_KEY, JSON.stringify(tempSettings));
    setIsSaveSuccessOpen(true);
  };

  const handleRestoreDefaults = () => {
    if (confirm('确定要恢复默认设置吗？自定义 API 配置将被清除。')) {
      setSettings(DEFAULT_SETTINGS);
      setTempSettings(DEFAULT_SETTINGS);
      localStorage.removeItem(SETTINGS_KEY);
    }
  };

  const totalExpense = transactions
    .filter(t => t.type === TransactionType.EXPENSE)
    .reduce((acc, t) => acc + t.amount, 0);

  // Search Filter
  const filteredTransactions = transactions.filter(t => {
    const q = searchQuery.toLowerCase();
    return (
        t.merchant.toLowerCase().includes(q) ||
        (t.description || '').toLowerCase().includes(q) ||
        t.category.includes(q)
    );
  });

  const renderContent = () => {
    if (activeTab === Tab.CHAT) {
        return (
            <div className="h-screen pb-16 animate-in fade-in duration-300">
                <ChatView transactions={transactions} settings={settings} />
            </div>
        );
    }

    if (activeTab === Tab.STATS) {
      return (
        <div className="p-4 pb-24 animate-in fade-in duration-300">
          <h1 className="text-2xl font-bold text-gray-800 mb-6">数据分析</h1>
          <AnalysisCharts transactions={transactions} />
        </div>
      );
    }

    if (activeTab === Tab.SETTINGS) {
        return (
            <div className="p-4 pb-24 animate-in fade-in duration-300">
                <h1 className="text-2xl font-bold text-gray-800 mb-6">设置</h1>
                
                {/* AI Configuration Card */}
                <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 mb-6">
                    <div className="flex items-center gap-3 mb-4 border-b border-gray-50 pb-2">
                        <div className="p-2 bg-indigo-100 rounded-lg text-indigo-600">
                            <Settings size={20}/>
                        </div>
                        <div>
                            <h3 className="font-bold text-gray-800">模型设置</h3>
                            <p className="text-xs text-gray-500">配置 OpenAI 兼容接口</p>
                        </div>
                    </div>
                    
                    <div className="space-y-4">
                        <div>
                            <label className="block text-xs font-semibold text-gray-600 mb-1">API URL (Base URL)</label>
                            <input 
                                type="text"
                                placeholder="https://api.openai.com/v1"
                                className="w-full p-3 bg-gray-50 rounded-lg text-sm border border-gray-100 focus:ring-2 focus:ring-indigo-200 focus:outline-none"
                                value={tempSettings.baseUrl}
                                onChange={e => setTempSettings({...tempSettings, baseUrl: e.target.value})}
                            />
                            <p className="text-[10px] text-gray-400 mt-1">留空使用默认 Gemini 服务。如使用 DeepSeek 等，请填写完整地址。</p>
                        </div>

                        <div>
                            <label className="block text-xs font-semibold text-gray-600 mb-1">API Key</label>
                            <input 
                                type="password"
                                placeholder="sk-..."
                                className="w-full p-3 bg-gray-50 rounded-lg text-sm border border-gray-100 focus:ring-2 focus:ring-indigo-200 focus:outline-none"
                                value={tempSettings.apiKey}
                                onChange={e => setTempSettings({...tempSettings, apiKey: e.target.value})}
                            />
                        </div>

                        <div>
                            <label className="block text-xs font-semibold text-gray-600 mb-1">模型名称 (Model Name)</label>
                            <input 
                                type="text"
                                placeholder="例如: gpt-3.5-turbo, gemini-2.5-flash"
                                className="w-full p-3 bg-gray-50 rounded-lg text-sm border border-gray-100 focus:ring-2 focus:ring-indigo-200 focus:outline-none"
                                value={tempSettings.modelName}
                                onChange={e => setTempSettings({...tempSettings, modelName: e.target.value})}
                            />
                        </div>

                        <div className="flex gap-3 mt-4">
                            <button 
                                onClick={handleRestoreDefaults}
                                className="flex-1 py-2.5 bg-gray-100 text-gray-600 rounded-xl text-sm font-semibold hover:bg-gray-200 flex items-center justify-center gap-2"
                            >
                                <RotateCcw size={16} />
                                恢复默认
                            </button>
                            <button 
                                onClick={handleSaveSettings}
                                className="flex-1 py-2.5 bg-indigo-600 text-white rounded-xl text-sm font-semibold shadow-md hover:bg-indigo-700 flex items-center justify-center gap-2"
                            >
                                <Save size={16} />
                                保存配置
                            </button>
                        </div>
                    </div>
                </div>

                {/* General Settings */}
                <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
                    <h3 className="font-bold text-gray-800 mb-4 text-sm">通用设置</h3>
                    <div className="space-y-4">
                        <div className="p-3 bg-gray-50 rounded-lg flex justify-between items-center">
                            <span className="text-sm text-gray-600">应用版本</span>
                            <span className="text-xs font-semibold bg-gray-200 px-2 py-1 rounded">v1.3.0</span>
                        </div>
                    </div>
                </div>
            </div>
        );
    }

    // Default: HOME
    return (
        <div className="p-4 pb-24 animate-in fade-in duration-300">
             {/* Header Card */}
        <div className="bg-gradient-to-br from-indigo-600 to-purple-700 rounded-3xl p-6 text-white shadow-xl shadow-indigo-200 mb-6 relative overflow-hidden">
          <div className="absolute top-0 right-0 w-32 h-32 bg-white/10 rounded-full -mr-10 -mt-10 blur-2xl"></div>
          <div className="relative z-10">
            <p className="text-indigo-100 text-sm mb-1">本月支出</p>
            <h1 className="text-4xl font-bold mb-4">¥{totalExpense.toFixed(2)}</h1>
            <div className="flex gap-2">
                <span className="bg-white/20 px-3 py-1 rounded-full text-xs backdrop-blur-sm">
                    {transactions.length} 笔账单
                </span>
                <span className="bg-white/20 px-3 py-1 rounded-full text-xs backdrop-blur-sm">
                    {settings.baseUrl ? '自定义模型' : 'Gemini AI'}
                </span>
            </div>
          </div>
        </div>
            
            {/* Search */}
            <div className="relative mb-4">
                <Search className="absolute left-3 top-3 text-gray-400" size={18} />
                <input 
                    type="text" 
                    placeholder="搜索商家、分类或备注..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="w-full pl-10 pr-4 py-3 bg-white rounded-xl border border-gray-100 focus:outline-none focus:ring-2 focus:ring-indigo-500 shadow-sm text-sm"
                />
            </div>

            <div className="space-y-1">
                {filteredTransactions.length > 0 ? (
                    filteredTransactions.map(t => (
                        <TransactionItem 
                            key={t.id} 
                            transaction={t} 
                            onClick={setEditingTransaction} 
                        />
                    ))
                ) : (
                    <div className="text-center py-12 text-gray-400">
                        <div className="bg-gray-100 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-3">
                            <Wallet size={32} className="text-gray-300" />
                        </div>
                        <p>暂无记录</p>
                    </div>
                )}
            </div>
        </div>
    );
  };

  return (
    <div className="min-h-screen bg-slate-50 font-sans max-w-md mx-auto shadow-2xl overflow-hidden relative border-x border-gray-100 flex flex-col">
      
      {/* Content Area */}
      <div className="flex-1 overflow-y-auto">
        {renderContent()}
      </div>

      {/* Floating Action Button (Hide on Settings) */}
      {activeTab !== Tab.SETTINGS && activeTab !== Tab.CHAT && (
          <div className="fixed bottom-24 right-6 sm:absolute sm:bottom-24 sm:right-6 z-40">
            <button 
              onClick={() => setIsModalOpen(true)}
              className="bg-black text-white p-4 rounded-full shadow-lg shadow-gray-400/50 hover:scale-110 transition-transform flex items-center justify-center"
            >
              <Plus size={28} />
            </button>
          </div>
      )}

      {/* Bottom Navigation */}
      <div className="fixed bottom-0 left-0 right-0 bg-white border-t border-gray-100 pb-safe sm:absolute z-30 max-w-md mx-auto">
        <div className="grid grid-cols-4 items-center h-16">
          <button 
            onClick={() => setActiveTab(Tab.HOME)}
            className={`flex flex-col items-center justify-center w-full h-full space-y-1 ${activeTab === Tab.HOME ? 'text-indigo-600' : 'text-gray-400'}`}
          >
            <List size={22} strokeWidth={activeTab === Tab.HOME ? 2.5 : 2} />
            <span className="text-[10px] font-medium">明细</span>
          </button>
          
          <button 
            onClick={() => setActiveTab(Tab.STATS)}
            className={`flex flex-col items-center justify-center w-full h-full space-y-1 ${activeTab === Tab.STATS ? 'text-indigo-600' : 'text-gray-400'}`}
          >
            <PieChart size={22} strokeWidth={activeTab === Tab.STATS ? 2.5 : 2} />
            <span className="text-[10px] font-medium">统计</span>
          </button>

          <button 
            onClick={() => setActiveTab(Tab.CHAT)}
            className={`flex flex-col items-center justify-center w-full h-full space-y-1 ${activeTab === Tab.CHAT ? 'text-indigo-600' : 'text-gray-400'}`}
          >
            <MessageCircle size={22} strokeWidth={activeTab === Tab.CHAT ? 2.5 : 2} />
            <span className="text-[10px] font-medium">对话</span>
          </button>

          <button 
            onClick={() => setActiveTab(Tab.SETTINGS)}
            className={`flex flex-col items-center justify-center w-full h-full space-y-1 ${activeTab === Tab.SETTINGS ? 'text-indigo-600' : 'text-gray-400'}`}
          >
            <Settings size={22} strokeWidth={activeTab === Tab.SETTINGS ? 2.5 : 2} />
            <span className="text-[10px] font-medium">设置</span>
          </button>
        </div>
      </div>

      <AddTransactionModal 
        isOpen={isModalOpen} 
        onClose={() => setIsModalOpen(false)} 
        onSave={handleSaveTransaction}
        settings={settings}
      />

      <EditTransactionModal
        isOpen={!!editingTransaction}
        transaction={editingTransaction}
        onClose={() => setEditingTransaction(null)}
        onSave={handleUpdateTransaction}
        onDelete={handleDeleteTransaction}
      />

      {/* Success Modal */}
      {isSaveSuccessOpen && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/50 backdrop-blur-sm animate-in fade-in">
           <div className="bg-white rounded-2xl p-6 shadow-2xl max-w-xs w-full mx-4 text-center animate-in zoom-in-95 duration-200">
               <div className="w-14 h-14 bg-green-100 text-green-600 rounded-full flex items-center justify-center mx-auto mb-4">
                   <Check size={28} strokeWidth={3} />
               </div>
               <h3 className="text-lg font-bold text-gray-800 mb-2">配置已保存</h3>
               <p className="text-gray-500 text-sm mb-6">您的自定义模型设置已生效。</p>
               <button 
                  onClick={() => setIsSaveSuccessOpen(false)}
                  className="w-full py-3 bg-indigo-600 text-white rounded-xl font-semibold hover:bg-indigo-700 shadow-md transition-all active:scale-95"
               >
                   好的
               </button>
           </div>
        </div>
      )}
    </div>
  );
};

export default App;