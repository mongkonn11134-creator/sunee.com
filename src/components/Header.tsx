import React from 'react';
import { Package, AlertTriangle, FileSpreadsheet, Layers, RefreshCw } from 'lucide-react';
import { ActiveTab, GoogleSheetsConfig } from '../types';

interface HeaderProps {
  activeTab: ActiveTab;
  setActiveTab: (tab: ActiveTab) => void;
  lowStockCount: number;
  sheetsConfig: GoogleSheetsConfig;
  onQuickSync: () => void;
  isSyncing: boolean;
}

export const Header: React.FC<HeaderProps> = ({
  activeTab,
  setActiveTab,
  lowStockCount,
  sheetsConfig,
  onQuickSync,
  isSyncing
}) => {
  return (
    <header className="bg-slate-900 text-white border-b border-slate-800 sticky top-0 z-30 shadow-md">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Logo & System Name */}
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-blue-600 to-indigo-500 flex items-center justify-center text-white shadow-lg shadow-blue-500/30">
              <Package className="w-6 h-6" />
            </div>
            <div>
              <div className="flex items-center space-x-2">
                <h1 className="font-bold text-lg leading-tight tracking-tight text-slate-10 text-white">
                  ระบบจัดการสต๊อกสินค้า
                </h1>
                <span className="bg-blue-500/20 text-blue-300 text-xs px-2 py-0.5 rounded-full font-medium border border-blue-500/30">
                  ประจำสาขา
                </span>
              </div>
              <p className="text-xs text-slate-400 hidden sm:block">
                ระบบเบิกสินค้า, สรุปรายวัน, สั่งซื้อ PO และซิงค์ Google Sheets
              </p>
            </div>
          </div>

          {/* Header Action Badges */}
          <div className="flex items-center space-x-2 sm:space-x-3">
            {/* Low Stock Badge */}
            {lowStockCount > 0 && (
              <button
                onClick={() => setActiveTab('low_stock_po')}
                className="flex items-center space-x-1.5 bg-amber-500/20 text-amber-300 hover:bg-amber-500/30 px-3 py-1.5 rounded-lg border border-amber-500/40 text-xs sm:text-sm font-medium transition-colors"
                title="สินค้าใกล้หมดสต็อก - คลิกเพื่อสร้างใบ PO"
              >
                <AlertTriangle className="w-4 h-4 text-amber-400 animate-pulse" />
                <span>เตือนสินค้าต่ำกว่าเกณฑ์</span>
                <span className="bg-amber-500 text-slate-950 font-bold px-1.5 py-0.2 rounded-full text-xs">
                  {lowStockCount}
                </span>
              </button>
            )}

            {/* Google Sheets Sync Quick Button */}
            <div className="flex items-center space-x-2">
              <button
                onClick={() => setActiveTab('sheets_sync')}
                className={`flex items-center space-x-1.5 text-xs sm:text-sm font-medium px-3 py-1.5 rounded-lg border transition-all ${
                  sheetsConfig.isConnected
                    ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/30 hover:bg-emerald-500/20'
                    : 'bg-slate-800 text-slate-300 border-slate-700 hover:bg-slate-700'
                }`}
              >
                <FileSpreadsheet className="w-4 h-4 text-emerald-400" />
                <span className="hidden md:inline">Google Sheets</span>
                <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping hidden sm:inline-block"></span>
              </button>

              <button
                onClick={onQuickSync}
                disabled={isSyncing}
                className="p-1.5 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-lg border border-slate-700 text-xs flex items-center justify-center transition-colors disabled:opacity-50"
                title="ซิงค์ข้อมูลลง Google Sheets ทันที"
              >
                <RefreshCw className={`w-4 h-4 ${isSyncing ? 'animate-spin text-blue-400' : ''}`} />
              </button>
            </div>
          </div>
        </div>
      </div>
    </header>
  );
};
