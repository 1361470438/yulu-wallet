import React, { useState, useEffect } from 'react';
import { X, Save, Trash2 } from 'lucide-react';
import { Transaction, Category } from '../types';

interface Props {
  isOpen: boolean;
  onClose: () => void;
  onSave: (transaction: Transaction) => void;
  onDelete: (id: string) => void;
  transaction: Transaction | null;
}

export const EditTransactionModal: React.FC<Props> = ({ isOpen, onClose, onSave, onDelete, transaction }) => {
  const [formData, setFormData] = useState<Transaction | null>(null);

  useEffect(() => {
    setFormData(transaction);
  }, [transaction]);

  if (!isOpen || !formData) return null;

  const categories = Object.values(Category);

  const handleSave = () => {
    if (formData) {
      onSave(formData);
      onClose();
    }
  };

  const handleDelete = () => {
    if (confirm('确定要删除这条账单吗？')) {
      onDelete(formData.id);
      onClose();
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/50 backdrop-blur-sm transition-opacity animate-in fade-in">
      <div className="bg-white w-full max-w-md sm:rounded-2xl rounded-t-2xl shadow-2xl p-6 animate-in slide-in-from-bottom duration-300">
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-xl font-bold text-gray-800">编辑账单</h2>
          <button onClick={onClose} className="p-2 bg-gray-100 rounded-full hover:bg-gray-200">
            <X size={20} className="text-gray-600" />
          </button>
        </div>

        <div className="space-y-4">
            <div>
                <label className="block text-xs font-medium text-gray-500 mb-1">金额 (Amount)</label>
                <input 
                    type="number" 
                    value={formData.amount}
                    onChange={(e) => setFormData({...formData, amount: parseFloat(e.target.value) || 0})}
                    className="w-full p-3 bg-gray-50 rounded-xl font-bold text-lg text-gray-800 border-none focus:ring-2 focus:ring-indigo-500"
                />
            </div>

            <div className="grid grid-cols-2 gap-4">
                <div>
                    <label className="block text-xs font-medium text-gray-500 mb-1">日期 (Date)</label>
                    <input 
                        type="date" 
                        value={formData.date}
                        onChange={(e) => setFormData({...formData, date: e.target.value})}
                        className="w-full p-3 bg-gray-50 rounded-xl text-sm text-gray-800 border-none focus:ring-2 focus:ring-indigo-500"
                    />
                </div>
                <div>
                    <label className="block text-xs font-medium text-gray-500 mb-1">分类 (Category)</label>
                    <select 
                        value={formData.category}
                        onChange={(e) => setFormData({...formData, category: e.target.value})}
                        className="w-full p-3 bg-gray-50 rounded-xl text-sm text-gray-800 border-none focus:ring-2 focus:ring-indigo-500"
                    >
                        {categories.map(c => (
                            <option key={c} value={c}>{c}</option>
                        ))}
                    </select>
                </div>
            </div>

            <div>
                <label className="block text-xs font-medium text-gray-500 mb-1">商家/描述 (Merchant)</label>
                <input 
                    type="text" 
                    value={formData.merchant}
                    onChange={(e) => setFormData({...formData, merchant: e.target.value})}
                    className="w-full p-3 bg-gray-50 rounded-xl text-sm text-gray-800 border-none focus:ring-2 focus:ring-indigo-500"
                />
            </div>
            
            <div>
                <label className="block text-xs font-medium text-gray-500 mb-1">备注 (Description)</label>
                <textarea 
                    value={formData.description || ''}
                    onChange={(e) => setFormData({...formData, description: e.target.value})}
                    rows={2}
                    className="w-full p-3 bg-gray-50 rounded-xl text-sm text-gray-800 border-none focus:ring-2 focus:ring-indigo-500 resize-none"
                />
            </div>
        </div>

        <div className="flex gap-3 mt-8">
          <button 
            onClick={handleDelete}
            className="p-3 bg-red-50 text-red-600 rounded-xl font-semibold hover:bg-red-100 flex items-center justify-center"
          >
            <Trash2 size={20} />
          </button>
          
          <button 
            onClick={handleSave}
            className="flex-1 bg-indigo-600 text-white p-3 rounded-xl font-semibold shadow-lg hover:bg-indigo-700 flex justify-center items-center gap-2"
          >
            <Save size={18} />
            保存修改
          </button>
        </div>
      </div>
    </div>
  );
};