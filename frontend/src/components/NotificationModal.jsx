import React from 'react';
import { CheckCircle2, AlertCircle, HelpCircle, X } from 'lucide-react';

const NotificationModal = ({ isOpen, onClose, onConfirm, type = 'success', title, message, confirmText = 'Confirm', cancelText = 'Cancel' }) => {
  if (!isOpen) return null;

  const icons = {
    success: <CheckCircle2 className="h-10 w-10 text-emerald-600" />,
    error: <AlertCircle className="h-10 w-10 text-red-600" />,
    confirm: <HelpCircle className="h-10 w-10 text-amber-600" />
  };

  const bgColors = {
    success: 'bg-emerald-100 border-emerald-50',
    error: 'bg-red-100 border-red-50',
    confirm: 'bg-amber-100 border-amber-50'
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-sm animate-fadeIn">
      <div className="bg-white rounded-2xl p-6 sm:p-8 max-w-sm w-full text-center shadow-2xl border border-slate-100 relative transform transition-all animate-scaleUp">
        
        <button 
          onClick={onClose} 
          className="absolute top-4 right-4 text-slate-400 hover:text-slate-600 p-1 rounded-full hover:bg-slate-100 transition"
        >
          <X className="h-5 w-5" />
        </button>

        <div className={`w-16 h-16 ${bgColors[type]} rounded-full flex items-center justify-center mx-auto mb-4 border-4`}>
          {icons[type]}
        </div>

        <h3 className="text-xl font-bold text-slate-900 mb-2">{title}</h3>
        <p className="text-slate-600 text-sm mb-6 leading-relaxed">{message}</p>

        {type === 'confirm' ? (
          <div className="flex space-x-3">
            <button
              onClick={onClose}
              className="w-1/2 bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold py-2.5 rounded-xl transition"
            >
              {cancelText}
            </button>
            <button
              onClick={onConfirm}
              className="w-1/2 bg-red-600 hover:bg-red-700 text-white font-semibold py-2.5 rounded-xl shadow-lg shadow-red-600/25 transition"
            >
              {confirmText}
            </button>
          </div>
        ) : (
          <button
            onClick={onClose}
            className="w-full bg-blue-600 hover:bg-blue-700 text-white font-semibold py-3 rounded-xl shadow-lg shadow-blue-600/25 transition"
          >
            Okay
          </button>
        )}
      </div>
    </div>
  );
};

export default NotificationModal;