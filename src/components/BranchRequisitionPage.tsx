import React, { useState, useEffect } from 'react';
import { 
  Building2, 
  Plus, 
  Trash2, 
  CheckCircle, 
  AlertCircle, 
  Printer, 
  FileText,
  Calendar,
  User,
  ShoppingBag,
  ArrowRight
} from 'lucide-react';
import { Branch, Product, BranchRequisition, RequisitionItem, ActiveTab } from '../types';

interface BranchRequisitionPageProps {
  branches: Branch[];
  products: Product[];
  requisitions: BranchRequisition[];
  onAddRequisition: (requisition: Omit<BranchRequisition, 'id'>) => void;
  setActiveTab: (tab: ActiveTab) => void;
  onSelectRequisitionForPrint: (requisition: BranchRequisition) => void;
  preSelectedProduct?: Product | null;
}

export const BranchRequisitionPage: React.FC<BranchRequisitionPageProps> = ({
  branches,
  products,
  requisitions,
  onAddRequisition,
  setActiveTab,
  onSelectRequisitionForPrint,
  preSelectedProduct
}) => {
  // Form State
  const [selectedBranchId, setSelectedBranchId] = useState<string>(branches[0]?.id || '');
  const [requestedBy, setRequestedBy] = useState<string>('เจ้าหน้าที่ประจำสาขา');
  const [note, setNote] = useState<string>('เบิกสินค้าประจำวัน');
  const [docDate, setDocDate] = useState<string>(new Date().toISOString().split('T')[0]);

  // Selected Items for current requisition
  const [cartItems, setCartItems] = useState<RequisitionItem[]>([]);
  const [selectedProdId, setSelectedProdId] = useState<string>(products[0]?.id || '');
  const [selectedQty, setSelectedQty] = useState<number>(1);

  // Auto add preSelectedProduct if came from products page
  useEffect(() => {
    if (preSelectedProduct) {
      addItemToCart(preSelectedProduct, 1);
    }
  }, [preSelectedProduct]);

  const addItemToCart = (prod: Product, qty: number) => {
    if (qty <= 0) return;

    setCartItems(prev => {
      const existingIndex = prev.findIndex(item => item.productId === prod.id);
      if (existingIndex >= 0) {
        const updated = [...prev];
        updated[existingIndex].quantity += qty;
        return updated;
      } else {
        return [
          ...prev,
          {
            productId: prod.id,
            productSku: prod.sku,
            productName: prod.name,
            quantity: qty,
            unit: prod.unit,
            unitPrice: prod.sellingPrice,
            currentStockAtRequest: prod.currentStock
          }
        ];
      }
    });
  };

  const handleAddSelectedToCart = () => {
    const prod = products.find(p => p.id === selectedProdId);
    if (!prod) return;
    addItemToCart(prod, selectedQty);
    setSelectedQty(1);
  };

  const handleRemoveFromCart = (productId: string) => {
    setCartItems(prev => prev.filter(item => item.productId !== productId));
  };

  const handleUpdateCartQty = (productId: string, newQty: number) => {
    if (newQty <= 0) {
      handleRemoveFromCart(productId);
      return;
    }
    setCartItems(prev =>
      prev.map(item => item.productId === productId ? { ...item, quantity: newQty } : item)
    );
  };

  const calculateTotalAmount = () => {
    return cartItems.reduce((sum, item) => sum + (item.quantity * item.unitPrice), 0);
  };

  const calculateTotalQty = () => {
    return cartItems.reduce((sum, item) => sum + item.quantity, 0);
  };

  const handleSaveRequisition = (e: React.FormEvent) => {
    e.preventDefault();
    if (cartItems.length === 0) {
      alert('กรุณาเลือกสินค้าอย่างน้อย 1 รายการเพื่อทำรายการเบิก');
      return;
    }

    // Check stock overflow warning
    const overflowItems = cartItems.filter(item => {
      const prod = products.find(p => p.id === item.productId);
      return prod && item.quantity > prod.currentStock;
    });

    if (overflowItems.length > 0) {
      const confirmProceed = confirm(
        `คำเตือน: มีรายการสินค้าเบิกมากกว่าสต๊อกคงเหลือในคลัง (${overflowItems.map(i => i.productName).join(', ')})\nคุณต้องการยืนยันการเบิกสินค้าหรือไม่?`
      );
      if (!confirmProceed) return;
    }

    const branch = branches.find(b => b.id === selectedBranchId);
    const docNo = `REQ-${docDate.replace(/-/g, '')}-${Math.floor(100 + Math.random() * 900)}`;

    const newReq: Omit<BranchRequisition, 'id'> = {
      docNo,
      date: docDate,
      branchId: selectedBranchId,
      branchName: branch?.name || 'สาขาไม่ระบุ',
      items: cartItems,
      totalItems: calculateTotalQty(),
      totalAmount: calculateTotalAmount(),
      status: 'completed',
      note,
      requestedBy,
      approvedBy: 'คลังสินค้ากลาง'
    };

    onAddRequisition(newReq);
    setCartItems([]);
    alert(`บันทึกใบเบิกสินค้า ${docNo} สำเร็จเรียบร้อย! ระบบทำการตัดสต๊อกสินค้าอัตโนมัติแล้ว`);
  };

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="bg-slate-900/60 p-4 rounded-2xl border border-slate-800 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-white flex items-center gap-2">
            <Building2 className="w-6 h-6 text-blue-400" />
            หน้าเบิกสินค้าประจำสาขา (Branch Requisition)
          </h2>
          <p className="text-xs text-slate-400 mt-1">
            เลือกสาขาที่ต้องการเบิกสินค้า ระบุรายการและจำนวนเพื่อตัดสต๊อกคลังกลาง และพิมพ์ใบเบิกสินค้า
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Side: Create New Requisition Form */}
        <div className="lg:col-span-7 space-y-4">
          <div className="bg-slate-900 p-5 rounded-2xl border border-slate-800 shadow-xl space-y-4">
            <h3 className="text-base font-bold text-white flex items-center justify-between border-b border-slate-800 pb-3">
              <span className="flex items-center gap-2">
                <ShoppingBag className="w-5 h-5 text-emerald-400" />
                สร้างรายการเบิกสินค้าใหม่
              </span>
              <span className="text-xs font-mono text-blue-400 bg-blue-950 px-2 py-1 rounded border border-blue-800">
                ตัดสต๊อกอัตโนมัติ
              </span>
            </h3>

            {/* Branch Selection & Header Details */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-slate-300 text-xs font-semibold mb-1">
                  เลือกสาขาที่เบิกสินค้า *
                </label>
                <select
                  value={selectedBranchId}
                  onChange={e => setSelectedBranchId(e.target.value)}
                  className="w-full bg-slate-800 border border-blue-500/50 text-white rounded-xl px-3 py-2.5 text-sm font-medium focus:ring-2 focus:ring-blue-500 focus:outline-none"
                >
                  {branches.map(b => (
                    <option key={b.id} value={b.id}>
                      {b.name} ({b.code})
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-slate-300 text-xs font-semibold mb-1">
                  วันที่เบิกสินค้า
                </label>
                <div className="relative">
                  <Calendar className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
                  <input
                    type="date"
                    value={docDate}
                    onChange={e => setDocDate(e.target.value)}
                    className="w-full bg-slate-800 border border-slate-700 text-white text-sm rounded-xl pl-9 pr-3 py-2 focus:ring-2 focus:ring-blue-500"
                  />
                </div>
              </div>

              <div>
                <label className="block text-slate-400 text-xs mb-1">ชื่อผู้เบิกสินค้า</label>
                <input
                  type="text"
                  value={requestedBy}
                  onChange={e => setRequestedBy(e.target.value)}
                  placeholder="เช่น คุณสมชาย (ผู้จัดการสาขา)"
                  className="w-full bg-slate-800 border border-slate-700 text-white text-sm rounded-xl px-3 py-2"
                />
              </div>

              <div>
                <label className="block text-slate-400 text-xs mb-1">หมายเหตุการเบิก</label>
                <input
                  type="text"
                  value={note}
                  onChange={e => setNote(e.target.value)}
                  placeholder="เช่น เบิกเติมหน้าร้านประจำสัปดาห์"
                  className="w-full bg-slate-800 border border-slate-700 text-white text-sm rounded-xl px-3 py-2"
                />
              </div>
            </div>

            {/* Product Add Selector Row */}
            <div className="bg-slate-800/60 p-3.5 rounded-xl border border-slate-700/60 space-y-2">
              <label className="block text-xs font-bold text-slate-200">
                + เลือกสินค้าเข้าตารางเบิก
              </label>
              <div className="grid grid-cols-1 sm:grid-cols-12 gap-2">
                <div className="sm:col-span-7">
                  <select
                    value={selectedProdId}
                    onChange={e => setSelectedProdId(e.target.value)}
                    className="w-full bg-slate-900 border border-slate-700 text-white text-sm rounded-xl px-3 py-2"
                  >
                    {products.map(p => (
                      <option key={p.id} value={p.id}>
                        {p.name} (คงเหลือ: {p.currentStock} {p.unit})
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
                    className="w-full bg-slate-900 border border-slate-700 text-white text-sm rounded-xl px-3 py-2 font-mono text-center"
                    placeholder="จำนวน"
                  />
                </div>
                <div className="sm:col-span-2">
                  <button
                    type="button"
                    onClick={handleAddSelectedToCart}
                    className="w-full h-full bg-emerald-600 hover:bg-emerald-500 text-white font-bold py-2 rounded-xl text-xs flex items-center justify-center space-x-1 shadow-md shadow-emerald-600/30 transition-all"
                  >
                    <Plus className="w-4 h-4" />
                    <span>เพิ่ม</span>
                  </button>
                </div>
              </div>
            </div>

            {/* Cart Table */}
            <div className="space-y-2">
              <div className="text-xs font-bold text-slate-300 flex justify-between">
                <span>รายการสินค้าที่จะเบิก ({cartItems.length} รายการ):</span>
                <span>ยอดรวมทั้งสิ้น: <strong className="text-emerald-400 font-mono text-sm">฿{calculateTotalAmount().toLocaleString()}</strong></span>
              </div>

              {cartItems.length === 0 ? (
                <div className="text-center py-8 bg-slate-800/30 rounded-xl border border-dashed border-slate-700 text-slate-500 text-xs">
                  ยังไม่มีสินค้าในรายการเบิก กรุณาเลือกสินค้าด้านบนแล้วกด "เพิ่ม"
                </div>
              ) : (
                <div className="overflow-x-auto rounded-xl border border-slate-800">
                  <table className="w-full text-left text-slate-300 text-xs">
                    <thead className="bg-slate-800 text-slate-400 font-semibold border-b border-slate-700">
                      <tr>
                        <th className="px-3 py-2">สินค้า</th>
                        <th className="px-3 py-2 text-center">คลังคงเหลือ</th>
                        <th className="px-3 py-2 text-center">จำนวนเบิก</th>
                        <th className="px-3 py-2 text-right">ราคา/หน่วย</th>
                        <th className="px-3 py-2 text-right">รวม</th>
                        <th className="px-3 py-2 text-center">ลบ</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-800 bg-slate-900">
                      {cartItems.map((item) => {
                        const prod = products.find(p => p.id === item.productId);
                        const isOver = prod && item.quantity > prod.currentStock;

                        return (
                          <tr key={item.productId} className={isOver ? 'bg-rose-950/20' : ''}>
                            <td className="px-3 py-2 font-medium text-white">
                              <div>{item.productName}</div>
                              <div className="text-[10px] text-blue-400 font-mono">{item.productSku}</div>
                            </td>
                            <td className="px-3 py-2 text-center font-mono">
                              <span className={isOver ? 'text-rose-400 font-bold' : 'text-slate-400'}>
                                {prod?.currentStock ?? '-'} {item.unit}
                              </span>
                            </td>
                            <td className="px-3 py-2 text-center">
                              <input
                                type="number"
                                min="1"
                                value={item.quantity}
                                onChange={e => handleUpdateCartQty(item.productId, parseInt(e.target.value) || 0)}
                                className="w-16 bg-slate-800 border border-slate-700 text-white rounded-lg px-2 py-1 text-center font-mono font-bold"
                              />
                            </td>
                            <td className="px-3 py-2 text-right font-mono text-slate-400">
                              ฿{item.unitPrice}
                            </td>
                            <td className="px-3 py-2 text-right font-mono text-emerald-400 font-bold">
                              ฿{(item.quantity * item.unitPrice).toLocaleString()}
                            </td>
                            <td className="px-3 py-2 text-center">
                              <button
                                type="button"
                                onClick={() => handleRemoveFromCart(item.productId)}
                                className="text-slate-400 hover:text-rose-400 p-1"
                              >
                                <Trash2 className="w-4 h-4" />
                              </button>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              )}
            </div>

            {/* Submit Action */}
            <button
              onClick={handleSaveRequisition}
              disabled={cartItems.length === 0}
              className="w-full bg-blue-600 hover:bg-blue-500 disabled:opacity-50 text-white font-bold py-3 rounded-xl shadow-lg shadow-blue-600/30 flex items-center justify-center space-x-2 text-sm transition-all"
            >
              <CheckCircle className="w-5 h-5" />
              <span>ยืนยันบันทึกการเบิกสินค้า (ตัดสต๊อก)</span>
            </button>
          </div>
        </div>

        {/* Right Side: Requisition History & Daily Printable Summary */}
        <div className="lg:col-span-5 space-y-4">
          <div className="bg-slate-900 p-5 rounded-2xl border border-slate-800 shadow-xl space-y-4">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <h3 className="text-base font-bold text-white flex items-center gap-2">
                <FileText className="w-5 h-5 text-blue-400" />
                ประวัติการเบิกสินค้าประจำสาขา
              </h3>
              <button
                onClick={() => setActiveTab('daily_branch_print')}
                className="text-xs bg-slate-800 hover:bg-slate-700 text-blue-300 px-3 py-1.5 rounded-lg border border-slate-700 flex items-center gap-1 font-medium transition-colors"
              >
                <Printer className="w-3.5 h-3.5" />
                <span>หน้าพิมพ์รวมใบเบิก</span>
              </button>
            </div>

            <div className="space-y-3 max-h-[600px] overflow-y-auto pr-1">
              {requisitions.length === 0 ? (
                <div className="text-center py-10 text-slate-500 text-xs">
                  ยังไม่มีประวัติการเบิกสินค้า
                </div>
              ) : (
                requisitions.map((req) => (
                  <div
                    key={req.id}
                    className="bg-slate-800/60 p-4 rounded-xl border border-slate-700/80 space-y-2 hover:border-slate-600 transition-all"
                  >
                    <div className="flex items-start justify-between">
                      <div>
                        <span className="font-mono text-xs text-blue-400 font-bold bg-blue-950 px-2 py-0.5 rounded border border-blue-800">
                          {req.docNo}
                        </span>
                        <h4 className="font-bold text-white text-sm mt-1">
                          {req.branchName}
                        </h4>
                      </div>
                      <span className="text-xs font-mono text-slate-400">
                        {req.date}
                      </span>
                    </div>

                    <div className="text-xs text-slate-300 space-y-1">
                      <div>รายการเบิก: <strong>{req.items.length} รายการ ({req.totalItems} ชิ้น)</strong></div>
                      <div>ผู้เบิก: <span className="text-slate-400">{req.requestedBy}</span></div>
                      {req.note && <div className="text-slate-400 italic">"{req.note}"</div>}
                    </div>

                    <div className="flex items-center justify-between pt-2 border-t border-slate-700/60">
                      <span className="text-xs font-bold text-emerald-400 font-mono">
                        มูลค่ารวม: ฿{req.totalAmount.toLocaleString()}
                      </span>
                      <button
                        onClick={() => {
                          onSelectRequisitionForPrint(req);
                          setActiveTab('daily_branch_print');
                        }}
                        className="flex items-center space-x-1 px-3 py-1 bg-slate-700 hover:bg-slate-600 text-white rounded-lg text-xs font-medium transition-colors"
                      >
                        <Printer className="w-3.5 h-3.5 text-blue-300" />
                        <span>พิมพ์ใบเบิก</span>
                      </button>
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
