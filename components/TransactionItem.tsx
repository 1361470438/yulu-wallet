import React from 'react';
import { Transaction, Category } from '../types';
import { Utensils, Bus, ShoppingBag, Clapperboard, Home, FileText, Activity, MoreHorizontal } from 'lucide-react';

interface Props {
  transaction: Transaction;
  onClick: (transaction: Transaction) => void;
}

const getCategoryIcon = (category: string) => {
  switch (category) {
    case Category.FOOD: return <Utensils size={18} />;
    case Category.TRANSPORT: return <Bus size={18} />;
    case Category.SHOPPING: return <ShoppingBag size={18} />;
    case Category.ENTERTAINMENT: return <Clapperboard size={18} />;
    case Category.HOUSING: return <Home size={18} />;
    case Category.BILLS: return <FileText size={18} />;
    case Category.MEDICAL: return <Activity size={18} />;
    default: return <MoreHorizontal size={18} />;
  }
};

const getCategoryColor = (category: string) => {
  switch (category) {
    case Category.FOOD: return 'bg-orange-100 text-orange-600';
    case Category.TRANSPORT: return 'bg-blue-100 text-blue-600';
    case Category.SHOPPING: return 'bg-pink-100 text-pink-600';
    case Category.ENTERTAINMENT: return 'bg-purple-100 text-purple-600';
    case Category.HOUSING: return 'bg-teal-100 text-teal-600';
    default: return 'bg-gray-100 text-gray-600';
  }
};

export const TransactionItem: React.FC<Props> = ({ transaction, onClick }) => {
  return (
    <div 
      onClick={() => onClick(transaction)}
      className="flex items-center p-4 bg-white rounded-2xl shadow-sm mb-3 border border-gray-50 hover:shadow-md transition-all cursor-pointer active:scale-95"
    >
      <div className={`p-3 rounded-full ${getCategoryColor(transaction.category as string)} mr-4`}>
        {getCategoryIcon(transaction.category as string)}
      </div>
      <div className="flex-1">
        <h4 className="font-semibold text-gray-800">{transaction.merchant || transaction.description}</h4>
        <div className="text-xs text-gray-500 flex items-center gap-2">
          <span>{transaction.date}</span>
          <span className="w-1 h-1 bg-gray-300 rounded-full"></span>
          <span>{transaction.category}</span>
        </div>
        {transaction.aiReply && (
          <p className="text-xs text-indigo-500 mt-1 italic">"{transaction.aiReply}"</p>
        )}
      </div>
      <div className="font-bold text-gray-800">
        -¥{transaction.amount.toFixed(2)}
      </div>
    </div>
  );
};