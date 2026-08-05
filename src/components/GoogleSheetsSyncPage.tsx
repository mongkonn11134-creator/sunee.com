import React, { useState } from 'react';
import { 
  FileSpreadsheet, 
  RefreshCw, 
  CheckCircle2, 
  ExternalLink, 
  PlusCircle, 
  FolderOpen,
  Database,
  ShieldCheck
} from 'lucide-react';
import { GoogleSheetsConfig, Product, BranchRequisition, StockInbound, PurchaseOrder } from '../types';
import { openGooglePicker } from '../lib/pickerService';
import { getAccessToken, googleSignIn } from '../lib/firebaseAuth';

interface GoogleSheetsSyncPageProps {
  sheetsConfig: GoogleSheetsConfig;
  onUpdateConfig: (cfg: Partial<GoogleSheetsConfig>) => void;
  products: Product[];
  requisitions: BranchRequisition[];
  inbounds: StockInbound[];
  pos: PurchaseOrder[];
  onTriggerSync: () => Promise<void>;
  isSyncing: boolean;
}

export const GoogleSheetsSyncPage: React.FC<GoogleSheetsSyncPageProps> = ({
  sheetsConfig,
  onUpdateConfig,
  products,
  requisitions,
  inbounds,
  pos,
  onTriggerSync,
  isSyncing
}) => {
  const [spreadsheetInput, setSpreadsheetInput] = useState(sheetsConfig.spreadsheetId || '');
  const [isCreatingSheet, setIsCreatingSheet] = useState(false);
  const [isOpeningPicker, setIsOpeningPicker] = useState(false);
  const [syncMessage, setSyncMessage] = useState<string | null>(null);

  const handleOpenPicker = async () => {
    setIsOpeningPicker(true);
    setSyncMessage(null);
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
        viewType: 'spreadsheets',
        onFilePicked: (file) => {
          onUpdateConfig({
            spreadsheetId: file.id,
            spreadsheetUrl: file.url,
            sheetTitle: file.name,
            isConnected: true
          });
          setSpreadsheetInput(file.id);
          setSyncMessage(`เลือกสเปรดชีตจาก Google Drive สำเร็จ: ${file.name}`);
        }
      });
    } catch (err: any) {
      console.error('Picker error:', err);
      setSyncMessage(`เกิดข้อผิดพลาดในการเปิด Google Picker: ${err.message}`);
    } finally {
      setIsOpeningPicker(false);
    }
  };

  const handleCreateNewSheet = async () => {
    setIsCreatingSheet(true);
    setSyncMessage('กำลังติดต่อ Google Sheets API เพื่อสร้างสเปรดชีตใน Google Account ของคุณ...');

    try {
      const res = await fetch('/api/sheets/create', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title: `ระบบจัดการสต๊อกสินค้า - สต๊อกกลาง (${new Date().toLocaleDateString('th-TH')})`
        })
      });

      const data = await res.json();
      if (data.success) {
        onUpdateConfig({
          spreadsheetId: data.spreadsheetId,
          spreadsheetUrl: data.spreadsheetUrl,
          sheetTitle: data.sheetTitle,
          isConnected: true
        });
        setSpreadsheetInput(data.spreadsheetId);
        setSyncMessage(`สร้างสเปรดชีตเรียบร้อยแล้ว: ${data.sheetTitle}`);
      } else {
        setSyncMessage(`ข้อผิดพลาด: ${data.error}`);
      }
    } catch (err: any) {
      setSyncMessage(`เกิดข้อผิดพลาดในการเชื่อมต่อ: ${err.message}`);
    } finally {
      setIsCreatingSheet(false);
    }
  };

  const handleSaveSpreadsheetId = () => {
    if (!spreadsheetInput.trim()) return;
    const cleanId = spreadsheetInput.trim().replace(/^.*\/d\//, '').replace(/\/.*$/, '');
    onUpdateConfig({
      spreadsheetId: cleanId,
      spreadsheetUrl: `https://docs.google.com/spreadsheets/d/${cleanId}/edit`,
      isConnected: true
    });
    setSyncMessage('บันทึกรหัส Google Sheet เรียบร้อยแล้ว');
  };

  const handleSyncNow = async () => {
    setSyncMessage('กำลังส่งออกข้อมูลสต๊อกสินค้าและใบเบิกไปยัง Google Sheets...');
    await onTriggerSync();
    setSyncMessage('ซิงค์ข้อมูลกับ Google Sheets สำเร็จเรียบร้อย');
  };

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="bg-slate-900/60 p-4 rounded-2xl border border-slate-800 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-white flex items-center gap-2">
            <FileSpreadsheet className="w-6 h-6 text-emerald-400" />
            การเชื่อมต่อและซิงค์ข้อมูล Google Sheets
          </h2>
          <p className="text-xs text-slate-400 mt-1">
            บันทึกและซิงค์ข้อมูลสต๊อกสินค้า, รายการเบิกสินค้าประจำสาขา และใบสั่งซื้อ PO ลงสเปรดชีตใน Google Drive
          </p>
        </div>
        <div className="flex items-center space-x-2">
          <span className={`px-3 py-1 rounded-full text-xs font-bold flex items-center gap-1.5 border ${
            sheetsConfig.isConnected
              ? 'bg-emerald-500/20 text-emerald-300 border-emerald-500/30'
              : 'bg-slate-800 text-slate-400 border-slate-700'
          }`}>
            <ShieldCheck className="w-4 h-4 text-emerald-400" />
            <span>{sheetsConfig.isConnected ? 'เชื่อมต่อ Google OAuth แล้ว' : 'พร้อมเชื่อมต่อ'}</span>
          </span>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Connection Setup Box */}
        <div className="lg:col-span-7 bg-slate-900 p-6 rounded-2xl border border-slate-800 shadow-xl space-y-5">
          <h3 className="text-base font-bold text-white flex items-center justify-between border-b border-slate-800 pb-3">
            <span className="flex items-center gap-2">
              <Database className="w-5 h-5 text-blue-400" />
              การตั้งค่า Google Sheets
            </span>
            {sheetsConfig.spreadsheetUrl && (
              <a
                href={sheetsConfig.spreadsheetUrl}
                target="_blank"
                rel="noreferrer"
                className="text-xs text-emerald-400 hover:underline flex items-center gap-1 font-semibold"
              >
                <span>เปิดใน Google Sheets</span>
                <ExternalLink className="w-3.5 h-3.5" />
              </a>
            )}
          </h3>

          {/* Quick Create & Picker Buttons */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="bg-gradient-to-r from-emerald-950/60 to-slate-900 p-4 rounded-xl border border-emerald-800/60 space-y-3 flex flex-col justify-between">
              <div className="flex items-start gap-3">
                <div className="p-2.5 rounded-xl bg-emerald-500/20 text-emerald-400 flex-shrink-0">
                  <PlusCircle className="w-5 h-5" />
                </div>
                <div>
                  <h4 className="font-bold text-white text-xs">สร้าง Google Sheet ใหม่</h4>
                  <p className="text-[11px] text-slate-300 mt-0.5">
                    สร้างสเปรดชีตใหม่พร้อม 4 แท็บมาตรฐานลง Drive ของคุณ
                  </p>
                </div>
              </div>

              <button
                onClick={handleCreateNewSheet}
                disabled={isCreatingSheet}
                className="w-full bg-emerald-600 hover:bg-emerald-500 disabled:opacity-50 text-white font-bold py-2 rounded-xl text-xs flex items-center justify-center space-x-2 shadow-md transition-all"
              >
                <RefreshCw className={`w-3.5 h-3.5 ${isCreatingSheet ? 'animate-spin' : ''}`} />
                <span>{isCreatingSheet ? 'กำลังสร้าง...' : 'สร้าง Sheet ใหม่ทันที'}</span>
              </button>
            </div>

            <div className="bg-gradient-to-r from-blue-950/60 to-slate-900 p-4 rounded-xl border border-blue-800/60 space-y-3 flex flex-col justify-between">
              <div className="flex items-start gap-3">
                <div className="p-2.5 rounded-xl bg-blue-500/20 text-blue-400 flex-shrink-0">
                  <FolderOpen className="w-5 h-5" />
                </div>
                <div>
                  <h4 className="font-bold text-white text-xs">เลือกไฟล์ด้วย Google Picker</h4>
                  <p className="text-[11px] text-slate-300 mt-0.5">
                    เปิดหน้าต่าง Google Picker เพื่อเลือก Google Sheet จาก Drive
                  </p>
                </div>
              </div>

              <button
                onClick={handleOpenPicker}
                disabled={isOpeningPicker}
                className="w-full bg-blue-600 hover:bg-blue-500 disabled:opacity-50 text-white font-bold py-2 rounded-xl text-xs flex items-center justify-center space-x-2 shadow-md transition-all"
              >
                <FolderOpen className="w-3.5 h-3.5" />
                <span>{isOpeningPicker ? 'กำลังเปิด Picker...' : 'เลือกด้วย Google Picker'}</span>
              </button>
            </div>
          </div>

          {/* Manual Spreadsheet ID Input */}
          <div className="space-y-2 pt-2 border-t border-slate-800">
            <label className="block text-slate-300 text-xs font-semibold">
              หรือระบุ Google Spreadsheet ID / URL ที่มีอยู่แล้ว:
            </label>
            <div className="flex space-x-2">
              <input
                type="text"
                value={spreadsheetInput}
                onChange={e => setSpreadsheetInput(e.target.value)}
                placeholder="เช่น 1BxiMVs0XRA5nFMdKvBdBZjgmUUqptlbs74OgvE2upms"
                className="flex-1 bg-slate-800 border border-slate-700 text-white text-xs font-mono rounded-xl px-3 py-2.5"
              />
              <button
                onClick={handleSaveSpreadsheetId}
                className="bg-blue-600 hover:bg-blue-500 text-white font-bold px-4 py-2.5 rounded-xl text-xs shadow-md"
              >
                บันทึก
              </button>
            </div>
          </div>

          {/* Sync Trigger Card */}
          <div className="pt-3 border-t border-slate-800 space-y-3">
            <div className="flex justify-between items-center text-xs">
              <span className="text-slate-400">เวลาที่ซิงค์ล่าสุด:</span>
              <span className="font-mono text-emerald-400 font-bold">
                {sheetsConfig.lastSyncedAt
                  ? new Date(sheetsConfig.lastSyncedAt).toLocaleString('th-TH')
                  : 'ยังไม่ได้ซิงค์'}
              </span>
            </div>

            <button
              onClick={handleSyncNow}
              disabled={isSyncing || !sheetsConfig.spreadsheetId}
              className="w-full bg-blue-600 hover:bg-blue-500 disabled:opacity-50 text-white font-bold py-3 rounded-xl text-sm flex items-center justify-center space-x-2 shadow-lg shadow-blue-600/30 transition-all"
            >
              <RefreshCw className={`w-5 h-5 ${isSyncing ? 'animate-spin' : ''}`} />
              <span>{isSyncing ? 'กำลังซิงค์ข้อมูลกับ Google Sheets...' : 'ส่งออกข้อมูลทั้งหมดไปยัง Google Sheets เดี๋ยวนี้'}</span>
            </button>

            {syncMessage && (
              <div className="p-3 bg-slate-800 rounded-xl border border-blue-500/30 text-xs text-blue-300 flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-400 flex-shrink-0" />
                <span>{syncMessage}</span>
              </div>
            )}
          </div>
        </div>

        {/* Sync Summary & Structure Info */}
        <div className="lg:col-span-5 bg-slate-900 p-6 rounded-2xl border border-slate-800 shadow-xl space-y-4">
          <h3 className="text-base font-bold text-white border-b border-slate-800 pb-3">
            สรุปโครงสร้างข้อมูลที่จะซิงค์
          </h3>

          <div className="space-y-3 text-xs">
            <div className="bg-slate-800/60 p-3 rounded-xl border border-slate-700/80 flex items-center justify-between">
              <div>
                <strong className="text-white block text-sm">1. แท็บ: ภาพรวมสต๊อกสินค้า</strong>
                <span className="text-slate-400">ข้อมูลรหัส SKU, ราคาขาย, ต้นทุน, สต๊อกคงเหลือ</span>
              </div>
              <span className="font-mono text-blue-400 font-bold bg-blue-950 px-2 py-1 rounded">
                {products.length} รายการ
              </span>
            </div>

            <div className="bg-slate-800/60 p-3 rounded-xl border border-slate-700/80 flex items-center justify-between">
              <div>
                <strong className="text-white block text-sm">2. แท็บ: รายการเบิกสินค้าประจำสาขา</strong>
                <span className="text-slate-400">ประวัติเอกสารเบิกสินค้าแยกตามสาขาและวันที่</span>
              </div>
              <span className="font-mono text-emerald-400 font-bold bg-emerald-950 px-2 py-1 rounded">
                {requisitions.length} ใบเบิก
              </span>
            </div>

            <div className="bg-slate-800/60 p-3 rounded-xl border border-slate-700/80 flex items-center justify-between">
              <div>
                <strong className="text-white block text-sm">3. แท็บ: รายการรับเข้าสินค้า</strong>
                <span className="text-slate-400">รายการสินค้าที่รับเข้าคลังกลางจาก Suppliers</span>
              </div>
              <span className="font-mono text-indigo-400 font-bold bg-indigo-950 px-2 py-1 rounded">
                {inbounds.length} ใบรับ
              </span>
            </div>

            <div className="bg-slate-800/60 p-3 rounded-xl border border-slate-700/80 flex items-center justify-between">
              <div>
                <strong className="text-white block text-sm">4. แท็บ: ใบสั่งซื้อ PO</strong>
                <span className="text-slate-400">ใบสั่งซื้อ PO สินค้าใกล้หมดสต็อก</span>
              </div>
              <span className="font-mono text-amber-400 font-bold bg-amber-950 px-2 py-1 rounded">
                {pos.length} ใบ PO
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
