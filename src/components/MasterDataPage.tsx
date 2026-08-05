import React, { useState } from 'react';
import { Database, Building2, Layers, Users, Plus, Edit3, Trash2 } from 'lucide-react';
import { Branch, Category, Supplier } from '../types';

interface MasterDataPageProps {
  branches: Branch[];
  categories: Category[];
  suppliers: Supplier[];
  onAddBranch: (b: Omit<Branch, 'id'>) => void;
  onUpdateBranch: (b: Branch) => void;
  onDeleteBranch: (id: string) => void;
  onAddCategory: (c: Omit<Category, 'id'>) => void;
  onUpdateCategory: (c: Category) => void;
  onDeleteCategory: (id: string) => void;
  onAddSupplier: (s: Omit<Supplier, 'id'>) => void;
  onUpdateSupplier: (s: Supplier) => void;
  onDeleteSupplier: (id: string) => void;
}

export const MasterDataPage: React.FC<MasterDataPageProps> = ({
  branches,
  categories,
  suppliers,
  onAddBranch,
  onUpdateBranch,
  onDeleteBranch,
  onAddCategory,
  onUpdateCategory,
  onDeleteCategory,
  onAddSupplier,
  onUpdateSupplier,
  onDeleteSupplier
}) => {
  const [activeSubTab, setActiveSubTab] = useState<'branches' | 'categories' | 'suppliers'>('branches');

  // Branch Form
  const [branchForm, setBranchForm] = useState({ name: '', code: '', address: '', phone: '', contactPerson: '' });
  const [editingBranch, setEditingBranch] = useState<Branch | null>(null);

  // Category Form
  const [catForm, setCatForm] = useState({ name: '', code: '', description: '' });
  const [editingCat, setEditingCat] = useState<Category | null>(null);

  // Supplier Form
  const [supForm, setSupForm] = useState({ name: '', contactPerson: '', phone: '', email: '', address: '' });
  const [editingSup, setEditingSup] = useState<Supplier | null>(null);

  const handleBranchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (editingBranch) {
      onUpdateBranch({ ...editingBranch, ...branchForm });
      setEditingBranch(null);
    } else {
      onAddBranch(branchForm);
    }
    setBranchForm({ name: '', code: '', address: '', phone: '', contactPerson: '' });
  };

  const handleCatSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (editingCat) {
      onUpdateCategory({ ...editingCat, ...catForm });
      setEditingCat(null);
    } else {
      onAddCategory(catForm);
    }
    setCatForm({ name: '', code: '', description: '' });
  };

  const handleSupSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (editingSup) {
      onUpdateSupplier({ ...editingSup, ...supForm });
      setEditingSup(null);
    } else {
      onAddSupplier(supForm);
    }
    setSupForm({ name: '', contactPerson: '', phone: '', email: '', address: '' });
  };

  return (
    <div className="space-y-6">
      {/* Top Banner */}
      <div className="bg-slate-900/60 p-4 rounded-2xl border border-slate-800">
        <h2 className="text-xl font-bold text-white flex items-center gap-2">
          <Database className="w-6 h-6 text-blue-400" />
          หน้าจัดการข้อมูลหลัก (Master Data Management)
        </h2>
        <p className="text-xs text-slate-400 mt-1">
          จัดการข้อมูลสาขาที่เบิกสินค้า หมวดหมู่สินค้า และรายชื่อผู้จัดจำหน่าย (Suppliers)
        </p>
      </div>

      {/* Sub Tabs */}
      <div className="flex space-x-2 border-b border-slate-800 pb-2">
        <button
          onClick={() => setActiveSubTab('branches')}
          className={`flex items-center space-x-2 px-4 py-2 rounded-xl text-sm font-medium transition-all ${
            activeSubTab === 'branches' ? 'bg-blue-600 text-white font-bold' : 'bg-slate-900 text-slate-400 hover:text-white'
          }`}
        >
          <Building2 className="w-4 h-4" />
          <span>ข้อมูลสาขา ({branches.length})</span>
        </button>

        <button
          onClick={() => setActiveSubTab('categories')}
          className={`flex items-center space-x-2 px-4 py-2 rounded-xl text-sm font-medium transition-all ${
            activeSubTab === 'categories' ? 'bg-blue-600 text-white font-bold' : 'bg-slate-900 text-slate-400 hover:text-white'
          }`}
        >
          <Layers className="w-4 h-4" />
          <span>หมวดหมู่สินค้า ({categories.length})</span>
        </button>

        <button
          onClick={() => setActiveSubTab('suppliers')}
          className={`flex items-center space-x-2 px-4 py-2 rounded-xl text-sm font-medium transition-all ${
            activeSubTab === 'suppliers' ? 'bg-blue-600 text-white font-bold' : 'bg-slate-900 text-slate-400 hover:text-white'
          }`}
        >
          <Users className="w-4 h-4" />
          <span>ผู้จัดจำหน่าย ({suppliers.length})</span>
        </button>
      </div>

      {/* BRANCHES SUBTAB */}
      {activeSubTab === 'branches' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-5 bg-slate-900 p-5 rounded-2xl border border-slate-800 shadow-xl space-y-4">
            <h3 className="text-base font-bold text-white border-b border-slate-800 pb-3">
              {editingBranch ? 'แก้ไขข้อมูลสาขา' : '+ เพิ่มสาขาใหม่'}
            </h3>
            <form onSubmit={handleBranchSubmit} className="space-y-3 text-xs">
              <div>
                <label className="block text-slate-400 mb-1">รหัสสาขา *</label>
                <input
                  type="text"
                  required
                  value={branchForm.code}
                  onChange={e => setBranchForm({ ...branchForm, code: e.target.value })}
                  placeholder="เช่น B006"
                  className="w-full bg-slate-800 border border-slate-700 text-white rounded-xl px-3 py-2 font-mono"
                />
              </div>
              <div>
                <label className="block text-slate-400 mb-1">ชื่อสาขา *</label>
                <input
                  type="text"
                  required
                  value={branchForm.name}
                  onChange={e => setBranchForm({ ...branchForm, name: e.target.value })}
                  placeholder="เช่น สาขา ทองหล่อ"
                  className="w-full bg-slate-800 border border-slate-700 text-white rounded-xl px-3 py-2"
                />
              </div>
              <div>
                <label className="block text-slate-400 mb-1">ที่อยู่สาขา</label>
                <textarea
                  value={branchForm.address}
                  onChange={e => setBranchForm({ ...branchForm, address: e.target.value })}
                  className="w-full bg-slate-800 border border-slate-700 text-white rounded-xl px-3 py-2 h-20"
                />
              </div>
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-slate-400 mb-1">เบอร์โทรศัพท์</label>
                  <input
                    type="text"
                    value={branchForm.phone}
                    onChange={e => setBranchForm({ ...branchForm, phone: e.target.value })}
                    className="w-full bg-slate-800 border border-slate-700 text-white rounded-xl px-3 py-2"
                  />
                </div>
                <div>
                  <label className="block text-slate-400 mb-1">ผู้จัดการ/ผู้ติดต่อ</label>
                  <input
                    type="text"
                    value={branchForm.contactPerson}
                    onChange={e => setBranchForm({ ...branchForm, contactPerson: e.target.value })}
                    className="w-full bg-slate-800 border border-slate-700 text-white rounded-xl px-3 py-2"
                  />
                </div>
              </div>
              <button
                type="submit"
                className="w-full bg-blue-600 hover:bg-blue-500 text-white font-bold py-2.5 rounded-xl text-xs"
              >
                {editingBranch ? 'บันทึกการแก้ไข' : 'บันทึกเพิ่มสาขา'}
              </button>
            </form>
          </div>

          <div className="lg:col-span-7 bg-slate-900 p-5 rounded-2xl border border-slate-800 shadow-xl space-y-3">
            <h3 className="text-base font-bold text-white border-b border-slate-800 pb-3">รายชื่อสาขาเบิกสินค้าในระบบ</h3>
            <div className="space-y-2 max-h-[500px] overflow-y-auto">
              {branches.map(b => (
                <div key={b.id} className="bg-slate-800/60 p-3.5 rounded-xl border border-slate-700 flex justify-between items-start text-xs">
                  <div>
                    <span className="font-mono text-blue-400 font-bold bg-blue-950 px-2 py-0.5 rounded border border-blue-800 mr-2">{b.code}</span>
                    <strong className="text-white text-sm">{b.name}</strong>
                    <p className="text-slate-400 mt-1">{b.address}</p>
                    <p className="text-slate-400 mt-0.5">โทร: {b.phone} | ผู้ติดต่อ: {b.contactPerson}</p>
                  </div>
                  <div className="flex space-x-1">
                    <button onClick={() => { setEditingBranch(b); setBranchForm(b); }} className="p-1.5 text-slate-400 hover:text-white">
                      <Edit3 className="w-4 h-4" />
                    </button>
                    <button onClick={() => onDeleteBranch(b.id)} className="p-1.5 text-slate-400 hover:text-rose-400">
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* CATEGORIES SUBTAB */}
      {activeSubTab === 'categories' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-5 bg-slate-900 p-5 rounded-2xl border border-slate-800 shadow-xl space-y-4">
            <h3 className="text-base font-bold text-white border-b border-slate-800 pb-3">
              {editingCat ? 'แก้ไขหมวดหมู่' : '+ เพิ่มหมวดหมู่ใหม่'}
            </h3>
            <form onSubmit={handleCatSubmit} className="space-y-3 text-xs">
              <div>
                <label className="block text-slate-400 mb-1">รหัสหมวดหมู่ *</label>
                <input
                  type="text"
                  required
                  value={catForm.code}
                  onChange={e => setCatForm({ ...catForm, code: e.target.value })}
                  placeholder="เช่น IT, OFF, BEV"
                  className="w-full bg-slate-800 border border-slate-700 text-white rounded-xl px-3 py-2 font-mono"
                />
              </div>
              <div>
                <label className="block text-slate-400 mb-1">ชื่อหมวดหมู่ *</label>
                <input
                  type="text"
                  required
                  value={catForm.name}
                  onChange={e => setCatForm({ ...catForm, name: e.target.value })}
                  className="w-full bg-slate-800 border border-slate-700 text-white rounded-xl px-3 py-2"
                />
              </div>
              <div>
                <label className="block text-slate-400 mb-1">รายละเอียดหมวดหมู่</label>
                <input
                  type="text"
                  value={catForm.description}
                  onChange={e => setCatForm({ ...catForm, description: e.target.value })}
                  className="w-full bg-slate-800 border border-slate-700 text-white rounded-xl px-3 py-2"
                />
              </div>
              <button
                type="submit"
                className="w-full bg-blue-600 hover:bg-blue-500 text-white font-bold py-2.5 rounded-xl text-xs"
              >
                {editingCat ? 'บันทึกการแก้ไข' : 'บันทึกหมวดหมู่'}
              </button>
            </form>
          </div>

          <div className="lg:col-span-7 bg-slate-900 p-5 rounded-2xl border border-slate-800 shadow-xl space-y-3">
            <h3 className="text-base font-bold text-white border-b border-slate-800 pb-3">หมวดหมู่สินค้าในระบบ</h3>
            <div className="space-y-2">
              {categories.map(c => (
                <div key={c.id} className="bg-slate-800/60 p-3.5 rounded-xl border border-slate-700 flex justify-between items-center text-xs">
                  <div>
                    <span className="font-mono text-emerald-400 font-bold bg-emerald-950 px-2 py-0.5 rounded border border-emerald-800 mr-2">{c.code}</span>
                    <strong className="text-white text-sm">{c.name}</strong>
                    <p className="text-slate-400 mt-1">{c.description}</p>
                  </div>
                  <div className="flex space-x-1">
                    <button onClick={() => { setEditingCat(c); setCatForm(c); }} className="p-1.5 text-slate-400 hover:text-white">
                      <Edit3 className="w-4 h-4" />
                    </button>
                    <button onClick={() => onDeleteCategory(c.id)} className="p-1.5 text-slate-400 hover:text-rose-400">
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* SUPPLIERS SUBTAB */}
      {activeSubTab === 'suppliers' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-5 bg-slate-900 p-5 rounded-2xl border border-slate-800 shadow-xl space-y-4">
            <h3 className="text-base font-bold text-white border-b border-slate-800 pb-3">
              {editingSup ? 'แก้ไขซัพพลายเออร์' : '+ เพิ่มผู้จัดจำหน่ายใหม่'}
            </h3>
            <form onSubmit={handleSupSubmit} className="space-y-3 text-xs">
              <div>
                <label className="block text-slate-400 mb-1">ชื่อผู้จัดจำหน่าย/บริษัท *</label>
                <input
                  type="text"
                  required
                  value={supForm.name}
                  onChange={e => setSupForm({ ...supForm, name: e.target.value })}
                  className="w-full bg-slate-800 border border-slate-700 text-white rounded-xl px-3 py-2"
                />
              </div>
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-slate-400 mb-1">ผู้ติดต่อ</label>
                  <input
                    type="text"
                    value={supForm.contactPerson}
                    onChange={e => setSupForm({ ...supForm, contactPerson: e.target.value })}
                    className="w-full bg-slate-800 border border-slate-700 text-white rounded-xl px-3 py-2"
                  />
                </div>
                <div>
                  <label className="block text-slate-400 mb-1">เบอร์โทรศัพท์</label>
                  <input
                    type="text"
                    value={supForm.phone}
                    onChange={e => setSupForm({ ...supForm, phone: e.target.value })}
                    className="w-full bg-slate-800 border border-slate-700 text-white rounded-xl px-3 py-2"
                  />
                </div>
              </div>
              <div>
                <label className="block text-slate-400 mb-1">อีเมล</label>
                <input
                  type="email"
                  value={supForm.email}
                  onChange={e => setSupForm({ ...supForm, email: e.target.value })}
                  className="w-full bg-slate-800 border border-slate-700 text-white rounded-xl px-3 py-2"
                />
              </div>
              <div>
                <label className="block text-slate-400 mb-1">ที่อยู่ผู้จัดจำหน่าย</label>
                <textarea
                  value={supForm.address}
                  onChange={e => setSupForm({ ...supForm, address: e.target.value })}
                  className="w-full bg-slate-800 border border-slate-700 text-white rounded-xl px-3 py-2 h-16"
                />
              </div>
              <button
                type="submit"
                className="w-full bg-blue-600 hover:bg-blue-500 text-white font-bold py-2.5 rounded-xl text-xs"
              >
                {editingSup ? 'บันทึกการแก้ไข' : 'บันทึกผู้จัดจำหน่าย'}
              </button>
            </form>
          </div>

          <div className="lg:col-span-7 bg-slate-900 p-5 rounded-2xl border border-slate-800 shadow-xl space-y-3">
            <h3 className="text-base font-bold text-white border-b border-slate-800 pb-3">รายชื่อผู้จัดจำหน่ายในระบบ</h3>
            <div className="space-y-2 max-h-[500px] overflow-y-auto">
              {suppliers.map(s => (
                <div key={s.id} className="bg-slate-800/60 p-3.5 rounded-xl border border-slate-700 flex justify-between items-start text-xs">
                  <div>
                    <strong className="text-white text-sm block">{s.name}</strong>
                    <p className="text-slate-400 mt-1">ผู้ติดต่อ: {s.contactPerson} | โทร: {s.phone}</p>
                    <p className="text-slate-400 mt-0.5">อีเมล: {s.email} | ที่อยู่: {s.address}</p>
                  </div>
                  <div className="flex space-x-1">
                    <button onClick={() => { setEditingSup(s); setSupForm(s); }} className="p-1.5 text-slate-400 hover:text-white">
                      <Edit3 className="w-4 h-4" />
                    </button>
                    <button onClick={() => onDeleteSupplier(s.id)} className="p-1.5 text-slate-400 hover:text-rose-400">
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
