import React, { useState } from 'react';
import { Mail, Send, X, CheckCircle2, AlertCircle, RefreshCw, UserCheck } from 'lucide-react';
import { sendGmailMessage } from '../lib/gmailService';
import { googleSignIn, getAccessToken } from '../lib/firebaseAuth';

interface GmailSendModalProps {
  isOpen: boolean;
  onClose: () => void;
  defaultTo?: string;
  defaultSubject?: string;
  defaultBodyHtml?: string;
  onSuccess?: () => void;
}

export const GmailSendModal: React.FC<GmailSendModalProps> = ({
  isOpen,
  onClose,
  defaultTo = '',
  defaultSubject = '',
  defaultBodyHtml = '',
  onSuccess
}) => {
  const [to, setTo] = useState(defaultTo);
  const [subject, setSubject] = useState(defaultSubject);
  const [bodyHtml, setBodyHtml] = useState(defaultBodyHtml);
  const [isSending, setIsSending] = useState(false);
  const [statusMessage, setStatusMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);
  const [isConfirming, setIsConfirming] = useState(false);

  if (!isOpen) return null;

  const handleSendEmail = async () => {
    if (!to.trim()) {
      setStatusMessage({ type: 'error', text: 'กรุณาระบุอีเมลผู้รับ' });
      return;
    }

    setIsSending(true);
    setStatusMessage(null);

    try {
      let token = getAccessToken();
      if (!token) {
        // Trigger Google Sign-In if token not cached
        const res = await googleSignIn();
        if (res) {
          token = res.accessToken;
        }
      }

      if (!token) {
        throw new Error('ไม่พบ Google Access Token กรุณาล็อกอินด้วย Google Account');
      }

      await sendGmailMessage(token, {
        to: to.trim(),
        subject: subject.trim(),
        bodyHtml
      });

      setStatusMessage({ type: 'success', text: `ส่งอีเมลสำเร็จแล้วไปยัง ${to}` });
      setIsConfirming(false);
      if (onSuccess) onSuccess();
      setTimeout(() => {
        onClose();
        setStatusMessage(null);
      }, 1800);
    } catch (err: any) {
      console.error('Gmail send error:', err);
      setStatusMessage({ type: 'error', text: err.message || 'ส่งอีเมลไม่สำเร็จ' });
    } finally {
      setIsSending(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm animate-fadeIn">
      <div className="bg-slate-900 border border-slate-800 rounded-2xl w-full max-w-2xl overflow-hidden shadow-2xl flex flex-col max-h-[90vh]">
        {/* Header */}
        <div className="bg-slate-950 p-4 border-b border-slate-800 flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <div className="p-2 bg-rose-500/20 text-rose-400 rounded-xl">
              <Mail className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-white">ส่งอีเมลผ่าน Gmail API</h3>
              <p className="text-[11px] text-slate-400">ส่งข้อความตรงจากบัญชี Google ของคุณไปยังผู้รับ</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 text-slate-400 hover:text-white rounded-lg bg-slate-800 hover:bg-slate-700"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Content */}
        <div className="p-5 space-y-4 overflow-y-auto flex-1 text-xs">
          {statusMessage && (
            <div className={`p-3 rounded-xl border flex items-center space-x-2 ${
              statusMessage.type === 'success'
                ? 'bg-emerald-950/80 border-emerald-500/50 text-emerald-300'
                : 'bg-rose-950/80 border-rose-500/50 text-rose-300'
            }`}>
              {statusMessage.type === 'success' ? (
                <CheckCircle2 className="w-4 h-4 text-emerald-400 flex-shrink-0" />
              ) : (
                <AlertCircle className="w-4 h-4 text-rose-400 flex-shrink-0" />
              )}
              <span>{statusMessage.text}</span>
            </div>
          )}

          <div>
            <label className="block text-slate-300 font-semibold mb-1">ถึง (To Email) *</label>
            <input
              type="email"
              value={to}
              onChange={e => setTo(e.target.value)}
              placeholder="supplier@example.com"
              className="w-full bg-slate-800 border border-slate-700 text-white rounded-xl px-3 py-2"
            />
          </div>

          <div>
            <label className="block text-slate-300 font-semibold mb-1">หัวข้อเรื่อง (Subject) *</label>
            <input
              type="text"
              value={subject}
              onChange={e => setSubject(e.target.value)}
              placeholder="ใบสั่งซื้อ PO เลขที่..."
              className="w-full bg-slate-800 border border-slate-700 text-white rounded-xl px-3 py-2"
            />
          </div>

          <div>
            <label className="block text-slate-300 font-semibold mb-1">เนื้อหาอีเมล (HTML Preview)</label>
            <div className="bg-slate-950 p-3 rounded-xl border border-slate-800 max-h-48 overflow-y-auto text-slate-200">
              <div dangerouslySetInnerHTML={{ __html: bodyHtml }} />
            </div>
          </div>

          {/* Mandatory Confirmation Box before action */}
          {isConfirming ? (
            <div className="bg-amber-950/60 p-4 rounded-xl border border-amber-500/40 space-y-2 text-amber-200">
              <div className="flex items-center gap-2 font-bold text-sm text-amber-300">
                <AlertCircle className="w-5 h-5 text-amber-400" />
                <span>ยืนยันการส่งอีเมลผ่าน Gmail Account?</span>
              </div>
              <p className="text-xs">
                การดำเนินการนี้จะส่งอีเมลจาก Gmail ของคุณไปยัง <strong>{to}</strong> ทันที
              </p>
              <div className="flex gap-2 pt-1">
                <button
                  onClick={handleSendEmail}
                  disabled={isSending}
                  className="bg-emerald-600 hover:bg-emerald-500 text-white font-bold px-4 py-2 rounded-xl flex items-center gap-1.5"
                >
                  {isSending ? <RefreshCw className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
                  <span>ยืนยันส่งอีเมลเดี๋ยวนี้</span>
                </button>
                <button
                  onClick={() => setIsConfirming(false)}
                  className="bg-slate-800 hover:bg-slate-700 text-slate-300 font-semibold px-3 py-2 rounded-xl"
                >
                  ยกเลิก
                </button>
              </div>
            </div>
          ) : (
            <button
              onClick={() => setIsConfirming(true)}
              className="w-full bg-rose-600 hover:bg-rose-500 text-white font-bold py-2.5 rounded-xl shadow-lg flex items-center justify-center space-x-2 text-sm transition-all"
            >
              <Send className="w-4 h-4" />
              <span>เตรียมส่งอีเมลฉบับนี้ด้วย Gmail</span>
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
