import React, { useState } from 'react';
import { Printer, Building2, Calendar, FileText, CheckCircle2, ArrowLeft } from 'lucide-react';
import { Branch, BranchRequisition } from '../types';

interface DailyBranchPrintPageProps {
  branches: Branch[];
  requisitions: BranchRequisition[];
  selectedRequisitionForPrint: BranchRequisition | null;
}

export const DailyBranchPrintPage: React.FC<DailyBranchPrintPageProps> = ({
  branches,
  requisitions,
  selectedRequisitionForPrint
}) => {
  const [selectedBranchId, setSelectedBranchId] = useState<string>(
    selectedRequisitionForPrint?.branchId || branches[0]?.id || ''
  );
  const [selectedDate, setSelectedDate] = useState<string>(
    selectedRequisitionForPrint?.date || new Date().toISOString().split('T')[0]
  );
  const [activeReqId, setActiveReqId] = useState<string>(
    selectedRequisitionForPrint?.id || ''
  );

  // Filter requisitions matching branch and date
  const filteredRequisitions = requisitions.filter(r => {
    const matchesBranch = selectedBranchId === 'all' || r.branchId === selectedBranchId;
    const matchesDate = !selectedDate || r.date === selectedDate;
    return matchesBranch && matchesDate;
  });

  // Active requisition document to view/print
  const currentReq = requisitions.find(r => r.id === activeReqId) || filteredRequisitions[0] || requisitions[0];
  const branch = branches.find(b => b.id === (currentReq?.branchId || selectedBranchId));

  const handleTriggerPrint = () => {
    window.print();
  };

  return (
    <div className="space-y-6">
      {/* Top Controls - Non-Printable */}
      <div className="print:hidden bg-slate-900/60 p-4 rounded-2xl border border-slate-800 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h2 className="text-xl font-bold text-white flex items-center gap-2">
              <Printer className="w-6 h-6 text-blue-400" />
              พิมพ์ใบรวมเบิกสินค้าประจำสาขา (Daily Branch Delivery Note)
            </h2>
            <p className="text-xs text-slate-400 mt-1">
              เลือกสาขาและวันที่เพื่อสร้างใบสรุปการเบิกส่งมอบสินค้า พร้อมช่องลงนามรับ-ส่งของมาตรฐาน
            </p>
          </div>
          <button
            onClick={handleTriggerPrint}
            disabled={!currentReq}
            className="flex items-center justify-center space-x-2 bg-blue-600 hover:bg-blue-500 disabled:opacity-50 text-white font-bold px-5 py-2.5 rounded-xl shadow-lg shadow-blue-600/30 transition-all text-sm"
          >
            <Printer className="w-4 h-4" />
            <span>พิมพ์เอกสารใบรวมเบิก (Print PDF)</span>
          </button>
        </div>

        {/* Filter Controls */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 bg-slate-900 p-3 rounded-xl border border-slate-800">
          <div>
            <label className="block text-slate-400 text-xs mb-1">เลือกสาขา</label>
            <select
              value={selectedBranchId}
              onChange={e => setSelectedBranchId(e.target.value)}
              className="w-full bg-slate-800 border border-slate-700 text-white text-xs rounded-xl px-3 py-2"
            >
              <option value="all">ทุกสาขา</option>
              {branches.map(b => (
                <option key={b.id} value={b.id}>{b.name}</option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-slate-400 text-xs mb-1">วันที่ประจำวัน</label>
            <input
              type="date"
              value={selectedDate}
              onChange={e => setSelectedDate(e.target.value)}
              className="w-full bg-slate-800 border border-slate-700 text-white text-xs rounded-xl px-3 py-2"
            />
          </div>

          <div>
            <label className="block text-slate-400 text-xs mb-1">เลือกเลขที่ใบเบิกที่จะพิมพ์</label>
            <select
              value={activeReqId}
              onChange={e => setActiveReqId(e.target.value)}
              className="w-full bg-slate-800 border border-slate-700 text-white text-xs rounded-xl px-3 py-2 font-mono"
            >
              {filteredRequisitions.map(r => (
                <option key={r.id} value={r.id}>
                  {r.docNo} - {r.branchName} ({r.items.length} รายการ)
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* Official Printable Receipt Voucher Document Sheet */}
      {!currentReq ? (
        <div className="print:hidden text-center py-12 bg-slate-900 rounded-2xl border border-slate-800 text-slate-400">
          ไม่พบรายการเบิกสินค้าตรงตามสาขาและวันที่เลือก
        </div>
      ) : (
        <div className="bg-white text-slate-900 p-8 sm:p-12 rounded-2xl shadow-2xl border border-slate-300 max-w-4xl mx-auto space-y-6 font-sans print:shadow-none print:border-none print:p-0 print:m-0 print:w-full print:max-w-none">
          {/* Header */}
          <div className="border-b-2 border-slate-900 pb-4 flex flex-col sm:flex-row justify-between items-start gap-4">
            <div>
              <h1 className="text-2xl font-black tracking-tight text-slate-900">
                บริษัท สต๊อกไทย ดิสทริบิวชั่น จำกัด
              </h1>
              <p className="text-xs text-slate-600 mt-1">
                คลังสินค้ากลาง (Central Warehouse) - ศูนย์กระจายสินค้าประจำภูมิภาค<br />
                เลขที่ 888 ถนนรามอินทรา แขวงอนุสาวรีย์ เขตบางเขน กรุงเทพมหานคร 10220 | โทร: 02-999-8888
              </p>
            </div>
            <div className="text-right sm:text-right border-l-4 border-blue-600 pl-4 py-1">
              <h2 className="text-xl font-bold text-blue-900">
                ใบรวมส่งมอบสินค้าประจำสาขา
              </h2>
              <p className="text-xs font-mono font-bold text-slate-700 mt-1">
                เลขที่เอกสาร: {currentReq.docNo}
              </p>
              <p className="text-xs text-slate-600">
                วันที่ทำรายการ: {currentReq.date}
              </p>
            </div>
          </div>

          {/* Branch & Issuer Details */}
          <div className="grid grid-cols-2 gap-4 bg-slate-50 p-4 rounded-xl border border-slate-200 text-xs">
            <div>
              <span className="font-bold text-slate-500 uppercase block">สาขาที่เบิกสินค้า (Branch Destination):</span>
              <strong className="text-sm text-slate-900 block mt-0.5">{currentReq.branchName}</strong>
              <span className="text-slate-600 block">{branch?.address || 'ที่อยู่ตามทะเบียนสาขา'}</span>
              <span className="text-slate-600 block">เบอร์โทร: {branch?.phone || '-'}</span>
              <span className="text-slate-600 block">ผู้รับผิดชอบสาขา: {branch?.contactPerson || currentReq.requestedBy}</span>
            </div>
            <div>
              <span className="font-bold text-slate-500 uppercase block">รายละเอียดการเบิกส่งมอบ:</span>
              <span className="text-slate-700 block mt-0.5">ผู้อนุมัติ/ผู้จัดส่ง: <strong>{currentReq.approvedBy || 'เจ้าหน้าที่คลังกลาง'}</strong></span>
              <span className="text-slate-700 block">ผู้แจ้งเบิก: {currentReq.requestedBy}</span>
              <span className="text-slate-700 block">หมายเหตุ: {currentReq.note || 'เบิกสินค้ารอบปกติประจำวัน'}</span>
              <span className="inline-block mt-2 px-2.5 py-0.5 bg-emerald-100 text-emerald-800 rounded font-bold text-[10px]">
                สถานะ: ดำเนินการเบิกเรียบร้อย (Completed)
              </span>
            </div>
          </div>

          {/* Itemized Requisition Table */}
          <div>
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="bg-slate-900 text-white font-bold">
                  <th className="p-2.5 border border-slate-800 text-center w-12">ลำดับ</th>
                  <th className="p-2.5 border border-slate-800">รหัส SKU</th>
                  <th className="p-2.5 border border-slate-800">ชื่อรายการสินค้า</th>
                  <th className="p-2.5 border border-slate-800 text-center">จำนวนเบิก</th>
                  <th className="p-2.5 border border-slate-800 text-center">หน่วยนับ</th>
                  <th className="p-2.5 border border-slate-800 text-right">ราคา/หน่วย</th>
                  <th className="p-2.5 border border-slate-800 text-right">จำนวนเงิน (บาท)</th>
                </tr>
              </thead>
              <tbody>
                {currentReq.items.map((item, idx) => (
                  <tr key={idx} className="border-b border-slate-200 hover:bg-slate-50">
                    <td className="p-2.5 border border-slate-200 text-center font-mono">{idx + 1}</td>
                    <td className="p-2.5 border border-slate-200 font-mono font-bold text-blue-900">{item.productSku}</td>
                    <td className="p-2.5 border border-slate-200 font-medium text-slate-900">{item.productName}</td>
                    <td className="p-2.5 border border-slate-200 text-center font-mono font-bold">{item.quantity}</td>
                    <td className="p-2.5 border border-slate-200 text-center">{item.unit}</td>
                    <td className="p-2.5 border border-slate-200 text-right font-mono">฿{item.unitPrice.toLocaleString()}</td>
                    <td className="p-2.5 border border-slate-200 text-right font-mono font-bold">฿{(item.quantity * item.unitPrice).toLocaleString()}</td>
                  </tr>
                ))}
              </tbody>
              <tfoot>
                <tr className="bg-slate-100 font-bold border-t-2 border-slate-900">
                  <td colSpan={3} className="p-3 text-right">รวมรายการส่งมอบทั้งสิ้น:</td>
                  <td className="p-3 text-center font-mono text-sm text-blue-900">{currentReq.totalItems} ชิ้น</td>
                  <td colSpan={2} className="p-3 text-right">มูลค่ารวมสุทธิ:</td>
                  <td className="p-3 text-right font-mono text-base text-blue-900">฿{currentReq.totalAmount.toLocaleString()}</td>
                </tr>
              </tfoot>
            </table>
          </div>

          {/* Signature Blocks */}
          <div className="pt-8 grid grid-cols-3 gap-6 text-center text-xs">
            <div className="space-y-12">
              <div className="border-b border-dashed border-slate-400 pb-1"></div>
              <div>
                <p className="font-bold text-slate-800">( {currentReq.requestedBy} )</p>
                <p className="text-slate-500 text-[11px]">ผู้ขอเบิกสินค้าประจำสาขา</p>
                <p className="text-slate-400 text-[10px] mt-1">วันที่ ..... / ..... / ..........</p>
              </div>
            </div>

            <div className="space-y-12">
              <div className="border-b border-dashed border-slate-400 pb-1"></div>
              <div>
                <p className="font-bold text-slate-800">( {currentReq.approvedBy || 'เจ้าหน้าที่คลังกลาง'} )</p>
                <p className="text-slate-500 text-[11px]">ผู้จ่ายของ / เจ้าหน้าที่คลังสินค้า</p>
                <p className="text-slate-400 text-[10px] mt-1">วันที่ ..... / ..... / ..........</p>
              </div>
            </div>

            <div className="space-y-12">
              <div className="border-b border-dashed border-slate-400 pb-1"></div>
              <div>
                <p className="font-bold text-slate-800">( .................................................... )</p>
                <p className="text-slate-500 text-[11px]">ผู้รับของประจำสาขา</p>
                <p className="text-slate-400 text-[10px] mt-1">วันที่ ..... / ..... / ..........</p>
              </div>
            </div>
          </div>

          {/* Footnote */}
          <div className="text-[10px] text-slate-400 text-center pt-4 border-t border-slate-200">
            เอกสารฉบับนี้พิมพ์จากระบบ WebApp การจัดการสต๊อกสินค้า | ตรวจสอบข้อมูลถูกต้องก่อนการตรวจรับสินค้า
          </div>
        </div>
      )}
    </div>
  );
};
