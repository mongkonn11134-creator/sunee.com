import React, { useState } from 'react';
import { Truck, Plus, Trash2, CheckCircle, Package, Calendar, FileCheck, Search, X, ArrowRight, AlertCircle } from 'lucide-react';
import { Supplier, Product, StockInbound, StockInboundItem, PurchaseOrder } from '../types';

interface StockInboundPageProps {
  suppliers: Supplier[];
  products: Product[];
  inbounds: StockInbound[];
  pos: PurchaseOrder[];
  onAddInbound: (inbound: Omit<StockInbound, 'id'>) => void;
}

export const StockInboundPage: React.FC<StockInboundPageProps> = ({
  suppliers,
  products,
  inbounds,
  pos,
  onAddInbound
}) => {
  const [selectedSupplierId, setSelectedSupplierId] = useState<string>(suppliers[0]?.id || '');
  const [createdBy, setCreatedBy] = useState<string>('เจ้าหน้าที่คลังสินค้ากลาง');
  const [note, setNote] = useState<string>('รับสินค้าเข้าคลังใหญ่ตามปกติ');
  const [docDate, setDocDate] = useState<string>(new Date().toISOString().split('T')[0]);

  // PO Selection state
  const [selectedPoId, setSelectedPoId] = useState<string>('');
  const [linkedPoNo, setLinkedPoNo] = useState<string | null>(null);

  // Items
  const [items, setItems] = useState<StockInboundItem[]>([]);
  const [selectedProdId, setSelectedProdId] = useState<string>(products[0]?.id || '');
  const [selectedQty, setSelectedQty] = useState<number>(10);

  // Load items from PO
  const handleLoadFromPO = (poToLoad?: PurchaseOrder) => {
    const targetPo = poToLoad || pos.find(p => p.id === selectedPoId);
    if (!targetPo) return;

    // Set supplier from PO
    setSelectedSupplierId(targetPo.supplierId);
    setLinkedPoNo(targetPo.poNo);
    setNote(`รับสินค้าเข้าคลังตามใบสั่งซื้อ PO เลขที่: ${targetPo.poNo}`);

    // Map PO items to StockInboundItems
    const loadedItems: StockInboundItem[] = targetPo.items.map(pi => ({
      productId: pi.productId,
      productSku: pi.productSku,
      productName: pi.productName,
      quantity: pi.quantity,
      costPrice: pi.unitPrice,
      unit: pi.unit
    }));

    setItems(loadedItems);
  };

  const handleClearPORef = () => {
    setLinkedPoNo(null);
    setSelectedPoId('');
    setNote('รับสินค้าเข้าคลังใหญ่ตามปกติ');
    setItems([]);
  };

  const handleAddItem = () => {
    const prod = products.find(p => p.id === selectedProdId);
    if (!prod) return;

    setItems(prev => {
      const exists = prev.findIndex(i => i.productId === prod.id);
      if (exists >= 0) {
        const updated = [...prev];
        updated[exists].quantity += selectedQty;
        return updated;
      }
      return [
        ...prev,
        {
          productId: prod.id,
          productSku: prod.sku,
          productName: prod.name,
          quantity: selectedQty,
          costPrice: prod.costPrice,
          unit: prod.unit
        }
      ];
    });
    setSelectedQty(10);
  };

  const handleRemoveItem = (productId: string) => {
    setItems(prev => prev.filter(i => i.productId !== productId));
  };

  const handleItemQtyChange = (productId: string, newQty: number) => {
    setItems(prev =>
      prev.map(i => i.productId === productId ? { ...i, quantity: Math.max(1, newQty) } : i)
    );
  };

  const calculateTotalCost = () => {
    return items.reduce((sum, item) => sum + (item.quantity * item.costPrice), 0);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (items.length === 0) {
      alert('กรุณาเลือกสินค้าอย่างน้อย 1 รายการเพื่อบันทึกรับเข้า');
      return;
    }

    const supplier = suppliers.find(s => s.id === selectedSupplierId);
    const docNo = `IN-${docDate.replace(/-/g, '')}-${Math.floor(100 + Math.random() * 900)}`;

    const newInbound: Omit<StockInbound, 'id'> = {
      docNo,
      poNo: linkedPoNo || undefined,
      date: docDate,
      supplierId: selectedSupplierId,
      supplierName: supplier?.name || 'ไม่ระบุซัพพลายเออร์',
      items,
      totalAmount: calculateTotalCost(),
      note,
      createdBy
    };

    onAddInbound(newInbound);
    setItems([]);
    setLinkedPoNo(null);
    setSelectedPoId('');

    if (linkedPoNo) {
      alert(`บันทึกรับเข้าสินค้า ${docNo} (อ้างอิง ${linkedPoNo}) สำเร็จ! ระบบปรับสถานะ PO เป็น 'รับสินค้าแล้ว' และเพิ่มสต๊อกเรียบร้อย`);
    } else {
      alert(`บันทึกรับเข้าสินค้า ${docNo} สำเร็จเรียบร้อย! ระบบเพิ่มสต๊อกคลังสินค้าแล้ว`);
    }
  };

  // Pending vs All POs
  const pendingPOs = pos.filter(p => p.status !== 'received');

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="bg-slate-900/60 p-4 rounded-2xl border border-slate-800 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-white flex items-center gap-2">
            <Truck className="w-6 h-6 text-emerald-400" />
            หน้ารับเข้าสินค้าคลังกลาง (Stock Inbound)
          </h2>
          <p className="text-xs text-slate-400 mt-1">
            บันทึกรับสินค้าส่งมอบจากซัพพลายเออร์ หรือรับสินค้าโดยตรงจาก <strong className="text-amber-400">หมายเลขใบสั่งซื้อ PO</strong>
          </p>
        </div>
      </div>

      {/* Quick PO Import Bar */}
      <div className="bg-gradient-to-r from-amber-950/40 via-slate-900 to-slate-900 p-5 rounded-2xl border border-amber-800/50 shadow-xl space-y-3">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-800 pb-3">
          <div className="flex items-center gap-2">
            <FileCheck className="w-5 h-5 text-amber-400" />
            <h3 className="text-sm font-bold text-white">ดึงข้อมูลการรับของเข้าด้วยหมายเลขใบสั่งซื้อ (Receive by PO)</h3>
          </div>
          <span className="text-[11px] font-semibold bg-amber-500/20 text-amber-300 border border-amber-500/30 px-2.5 py-0.5 rounded-full">
            รอรับสินค้า {pendingPOs.length} ใบสั่งซื้อ
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-12 gap-3 items-center">
          <div className="md:col-span-8">
            <select
              value={selectedPoId}
              onChange={e => {
                setSelectedPoId(e.target.value);
                const found = pos.find(p => p.id === e.target.value);
                if (found) {
                  handleLoadFromPO(found);
                }
              }}
              className="w-full bg-slate-800 border border-amber-600/50 text-white rounded-xl px-3 py-2.5 text-xs font-mono"
            >
              <option value="">-- เลือกหมายเลขใบสั่งซื้อ PO ที่ต้องการดึงรายการรับสินค้า --</option>
              {pos.map(po => (
                <option key={po.id} value={po.id}>
                  {po.poNo} | {po.supplierName} ({po.items.length} รายการ - ฿{po.totalAmount.toLocaleString()}) [{po.status === 'received' ? 'รับแล้ว' : 'รอรับสินค้า'}]
                </option>
              ))}
            </select>
          </div>

          <div className="md:col-span-4 flex gap-2">
            <button
              type="button"
              onClick={() => handleLoadFromPO()}
              disabled={!selectedPoId}
              className="flex-1 bg-amber-600 hover:bg-amber-500 disabled:opacity-40 text-white font-bold py-2.5 px-3 rounded-xl text-xs flex items-center justify-center space-x-1.5 shadow-lg shadow-amber-600/30 transition-all"
            >
              <ArrowRight className="w-4 h-4" />
              <span>ดึงรายการสินค้าจาก PO นี้</span>
            </button>

            {linkedPoNo && (
              <button
                type="button"
                onClick={handleClearPORef}
                className="bg-slate-800 hover:bg-slate-700 text-slate-300 px-3 py-2.5 rounded-xl text-xs font-semibold flex items-center gap-1 border border-slate-700"
                title="ยกเลิกการอ้างอิง PO"
              >
                <X className="w-4 h-4 text-rose-400" />
                <span className="hidden sm:inline">ยกเลิก PO</span>
              </button>
            )}
          </div>
        </div>

        {linkedPoNo && (
          <div className="p-3 bg-amber-950/60 rounded-xl border border-amber-500/40 text-xs text-amber-200 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <CheckCircle className="w-4 h-4 text-emerald-400 flex-shrink-0" />
              <span>กำลังดึงรายการรับสินค้าอ้างอิงจากใบสั่งซื้อ: <strong className="font-mono text-white text-sm">{linkedPoNo}</strong></span>
            </div>
            <button
              type="button"
              onClick={handleClearPORef}
              className="text-slate-400 hover:text-white text-[11px] underline"
            >
              ล้างค่า
            </button>
          </div>
        )}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Side: Receiving Form */}
        <div className="lg:col-span-7 space-y-4">
          <div className="bg-slate-900 p-5 rounded-2xl border border-slate-800 shadow-xl space-y-4">
            <h3 className="text-base font-bold text-white flex items-center gap-2 border-b border-slate-800 pb-3">
              <Package className="w-5 h-5 text-emerald-400" />
              ฟอร์มบันทึกการรับสินค้าใหม่
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-slate-300 text-xs font-semibold mb-1">
                  เลือกผู้จัดจำหน่าย (Supplier) *
                </label>
                <select
                  value={selectedSupplierId}
                  onChange={e => setSelectedSupplierId(e.target.value)}
                  className="w-full bg-slate-800 border border-slate-700 text-white rounded-xl px-3 py-2.5 text-xs"
                >
                  {suppliers.map(s => (
                    <option key={s.id} value={s.id}>{s.name}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-slate-300 text-xs font-semibold mb-1">วันที่รับเข้า</label>
                <div className="relative">
                  <Calendar className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
                  <input
                    type="date"
                    value={docDate}
                    onChange={e => setDocDate(e.target.value)}
                    className="w-full bg-slate-800 border border-slate-700 text-white text-xs rounded-xl pl-9 pr-3 py-2"
                  />
                </div>
              </div>

              <div>
                <label className="block text-slate-400 text-xs mb-1">ผู้บันทึกรับเข้า</label>
                <input
                  type="text"
                  value={createdBy}
                  onChange={e => setCreatedBy(e.target.value)}
                  className="w-full bg-slate-800 border border-slate-700 text-white text-xs rounded-xl px-3 py-2"
                />
              </div>

              <div>
                <label className="block text-slate-400 text-xs mb-1">หมายเหตุ / เลขที่ใบส่งของ / PO</label>
                <input
                  type="text"
                  value={note}
                  onChange={e => setNote(e.target.value)}
                  className="w-full bg-slate-800 border border-slate-700 text-white text-xs rounded-xl px-3 py-2"
                />
              </div>
            </div>

            {/* Product Selector for Manual Addition */}
            <div className="bg-slate-800/60 p-3.5 rounded-xl border border-slate-700/60 space-y-2">
              <label className="block text-xs font-bold text-slate-200">
                + เพิ่มสินค้าเข้าเพิ่มเติมในใบรับนี้
              </label>
              <div className="grid grid-cols-1 sm:grid-cols-12 gap-2">
                <div className="sm:col-span-7">
                  <select
                    value={selectedProdId}
                    onChange={e => setSelectedProdId(e.target.value)}
                    className="w-full bg-slate-900 border border-slate-700 text-white text-xs rounded-xl px-3 py-2"
                  >
                    {products.map(p => (
                      <option key={p.id} value={p.id}>
                        {p.name} (ต้นทุน: ฿{p.costPrice})
                      </option>
                    ))}
                  </select>
                </div>
                <div className="sm:col-span-3">
                  <input
                    type="number"
                    min="1"
                    value={selectedQty}
                    onChange={e => setSelectedQty(Math.max(1, parseInt(e.target.value) || 1))}
                    className="w-full bg-slate-900 border border-slate-700 text-white text-xs rounded-xl px-3 py-2 font-mono text-center"
                    placeholder="จำนวน"
                  />
                </div>
                <div className="sm:col-span-2">
                  <button
                    type="button"
                    onClick={handleAddItem}
                    className="w-full h-full bg-blue-600 hover:bg-blue-500 text-white font-bold py-2 rounded-xl text-xs flex items-center justify-center space-x-1 transition-all"
                  >
                    <Plus className="w-4 h-4" />
                    <span>เพิ่ม</span>
                  </button>
                </div>
              </div>
            </div>

            {/* Item Table */}
            <div className="space-y-2">
              <div className="text-xs font-bold text-slate-300 flex justify-between">
                <span>รายการรับสินค้าในใบนี้ ({items.length} รายการ):</span>
                <span>มูลค่าต้นทุนรวม: <strong className="text-emerald-400 font-mono text-sm">฿{calculateTotalCost().toLocaleString()}</strong></span>
              </div>

              {items.length === 0 ? (
                <div className="text-center py-8 bg-slate-800/30 rounded-xl border border-dashed border-slate-700 text-slate-500 text-xs">
                  ยังไม่ได้เลือกสินค้าเพื่อรับเข้า (เลือกใบ PO ด้านบน หรือเพิ่มรายการด้วยมือ)
                </div>
              ) : (
                <div className="overflow-x-auto rounded-xl border border-slate-800">
                  <table className="w-full text-left text-slate-300 text-xs">
                    <thead className="bg-slate-800 text-slate-400 font-semibold border-b border-slate-700">
                      <tr>
                        <th className="px-3 py-2">สินค้า</th>
                        <th className="px-3 py-2 text-center">จำนวนรับจริง</th>
                        <th className="px-3 py-2 text-right">ต้นทุน/หน่วย</th>
                        <th className="px-3 py-2 text-right">รวมเงิน</th>
                        <th className="px-3 py-2 text-center">ลบ</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-800 bg-slate-900">
                      {items.map(item => (
                        <tr key={item.productId}>
                          <td className="px-3 py-2 font-medium text-white">
                            <div>{item.productName}</div>
                            <div className="text-[10px] text-blue-400 font-mono">{item.productSku}</div>
                          </td>
                          <td className="px-3 py-2 text-center">
                            <input
                              type="number"
                              min="1"
                              value={item.quantity}
                              onChange={e => handleItemQtyChange(item.productId, parseInt(e.target.value) || 1)}
                              className="w-16 bg-slate-800 border border-slate-700 text-white rounded-lg px-2 py-1 text-center font-mono font-bold text-emerald-400"
                            />
                            <span className="text-[10px] text-slate-400 ml-1">{item.unit}</span>
                          </td>
                          <td className="px-3 py-2 text-right font-mono text-slate-400">
                            ฿{item.costPrice}
                          </td>
                          <td className="px-3 py-2 text-right font-mono text-emerald-400 font-bold">
                            ฿{(item.quantity * item.costPrice).toLocaleString()}
                          </td>
                          <td className="px-3 py-2 text-center">
                            <button
                              type="button"
                              onClick={() => handleRemoveItem(item.productId)}
                              className="text-slate-400 hover:text-rose-400 p-1"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>

            <button
              onClick={handleSubmit}
              disabled={items.length === 0}
              className="w-full bg-emerald-600 hover:bg-emerald-500 disabled:opacity-50 text-white font-bold py-3 rounded-xl shadow-lg shadow-emerald-600/30 flex items-center justify-center space-x-2 text-sm transition-all"
            >
              <CheckCircle className="w-5 h-5" />
              <span>ยืนยันบันทึกรับเข้าสินค้า (เพิ่มสต๊อกคลังกลาง)</span>
            </button>
          </div>
        </div>

        {/* Right Side: Inbound History */}
        <div className="lg:col-span-5 space-y-4">
          <div className="bg-slate-900 p-5 rounded-2xl border border-slate-800 shadow-xl space-y-4">
            <h3 className="text-base font-bold text-white border-b border-slate-800 pb-3 flex justify-between items-center">
              <span>ประวัติการรับเข้าสินค้า ({inbounds.length})</span>
            </h3>

            <div className="space-y-3 max-h-[550px] overflow-y-auto pr-1">
              {inbounds.length === 0 ? (
                <div className="text-center py-10 text-slate-500 text-xs">
                  ยังไม่มีประวัติการรับเข้า
                </div>
              ) : (
                inbounds.map(inb => (
                  <div
                    key={inb.id}
                    className="bg-slate-800/60 p-4 rounded-xl border border-slate-700/80 space-y-2"
                  >
                    <div className="flex items-start justify-between">
                      <div>
                        <div className="flex items-center gap-1.5 flex-wrap">
                          <span className="font-mono text-xs text-emerald-400 font-bold bg-emerald-950 px-2 py-0.5 rounded border border-emerald-800">
                            {inb.docNo}
                          </span>
                          {inb.poNo && (
                            <span className="font-mono text-[10px] text-amber-300 font-bold bg-amber-950 px-1.5 py-0.5 rounded border border-amber-800">
                              PO: {inb.poNo}
                            </span>
                          )}
                        </div>
                        <h4 className="font-bold text-white text-sm mt-1">
                          {inb.supplierName}
                        </h4>
                      </div>
                      <span className="text-xs font-mono text-slate-400">{inb.date}</span>
                    </div>

                    <div className="text-xs text-slate-300 divide-y divide-slate-800/50">
                      {inb.items.map(i => (
                        <div key={i.productId} className="flex justify-between py-1">
                          <span className="truncate max-w-[200px]">{i.productName}</span>
                          <span className="font-mono text-emerald-400 font-semibold">+{i.quantity} {i.unit}</span>
                        </div>
                      ))}
                    </div>

                    {inb.note && (
                      <div className="text-[11px] text-slate-400 bg-slate-900/60 p-2 rounded-lg italic">
                        {inb.note}
                      </div>
                    )}

                    <div className="pt-2 border-t border-slate-700/60 flex justify-between items-center text-xs">
                      <span className="text-slate-400">ผู้บันทึก: {inb.createdBy}</span>
                      <span className="font-bold font-mono text-emerald-400 text-sm">
                        รวม: ฿{inb.totalAmount.toLocaleString()}
                      </span>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
