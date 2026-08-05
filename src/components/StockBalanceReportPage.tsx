import React, { useState } from 'react';
import { 
  PieChart, 
  TrendingUp, 
  AlertTriangle, 
  DollarSign, 
  PackageCheck, 
  Search, 
  Printer, 
  Download,
  FileCheck
} from 'lucide-react';
import { Product, Category, ActiveTab } from '../types';

interface StockBalanceReportPageProps {
  products: Product[];
  categories: Category[];
  setActiveTab: (tab: ActiveTab) => void;
}

export const StockBalanceReportPage: React.FC<StockBalanceReportPageProps> = ({
  products,
  categories,
  setActiveTab
}) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCat, setSelectedCat] = useState('all');

  // KPI Calculations
  const totalItems = products.length;
  const totalStockQty = products.reduce((sum, p) => sum + p.currentStock, 0);
  const totalCostValue = products.reduce((sum, p) => sum + (p.currentStock * p.costPrice), 0);
  const totalRetailValue = products.reduce((sum, p) => sum + (p.currentStock * p.sellingPrice), 0);
  const totalExpectedProfit = totalRetailValue - totalCostValue;
  const lowStockProducts = products.filter(p => p.currentStock <= p.minStock);

  const filteredProducts = products.filter(p => {
    const matchesSearch = p.name.toLowerCase().includes(searchTerm.toLowerCase()) || p.sku.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesCat = selectedCat === 'all' || p.categoryId === selectedCat;
    return matchesSearch && matchesCat;
  });

  const handlePrintReport = () => {
    window.print();
  };

  return (
    <div className="space-y-6">
      {/* Top Banner */}
      <div className="bg-slate-900/60 p-4 rounded-2xl border border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-white flex items-center gap-2">
            <PieChart className="w-6 h-6 text-blue-400" />
            รายงานสินค้าคงเหลือและมูลค่าสต๊อก (Stock Balance Report)
          </h2>
          <p className="text-xs text-slate-400 mt-1">
            สรุปข้อมูลสินค้าคงคลัง คำนวณมูลค่าต้นทุน รวมราคาขายประมาณการ และการวิเคราะห์สินค้าต่ำกว่าเกณฑ์
          </p>
        </div>
        <div className="flex space-x-2">
          <button
            onClick={handlePrintReport}
            className="flex items-center space-x-1.5 bg-slate-800 hover:bg-slate-700 text-slate-200 px-3.5 py-2 rounded-xl border border-slate-700 text-xs font-semibold transition-colors"
          >
            <Printer className="w-4 h-4 text-blue-400" />
            <span>พิมพ์รายงาน</span>
          </button>
          {lowStockProducts.length > 0 && (
            <button
              onClick={() => setActiveTab('low_stock_po')}
              className="flex items-center space-x-1.5 bg-amber-600 hover:bg-amber-500 text-white px-3.5 py-2 rounded-xl text-xs font-semibold shadow-lg shadow-amber-600/30 transition-colors"
            >
              <FileCheck className="w-4 h-4" />
              <span>สร้างใบ PO สินค้าใกล้หมด</span>
            </button>
          )}
        </div>
      </div>

      {/* KPI Cards Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-slate-900 p-5 rounded-2xl border border-slate-800 shadow-lg space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-xs text-slate-400 font-semibold">รายการสินค้าทั้งหมด</span>
            <div className="p-2 rounded-xl bg-blue-500/10 text-blue-400">
              <PackageCheck className="w-5 h-5" />
            </div>
          </div>
          <div className="text-2xl font-bold text-white font-mono">{totalItems} <span className="text-xs font-normal text-slate-400">รายการ</span></div>
          <p className="text-xs text-slate-400">รวมปริมาณสต๊อก: {totalStockQty.toLocaleString()} ชิ้น</p>
        </div>

        <div className="bg-slate-900 p-5 rounded-2xl border border-slate-800 shadow-lg space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-xs text-slate-400 font-semibold">มูลค่าสต๊อกราคาทุนรวม</span>
            <div className="p-2 rounded-xl bg-emerald-500/10 text-emerald-400">
              <DollarSign className="w-5 h-5" />
            </div>
          </div>
          <div className="text-2xl font-bold text-emerald-400 font-mono">฿{totalCostValue.toLocaleString()}</div>
          <p className="text-xs text-slate-400">คำนวณจากราคาต้นทุนต่อหน่วยปัจจุบัน</p>
        </div>

        <div className="bg-slate-900 p-5 rounded-2xl border border-slate-800 shadow-lg space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-xs text-slate-400 font-semibold">มูลค่าสต๊อกราคาขายรวม</span>
            <div className="p-2 rounded-xl bg-indigo-500/10 text-indigo-400">
              <TrendingUp className="w-5 h-5" />
            </div>
          </div>
          <div className="text-2xl font-bold text-indigo-400 font-mono">฿{totalRetailValue.toLocaleString()}</div>
          <p className="text-xs text-emerald-400 font-medium">คาดการณ์กำไรส่วนต่าง: +฿{totalExpectedProfit.toLocaleString()}</p>
        </div>

        <div className="bg-slate-900 p-5 rounded-2xl border border-slate-800 shadow-lg space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-xs text-slate-400 font-semibold">เตือนสินค้าสต๊อกต่ำ</span>
            <div className="p-2 rounded-xl bg-amber-500/10 text-amber-400">
              <AlertTriangle className="w-5 h-5" />
            </div>
          </div>
          <div className="text-2xl font-bold text-amber-400 font-mono">{lowStockProducts.length} <span className="text-xs font-normal text-slate-400">รายการ</span></div>
          <p className="text-xs text-amber-300">ต้องรีบออกใบสั่งซื้อ PO ด่วน</p>
        </div>
      </div>

      {/* Main Stock Table */}
      <div className="bg-slate-900 rounded-2xl border border-slate-800 overflow-hidden shadow-xl space-y-4 p-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-800 pb-4">
          <h3 className="font-bold text-white text-base">
            รายละเอียดสินค้าคงเหลือทุกรายการ
          </h3>
          <div className="flex flex-col sm:flex-row gap-2">
            <div className="relative">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
              <input
                type="text"
                value={searchTerm}
                onChange={e => setSearchTerm(e.target.value)}
                placeholder="ค้นหาตามรหัส/ชื่อ..."
                className="bg-slate-800 border border-slate-700 text-white text-xs rounded-xl pl-9 pr-3 py-2"
              />
            </div>
            <select
              value={selectedCat}
              onChange={e => setSelectedCat(e.target.value)}
              className="bg-slate-800 border border-slate-700 text-white text-xs rounded-xl px-3 py-2"
            >
              <option value="all">ทุกหมวดหมู่</option>
              {categories.map(c => (
                <option key={c.id} value={c.id}>{c.name}</option>
              ))}
            </select>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-slate-300 text-xs">
            <thead className="bg-slate-800 text-slate-400 font-semibold border-b border-slate-700">
              <tr>
                <th className="px-3 py-3">ลำดับ</th>
                <th className="px-3 py-3">รหัส SKU / ชื่อสินค้า</th>
                <th className="px-3 py-3">หมวดหมู่</th>
                <th className="px-3 py-3 text-center">คลังคงเหลือ</th>
                <th className="px-3 py-3 text-center">จุด Min</th>
                <th className="px-3 py-3 text-right">ต้นทุน/หน่วย</th>
                <th className="px-3 py-3 text-right">มูลค่ารวมต้นทุน</th>
                <th className="px-3 py-3 text-right">มูลค่ารวมขาย</th>
                <th className="px-3 py-3 text-center">สถานะ</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800">
              {filteredProducts.map((p, idx) => {
                const isOut = p.currentStock <= 0;
                const isLow = p.currentStock > 0 && p.currentStock <= p.minStock;
                const itemCostTotal = p.currentStock * p.costPrice;
                const itemRetailTotal = p.currentStock * p.sellingPrice;

                return (
                  <tr key={p.id} className="hover:bg-slate-800/50">
                    <td className="px-3 py-3 font-mono text-slate-500">{idx + 1}</td>
                    <td className="px-3 py-3 font-medium text-white">
                      <div>{p.name}</div>
                      <div className="text-[10px] text-blue-400 font-mono">{p.sku}</div>
                    </td>
                    <td className="px-3 py-3 text-slate-400">{p.categoryName}</td>
                    <td className="px-3 py-3 text-center font-mono font-bold text-sm">
                      <span className={isOut ? 'text-rose-400' : isLow ? 'text-amber-400' : 'text-emerald-400'}>
                        {p.currentStock} {p.unit}
                      </span>
                    </td>
                    <td className="px-3 py-3 text-center font-mono text-slate-400">{p.minStock} {p.unit}</td>
                    <td className="px-3 py-3 text-right font-mono text-slate-300">฿{p.costPrice.toLocaleString()}</td>
                    <td className="px-3 py-3 text-right font-mono font-semibold text-emerald-400">฿{itemCostTotal.toLocaleString()}</td>
                    <td className="px-3 py-3 text-right font-mono font-semibold text-indigo-400">฿{itemRetailTotal.toLocaleString()}</td>
                    <td className="px-3 py-3 text-center">
                      {isOut ? (
                        <span className="px-2 py-0.5 rounded bg-rose-500/20 text-rose-300 text-[10px] font-bold border border-rose-500/30">
                          หมด
                        </span>
                      ) : isLow ? (
                        <span className="px-2 py-0.5 rounded bg-amber-500/20 text-amber-300 text-[10px] font-bold border border-amber-500/30">
                          ใกล้หมด
                        </span>
                      ) : (
                        <span className="px-2 py-0.5 rounded bg-emerald-500/20 text-emerald-300 text-[10px] font-bold border border-emerald-500/30">
                          ปกติ
                        </span>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
