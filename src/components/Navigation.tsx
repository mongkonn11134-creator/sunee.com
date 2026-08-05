import React from 'react';
import { 
  Package, 
  Building2, 
  Truck, 
  PieChart, 
  Printer, 
  FileCheck, 
  Database, 
  FileSpreadsheet 
} from 'lucide-react';
import { ActiveTab } from '../types';

interface NavigationProps {
  activeTab: ActiveTab;
  setActiveTab: (tab: ActiveTab) => void;
  lowStockCount: number;
}

export const Navigation: React.FC<NavigationProps> = ({
  activeTab,
  setActiveTab,
  lowStockCount
}) => {
  const navItems = [
    { id: 'products' as ActiveTab, label: 'สินค้าคงคลัง', icon: Package },
    { id: 'requisition' as ActiveTab, label: 'เบิกสินค้าสาขา', icon: Building2 },
    { id: 'inbound' as ActiveTab, label: 'รับสินค้าเข้า', icon: Truck },
    { id: 'balance_report' as ActiveTab, label: 'รายงานคงเหลือ', icon: PieChart },
    { id: 'daily_branch_print' as ActiveTab, label: 'พิมพ์ใบรวมเบิกสาขา', icon: Printer },
    { 
      id: 'low_stock_po' as ActiveTab, 
      label: 'พิมพ์ใบสั่งซื้อ PO', 
      icon: FileCheck, 
      badge: lowStockCount > 0 ? lowStockCount : undefined 
    },
    { id: 'master_data' as ActiveTab, label: 'จัดการข้อมูล', icon: Database },
    { id: 'sheets_sync' as ActiveTab, label: 'ซิงค์ Google Sheets', icon: FileSpreadsheet },
  ];

  return (
    <>
      {/* Desktop Navigation Tabs */}
      <nav className="hidden lg:block bg-slate-900 border-b border-slate-800 shadow-sm sticky top-16 z-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex space-x-1 overflow-x-auto py-2 scrollbar-none">
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => setActiveTab(item.id)}
                  className={`flex items-center space-x-2 px-3.5 py-2 rounded-lg text-sm font-medium whitespace-nowrap transition-all ${
                    isActive
                      ? 'bg-blue-600 text-white shadow-md shadow-blue-600/30 font-semibold'
                      : 'text-slate-300 hover:bg-slate-800 hover:text-white'
                  }`}
                >
                  <Icon className={`w-4 h-4 ${isActive ? 'text-white' : 'text-slate-400'}`} />
                  <span>{item.label}</span>
                  {item.badge && (
                    <span className="ml-1 bg-amber-500 text-slate-950 font-bold text-xs px-1.5 py-0.2 rounded-full">
                      {item.badge}
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        </div>
      </nav>

      {/* Tablet / Medium Screen Quick Horizontal Selector */}
      <div className="hidden sm:block lg:hidden bg-slate-900 border-b border-slate-800 px-4 py-2 overflow-x-auto sticky top-16 z-20 scrollbar-none">
        <div className="flex space-x-2">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => setActiveTab(item.id)}
                className={`flex items-center space-x-1.5 px-3 py-1.5 rounded-md text-xs font-medium whitespace-nowrap ${
                  isActive
                    ? 'bg-blue-600 text-white font-semibold'
                    : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                <span>{item.label}</span>
                {item.badge && (
                  <span className="bg-amber-500 text-slate-950 text-[10px] px-1 rounded-full font-bold">
                    {item.badge}
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </div>

      {/* Mobile Bottom Fixed Navigation Bar */}
      <div className="sm:hidden fixed bottom-0 left-0 right-0 bg-slate-900 border-t border-slate-800 z-40 px-2 py-1.5 shadow-2xl">
        <div className="grid grid-cols-4 gap-1">
          {navItems.slice(0, 4).map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => setActiveTab(item.id)}
                className={`flex flex-col items-center justify-center py-1.5 px-1 rounded-lg text-center transition-all ${
                  isActive
                    ? 'bg-blue-600/20 text-blue-400 font-bold'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                <Icon className={`w-5 h-5 ${isActive ? 'text-blue-400 scale-110' : 'text-slate-400'}`} />
                <span className="text-[10px] mt-0.5 truncate w-full leading-none">
                  {item.label.replace('หน้า', '').replace('รายการ', '')}
                </span>
              </button>
            );
          })}
        </div>
        <div className="grid grid-cols-4 gap-1 mt-1 border-t border-slate-800/60 pt-1">
          {navItems.slice(4, 8).map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => setActiveTab(item.id)}
                className={`flex flex-col items-center justify-center py-1.5 px-1 rounded-lg text-center transition-all relative ${
                  isActive
                    ? 'bg-blue-600/20 text-blue-400 font-bold'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                <Icon className={`w-5 h-5 ${isActive ? 'text-blue-400 scale-110' : 'text-slate-400'}`} />
                <span className="text-[10px] mt-0.5 truncate w-full leading-none">
                  {item.label.replace('พิมพ์ใบ', '').replace('ซิงค์ ', '')}
                </span>
                {item.badge && (
                  <span className="absolute top-0 right-2 w-2 h-2 rounded-full bg-amber-500 animate-ping"></span>
                )}
              </button>
            );
          })}
        </div>
      </div>
    </>
  );
};
