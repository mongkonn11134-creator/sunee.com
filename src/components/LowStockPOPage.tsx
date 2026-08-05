import React, { useState } from 'react';
import { 
  FileCheck, 
  AlertTriangle, 
  Printer, 
  CheckCircle, 
  Building, 
  Plus, 
  Trash2, 
  RefreshCw,
  ShoppingBag,
  Mail,
  Paperclip,
  ExternalLink,
  Send
} from 'lucide-react';
import { Product, Supplier, PurchaseOrder, POItem, AttachedDriveFile } from '../types';
import { GmailSendModal } from './GmailSendModal';
import { openGooglePicker } from '../lib/pickerService';
import { getAccessToken, googleSignIn } from '../lib/firebaseAuth';

interface LowStockPOPageProps {
  products: Product[];
  suppliers: Supplier[];
  pos: PurchaseOrder[];
  onAddPO: (po: Omit<PurchaseOrder, 'id'>) => void;
}

export const LowStockPOPage: React.FC<LowStockPOPageProps> = ({
  products,
  suppliers,
  pos,
  onAddPO
}) => {
  // Low stock products filter
  const lowStockProducts = products.filter(p => p.currentStock <= p.minStock);

  const [selectedSupplierId, setSelectedSupplierId] = useState<string>(
    suppliers[0]?.id || ''
  );
  const [poDate, setPoDate] = useState<string>(
    new Date().toISOString().split('T')[0]
  );
  const [expectedDeliveryDate, setExpectedDeliveryDate] = useState<string>(
    new Date(Date.now() + 3 * 24 * 60 * 60 * 1000).toISOString().split('T')[0]
  );
  const [createdBy, setCreatedBy] = useState<string>('ผู้จัดการฝ่ายจัดซื้อ');
  const [note, setNote] = useState<string>('สั่งซื้อด่วนเนื่องจากสต๊อกสินค้าต่ำกว่าเกณฑ์ขั้นต่ำ (Min Stock)');

  // Active PO Document to view / print
  const [activePO, setActivePO] = useState<PurchaseOrder | null>(pos[0] || null);

  // Gmail & Picker State
  const [isGmailModalOpen, setIsGmailModalOpen] = useState(false);
  const [gmailDefaultTo, setGmailDefaultTo] = useState('');
  const [gmailDefaultSubject, setGmailDefaultSubject] = useState('');
  const [gmailDefaultBodyHtml, setGmailDefaultBodyHtml] = useState('');
  const [draftAttachedFiles, setDraftAttachedFiles] = useState<AttachedDriveFile[]>([]);
  const [isAttaching, setIsAttaching] = useState(false);

  const handleOpenPickerForAttachment = async () => {
    setIsAttaching(true);
    try {
      let token = getAccessToken();
      if (!token) {
        const authRes = await googleSignIn();
        if (authRes) token = authRes.accessToken;
      }

      if (!token) {
        throw new Error('กรุณาล็อกอินด้วย Google Account ก่อนเปิด Google Picker');
      }

      await openGooglePicker({
        accessToken: token,
        viewType: 'all',
        onFilePicked: (file) => {
          setDraftAttachedFiles(prev => [
            ...prev,
            { id: file.id, name: file.name, url: file.url, mimeType: file.mimeType }
          ]);
        }
      });
    } catch (err: any) {
      alert(`ไม่สามารถเปิด Google Picker ได้: ${err.message}`);
    } finally {
      setIsAttaching(false);
    }
  };

  const handleOpenGmailForPO = (po: PurchaseOrder) => {
    const supplier = suppliers.find(s => s.id === po.supplierId);
    const supplierEmail = supplier?.email || 'supplier@example.com';

    const itemsTableHtml = po.items.map((it, i) => `
      <tr>
        <td style="padding:6px;border:1px solid #ddd;text-align:center;">${i+1}</td>
        <td style="padding:6px;border:1px solid #ddd;"><b>${it.productSku}</b> - ${it.productName}</td>
        <td style="padding:6px;border:1px solid #ddd;text-align:center;">${it.quantity} ${it.unit}</td>
        <td style="padding:6px;border:1px solid #ddd;text-align:right;">฿${it.unitPrice.toLocaleString()}</td>
        <td style="padding:6px;border:1px solid #ddd;text-align:right;"><b>฿${it.totalPrice.toLocaleString()}</b></td>
      </tr>
    `).join('');

    const bodyHtml = `
      <div style="font-family: sans-serif; line-height: 1.6; color: #333;">
        <h2 style="color: #065f46;">เรียน ${po.supplierName}</h2>
        <p>บริษัทฯ ขอส่งใบสั่งซื้อ (Purchase Order) เลขที่ <strong>${po.poNo}</strong> ประจำวันที่ ${po.date}</p>
        
        <table style="width:100%; border-collapse:collapse; margin: 15px 0; font-size:13px;">
          <thead>
            <tr style="background:#f3f4f6; text-align:left;">
              <th style="padding:8px;border:1px solid #ddd;">ลำดับ</th>
              <th style="padding:8px;border:1px solid #ddd;">รายการสินค้า</th>
              <th style="padding:8px;border:1px solid #ddd;text-align:center;">จำนวน</th>
              <th style="padding:8px;border:1px solid #ddd;text-align:right;">ราคา/หน่วย</th>
              <th style="padding:8px;border:1px solid #ddd;text-align:right;">รวมเงิน</th>
            </tr>
          </thead>
          <tbody>
            ${itemsTableHtml}
          </tbody>
          <tfoot>
            <tr style="background:#e5e7eb; font-weight:bold;">
              <td colspan="4" style="padding:8px;border:1px solid #ddd;text-align:right;">รวมทั้งสิ้น:</td>
              <td style="padding:8px;border:1px solid #ddd;text-align:right;color:#047857;">฿${po.totalAmount.toLocaleString()}</td>
            </tr>
          </tfoot>
        </table>

        <p><strong>กำหนดวันส่งมอบ:</strong> ${po.expectedDeliveryDate || 'โดยเร็วที่สุด'}</p>
        <p><strong>หมายเหตุ:</strong> ${po.note || '-'}</p>
        <hr style="border:none; border-top:1px solid #eee; margin:200px 0 10px;" />
        <p style="font-size:11px; color:#777;">ผู้ออกใบสั่งซื้อ: ${po.createdBy} | ระบบจัดส่งอัตโนมัติ Google Workspace API</p>
      </div>
    `;

    setGmailDefaultTo(supplierEmail);
    setGmailDefaultSubject(`[ใบสั่งซื้อ PO] เลขที่ ${po.poNo} - ${po.supplierName}`);
    setGmailDefaultBodyHtml(bodyHtml);
    setIsGmailModalOpen(true);
  };

  // Draft Items for new PO
  const [poDraftItems, setPoDraftItems] = useState<POItem[]>(() => {
    return lowStockProducts.map(p => {
      const suggested = Math.max(p.minStock * 2, p.maxStock - p.currentStock);
      return {
        productId: p.id,
        productSku: p.sku,
        productName: p.name,
        currentStock: p.currentStock,
        minStock: p.minStock,
        suggestedQty: suggested,
        quantity: suggested,
        unit: p.unit,
        unitPrice: p.costPrice,
        totalPrice: suggested * p.costPrice
      };
    });
  });

  const supplierLowStockCount = lowStockProducts.filter(
    p => p.supplierId === selectedSupplierId || !p.supplierId
  ).length;

  const handleQtyChange = (productId: string, newQty: number) => {
    setPoDraftItems(prev =>
      prev.map(item => {
        if (item.productId === productId) {
          const validQty = Math.max(1, newQty);
          return {
            ...item,
            quantity: validQty,
            totalPrice: validQty * item.unitPrice
          };
        }
        return item;
      })
    );
  };

  const handleRemoveItem = (productId: string) => {
    setPoDraftItems(prev => prev.filter(i => i.productId !== productId));
  };

  const calculateTotalPoAmount = () => {
    return poDraftItems.reduce((sum, i) => sum + i.totalPrice, 0);
  };

  const handleCreatePO = (e: React.FormEvent) => {
    e.preventDefault();
    if (poDraftItems.length === 0) {
      alert('ไม่มีรายการสินค้าสำหรับออกใบสั่งซื้อ PO');
      return;
    }

    const supplier = suppliers.find(s => s.id === selectedSupplierId);
    const poNo = `PO-${poDate.replace(/-/g, '')}-${Math.floor(100 + Math.random() * 900)}`;

    const newPO: Omit<PurchaseOrder, 'id'> = {
      poNo,
      date: poDate,
      supplierId: selectedSupplierId,
      supplierName: supplier?.name || 'ซัพพลายเออร์ทั่วไป',
      items: poDraftItems,
      totalAmount: calculateTotalPoAmount(),
      status: 'ordered',
      expectedDeliveryDate,
      note,
      createdBy,
      attachedFiles: draftAttachedFiles
    };

    onAddPO(newPO);
    const createdWithId: PurchaseOrder = { ...newPO, id: 'po-' + Date.now() };
    setActivePO(createdWithId);
    setDraftAttachedFiles([]);
    alert(`สร้างใบสั่งซื้อ PO เลขที่ ${poNo} เรียบร้อยแล้ว!`);
  };

  const handleTriggerPrint = () => {
    window.print();
  };

  return (
    <div className="space-y-6">
      {/* Top Banner */}
      <div className="print:hidden bg-slate-900/60 p-4 rounded-2xl border border-slate-800 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-white flex items-center gap-2">
            <FileCheck className="w-6 h-6 text-amber-400" />
            หน้าพิมพ์ใบสั่งซื้อสินค้าใกล้หมดสต็อก (Low Stock Purchase Order - PO)
          </h2>
          <p className="text-xs text-slate-400 mt-1">
            ตรวจพบสินค้าที่ต่ำกว่าเกณฑ์ Min Stock จำนวน <strong className="text-amber-400 font-mono">{lowStockProducts.length}</strong> รายการ สร้างและพิมพ์ใบสั่งซื้อส่งผู้จัดจำหน่ายได้ทันที
          </p>
        </div>
        {activePO && (
          <div className="flex items-center space-x-2">
            <button
              onClick={() => handleOpenGmailForPO(activePO)}
              className="flex items-center space-x-2 bg-rose-600 hover:bg-rose-500 text-white font-bold px-4 py-2.5 rounded-xl shadow-lg shadow-rose-600/30 transition-all text-sm"
            >
              <Mail className="w-4 h-4" />
              <span>ส่ง PO ผ่าน Gmail</span>
            </button>
            <button
              onClick={handleTriggerPrint}
              className="flex items-center space-x-2 bg-amber-600 hover:bg-amber-500 text-white font-bold px-4 py-2.5 rounded-xl shadow-lg shadow-amber-600/30 transition-all text-sm"
            >
              <Printer className="w-4 h-4" />
              <span>พิมพ์ใบสั่งซื้อ (PDF)</span>
            </button>
          </div>
        )}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 print:block">
        {/* Left Side: Auto PO Generator Form (Hidden in print) */}
        <div className="lg:col-span-6 space-y-4 print:hidden">
          <div className="bg-slate-900 p-5 rounded-2xl border border-slate-800 shadow-xl space-y-4">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <h3 className="text-base font-bold text-white flex items-center gap-2">
                <AlertTriangle className="w-5 h-5 text-amber-400" />
                สร้างใบ PO สั่งซื้อสินค้าเติมสต๊อก
              </h3>
              <span className="text-xs bg-amber-500/20 text-amber-300 font-semibold px-2.5 py-1 rounded-full border border-amber-500/30">
                Min Stock Auto Generator
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-slate-300 text-xs font-semibold mb-1">
                  เลือกผู้จัดจำหน่าย (Supplier) *
                </label>
                <select
                  value={selectedSupplierId}
                  onChange={e => setSelectedSupplierId(e.target.value)}
                  className="w-full bg-slate-800 border border-slate-700 text-white rounded-xl px-3 py-2 text-sm"
                >
                  {suppliers.map(s => (
                    <option key={s.id} value={s.id}>{s.name}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-slate-300 text-xs font-semibold mb-1">วันที่ออกใบ PO</label>
                <input
                  type="date"
                  value={poDate}
                  onChange={e => setPoDate(e.target.value)}
                  className="w-full bg-slate-800 border border-slate-700 text-white text-sm rounded-xl px-3 py-2"
                />
              </div>

              <div>
                <label className="block text-slate-400 text-xs mb-1">กำหนดวันส่งมอบสินค้า</label>
                <input
                  type="date"
                  value={expectedDeliveryDate}
                  onChange={e => setExpectedDeliveryDate(e.target.value)}
                  className="w-full bg-slate-800 border border-slate-700 text-white text-sm rounded-xl px-3 py-2"
                />
              </div>

              <div>
                <label className="block text-slate-400 text-xs mb-1">ผู้ออกใบ PO</label>
                <input
                  type="text"
                  value={createdBy}
                  onChange={e => setCreatedBy(e.target.value)}
                  className="w-full bg-slate-800 border border-slate-700 text-white text-sm rounded-xl px-3 py-2"
                />
              </div>
            </div>

            {/* Item list to order */}
            <div className="space-y-2">
              <div className="flex justify-between items-center text-xs font-bold text-slate-300">
                <span>รายการสินค้าสั่งซื้อแนะนำ ({poDraftItems.length} รายการ):</span>
                <span className="text-emerald-400 font-mono text-sm">
                  รวมมูลค่า: ฿{calculateTotalPoAmount().toLocaleString()}
                </span>
              </div>

              {poDraftItems.length === 0 ? (
                <div className="text-center py-8 bg-slate-800/30 rounded-xl border border-slate-800 text-slate-500 text-xs">
                  ไม่มีสินค้าสต๊อกต่ำในขณะนี้ หรือถูกลบออกทั้งหมดแล้ว
                </div>
              ) : (
                <div className="overflow-x-auto rounded-xl border border-slate-800 max-h-72">
                  <table className="w-full text-left text-slate-300 text-xs">
                    <thead className="bg-slate-800 text-slate-400 font-semibold sticky top-0">
                      <tr>
                        <th className="px-3 py-2">สินค้า</th>
                        <th className="px-3 py-2 text-center">คงเหลือ/Min</th>
                        <th className="px-3 py-2 text-center">จำนวนสั่งซื้อ</th>
                        <th className="px-3 py-2 text-right">ราคา/หน่วย</th>
                        <th className="px-3 py-2 text-right">รวมเงิน</th>
                        <th className="px-3 py-2 text-center">ลบ</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-800 bg-slate-900">
                      {poDraftItems.map(item => (
                        <tr key={item.productId}>
                          <td className="px-3 py-2 font-medium text-white">
                            <div>{item.productName}</div>
                            <div className="text-[10px] text-blue-400 font-mono">{item.productSku}</div>
                          </td>
                          <td className="px-3 py-2 text-center font-mono text-amber-400">
                            {item.currentStock} / {item.minStock} {item.unit}
                          </td>
                          <td className="px-3 py-2 text-center">
                            <input
                              type="number"
                              min="1"
                              value={item.quantity}
                              onChange={e => handleQtyChange(item.productId, parseInt(e.target.value) || 1)}
                              className="w-16 bg-slate-800 border border-slate-700 text-white rounded-lg px-2 py-1 text-center font-mono font-bold"
                            />
                          </td>
                          <td className="px-3 py-2 text-right font-mono text-slate-400">
                            ฿{item.unitPrice}
                          </td>
                          <td className="px-3 py-2 text-right font-mono text-emerald-400 font-bold">
                            ฿{item.totalPrice.toLocaleString()}
                          </td>
                          <td className="px-3 py-2 text-center">
                            <button
                              type="button"
                              onClick={() => handleRemoveItem(item.productId)}
                              className="text-slate-400 hover:text-rose-400 p-1"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>

            {/* Google Drive Attachments section via Google Picker */}
            <div className="pt-2 border-t border-slate-800 space-y-2">
              <div className="flex justify-between items-center text-xs">
                <span className="text-slate-300 font-semibold flex items-center gap-1.5">
                  <Paperclip className="w-4 h-4 text-blue-400" />
                  เอกสารแนบจาก Google Drive (Google Picker)
                </span>
                <button
                  type="button"
                  onClick={handleOpenPickerForAttachment}
                  disabled={isAttaching}
                  className="bg-slate-800 hover:bg-slate-700 text-blue-300 border border-blue-500/30 text-[11px] font-bold px-3 py-1.5 rounded-lg flex items-center gap-1 transition-all"
                >
                  <Paperclip className="w-3.5 h-3.5" />
                  <span>{isAttaching ? 'กำลังเปิด...' : '+ แนบไฟล์ Drive'}</span>
                </button>
              </div>

              {draftAttachedFiles.length > 0 && (
                <div className="flex flex-wrap gap-2 pt-1">
                  {draftAttachedFiles.map((file, idx) => (
                    <a
                      key={idx}
                      href={file.url}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1.5 px-2.5 py-1 bg-slate-800 border border-slate-700 text-slate-200 text-[11px] rounded-lg hover:border-blue-500 transition-colors"
                    >
                      <Paperclip className="w-3 h-3 text-blue-400" />
                      <span className="truncate max-w-[150px]">{file.name}</span>
                      <ExternalLink className="w-3 h-3 text-slate-400" />
                    </a>
                  ))}
                </div>
              )}
            </div>

            <button
              onClick={handleCreatePO}
              disabled={poDraftItems.length === 0}
              className="w-full bg-amber-600 hover:bg-amber-500 disabled:opacity-50 text-white font-bold py-3 rounded-xl shadow-lg shadow-amber-600/30 flex items-center justify-center space-x-2 text-sm transition-all"
            >
              <CheckCircle className="w-5 h-5" />
              <span>ยืนยันสร้างใบสั่งซื้อ PO ใหม่</span>
            </button>
          </div>

          {/* List of Previous POs */}
          <div className="bg-slate-900 p-5 rounded-2xl border border-slate-800 shadow-xl space-y-3">
            <h4 className="text-sm font-bold text-white">ประวัติใบสั่งซื้อ PO ที่ออกแล้ว</h4>
            <div className="space-y-2 max-h-48 overflow-y-auto pr-1">
              {pos.map(po => (
                <div
                  key={po.id}
                  onClick={() => setActivePO(po)}
                  className={`p-3 rounded-xl border text-xs cursor-pointer flex justify-between items-center transition-all ${
                    activePO?.id === po.id
                      ? 'bg-amber-950/40 border-amber-500/60 text-white font-semibold'
                      : 'bg-slate-800/60 border-slate-700/60 text-slate-300 hover:bg-slate-800'
                  }`}
                >
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-amber-400 font-bold">{po.poNo}</span>
                    <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                      po.status === 'received' 
                        ? 'bg-emerald-950 text-emerald-300 border border-emerald-800' 
                        : 'bg-amber-950 text-amber-300 border border-amber-800'
                    }`}>
                      {po.status === 'received' ? 'รับสินค้าแล้ว' : 'รอรับสินค้า'}
                    </span>
                    <span className="text-slate-400">({po.supplierName})</span>
                  </div>
                  <div className="font-mono text-emerald-400 font-bold">
                    ฿{po.totalAmount.toLocaleString()}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Right Side: Official Printable PO Document Sheet */}
        <div className="lg:col-span-6 print:w-full">
          {!activePO ? (
            <div className="text-center py-12 bg-slate-900 rounded-2xl border border-slate-800 text-slate-500 text-xs">
              กรุณาสร้างหรือเลือกใบ PO เพื่อดูตัวอย่างเอกสารสำหรับพิมพ์
            </div>
          ) : (
            <div className="bg-white text-slate-900 p-8 sm:p-10 rounded-2xl shadow-2xl border border-slate-300 space-y-5 font-sans print:shadow-none print:border-none print:p-0 print:m-0 print:w-full">
              {/* Header */}
              <div className="border-b-2 border-slate-900 pb-4 flex justify-between items-start">
                <div>
                  <h1 className="text-2xl font-black text-slate-900 tracking-tight">
                    บริษัท สต๊อกไทย ดิสทริบิวชั่น จำกัด
                  </h1>
                  <p className="text-[11px] text-slate-600 mt-0.5">
                    888 ถนนรามอินทรา แขวงอนุสาวรีย์ เขตบางเขน กรุงเทพฯ 10220<br />
                    เลขประจำตัวผู้เสียภาษี: 0105565001234 | โทร: 02-999-8888
                  </p>
                </div>
                <div className="text-right border-l-4 border-amber-500 pl-3 py-0.5">
                  <h2 className="text-xl font-bold text-slate-900">ใบสั่งซื้อ (PURCHASE ORDER)</h2>
                  <p className="text-xs font-mono font-bold text-amber-700 mt-1">
                    เลขที่ / PO NO: {activePO.poNo}
                  </p>
                  <p className="text-xs text-slate-600">วันที่สั่งซื้อ: {activePO.date}</p>
                </div>
              </div>

              {/* Vendor Details */}
              <div className="grid grid-cols-2 gap-4 bg-slate-50 p-3.5 rounded-xl border border-slate-200 text-xs">
                <div>
                  <span className="font-bold text-slate-500 block uppercase">ผู้จัดจำหน่าย / VENDOR:</span>
                  <strong className="text-sm text-slate-900 block mt-0.5">{activePO.supplierName}</strong>
                  <span className="text-slate-600 block">กำหนดวันส่งมอบ: {activePO.expectedDeliveryDate || '-'}</span>
                </div>
                <div>
                  <span className="font-bold text-slate-500 block uppercase">เงื่อนไข / TERMS:</span>
                  <span className="text-slate-700 block mt-0.5">ผู้ออกเอกสาร: <strong>{activePO.createdBy}</strong></span>
                  <span className="text-slate-700 block">เครดิตการชำระ: 30 วัน</span>
                  <span className="text-slate-700 block">หมายเหตุ: {activePO.note || 'สั่งซื้อสินค้าตามเกณฑ์ Min Stock'}</span>
                </div>
              </div>

              {/* Items Table */}
              <table className="w-full text-left text-xs border-collapse">
                <thead>
                  <tr className="bg-slate-900 text-white font-bold">
                    <th className="p-2 border border-slate-800 text-center w-10">ลำดับ</th>
                    <th className="p-2 border border-slate-800">รหัส SKU</th>
                    <th className="p-2 border border-slate-800">รายการสินค้า</th>
                    <th className="p-2 border border-slate-800 text-center">จำนวนสั่ง</th>
                    <th className="p-2 border border-slate-800 text-center">หน่วย</th>
                    <th className="p-2 border border-slate-800 text-right">ราคา/หน่วย</th>
                    <th className="p-2 border border-slate-800 text-right">จำนวนเงิน (บาท)</th>
                  </tr>
                </thead>
                <tbody>
                  {activePO.items.map((item, idx) => (
                    <tr key={idx} className="border-b border-slate-200">
                      <td className="p-2 border border-slate-200 text-center font-mono">{idx + 1}</td>
                      <td className="p-2 border border-slate-200 font-mono font-bold text-amber-800">{item.productSku}</td>
                      <td className="p-2 border border-slate-200 font-medium">{item.productName}</td>
                      <td className="p-2 border border-slate-200 text-center font-mono font-bold">{item.quantity}</td>
                      <td className="p-2 border border-slate-200 text-center">{item.unit}</td>
                      <td className="p-2 border border-slate-200 text-right font-mono">฿{item.unitPrice.toLocaleString()}</td>
                      <td className="p-2 border border-slate-200 text-right font-mono font-bold">฿{item.totalPrice.toLocaleString()}</td>
                    </tr>
                  ))}
                </tbody>
                <tfoot>
                  <tr className="bg-slate-100 font-bold border-t-2 border-slate-900">
                    <td colSpan={5} className="p-2.5 text-right">ยอดรวมมูลค่าสินค้าสั่งซื้อสุทธิ:</td>
                    <td colSpan={2} className="p-2.5 text-right font-mono text-base text-amber-900">
                      ฿{activePO.totalAmount.toLocaleString()}
                    </td>
                  </tr>
                </tfoot>
              </table>

              {/* Attached Files from Google Drive */}
              {activePO.attachedFiles && activePO.attachedFiles.length > 0 && (
                <div className="bg-slate-50 p-3 rounded-xl border border-slate-200 text-xs space-y-1 print:hidden">
                  <span className="font-bold text-slate-700 flex items-center gap-1">
                    <Paperclip className="w-3.5 h-3.5 text-blue-600" />
                    เอกสารแนบจาก Google Drive:
                  </span>
                  <div className="flex flex-wrap gap-2 pt-1">
                    {activePO.attachedFiles.map((file, idx) => (
                      <a
                        key={idx}
                        href={file.url}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1 px-2 py-1 bg-white border border-slate-300 rounded text-blue-700 hover:underline text-[11px]"
                      >
                        <Paperclip className="w-3 h-3 text-blue-500" />
                        <span>{file.name}</span>
                        <ExternalLink className="w-3 h-3 text-slate-400" />
                      </a>
                    ))}
                  </div>
                </div>
              )}

              {/* Signatures */}
              <div className="pt-8 grid grid-cols-2 gap-8 text-center text-xs">
                <div className="space-y-10">
                  <div className="border-b border-dashed border-slate-400 pb-1"></div>
                  <div>
                    <p className="font-bold text-slate-800">( {activePO.createdBy} )</p>
                    <p className="text-slate-500 text-[11px]">ผู้จัดทำเอกสารใบสั่งซื้อ</p>
                  </div>
                </div>

                <div className="space-y-10">
                  <div className="border-b border-dashed border-slate-400 pb-1"></div>
                  <div>
                    <p className="font-bold text-slate-800">( .................................................... )</p>
                    <p className="text-slate-500 text-[11px]">ผู้อนุมัติสั่งซื้อ (Authorized Signature)</p>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      <GmailSendModal
        isOpen={isGmailModalOpen}
        onClose={() => setIsGmailModalOpen(false)}
        defaultTo={gmailDefaultTo}
        defaultSubject={gmailDefaultSubject}
        defaultBodyHtml={gmailDefaultBodyHtml}
        onSuccess={() => {
          if (activePO) {
            setActivePO({
              ...activePO,
              sentViaGmailAt: new Date().toISOString()
            });
          }
        }}
      />
    </div>
  );
};
