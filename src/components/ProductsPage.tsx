import React, { useState } from 'react';
import { 
  Package, 
  Search, 
  Plus, 
  Edit3, 
  Trash2, 
  AlertTriangle, 
  CheckCircle2, 
  XCircle, 
  ArrowUpRight,
  Filter,
  DollarSign,
  Tag,
  Building
} from 'lucide-react';
import { Product, Category, Supplier, ActiveTab } from '../types';

interface ProductsPageProps {
  products: Product[];
  categories: Category[];
  suppliers: Supplier[];
  onAddProduct: (product: Omit<Product, 'id' | 'updatedAt'>) => void;
  onUpdateProduct: (product: Product) => void;
  onDeleteProduct: (id: string) => void;
  setActiveTab: (tab: ActiveTab) => void;
  onSelectProductForRequisition?: (product: Product) => void;
}

export const ProductsPage: React.FC<ProductsPageProps> = ({
  products,
  categories,
  suppliers,
  onAddProduct,
  onUpdateProduct,
  onDeleteProduct,
  setActiveTab,
  onSelectProductForRequisition
}) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [stockFilter, setStockFilter] = useState<'all' | 'low' | 'out' | 'normal'>('all');
  
  // Modal states
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);

  // Form State
  const [formData, setFormData] = useState({
    sku: '',
    name: '',
    categoryId: '',
    unit: 'ชิ้น',
    costPrice: 0,
    sellingPrice: 0,
    currentStock: 0,
    minStock: 10,
    maxStock: 100,
    supplierId: '',
    location: ''
  });

  const openAddModal = () => {
    setEditingProduct(null);
    setFormData({
      sku: `SKU-${Date.now().toString().slice(-4)}`,
      name: '',
      categoryId: categories[0]?.id || '',
      unit: 'ชิ้น',
      costPrice: 0,
      sellingPrice: 0,
      currentStock: 0,
      minStock: 10,
      maxStock: 100,
      supplierId: suppliers[0]?.id || '',
      location: 'A-01-01'
    });
    setIsModalOpen(true);
  };

  const openEditModal = (product: Product) => {
    setEditingProduct(product);
    setFormData({
      sku: product.sku,
      name: product.name,
      categoryId: product.categoryId,
      unit: product.unit,
      costPrice: product.costPrice,
      sellingPrice: product.sellingPrice,
      currentStock: product.currentStock,
      minStock: product.minStock,
      maxStock: product.maxStock,
      supplierId: product.supplierId,
      location: product.location || ''
    });
    setIsModalOpen(true);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const cat = categories.find(c => c.id === formData.categoryId);
    const sup = suppliers.find(s => s.id === formData.supplierId);

    if (editingProduct) {
      onUpdateProduct({
        ...editingProduct,
        ...formData,
        categoryName: cat?.name || '',
        supplierName: sup?.name || '',
        updatedAt: new Date().toISOString().split('T')[0]
      });
    } else {
      onAddProduct({
        ...formData,
        categoryName: cat?.name || '',
        supplierName: sup?.name || ''
      });
    }
    setIsModalOpen(false);
  };

  // Filter products
  const filteredProducts = products.filter(p => {
    const matchesSearch = 
      p.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      p.sku.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (p.categoryName && p.categoryName.toLowerCase().includes(searchTerm.toLowerCase()));
    
    const matchesCat = selectedCategory === 'all' || p.categoryId === selectedCategory;

    let matchesStock = true;
    if (stockFilter === 'out') matchesStock = p.currentStock <= 0;
    else if (stockFilter === 'low') matchesStock = p.currentStock > 0 && p.currentStock <= p.minStock;
    else if (stockFilter === 'normal') matchesStock = p.currentStock > p.minStock;

    return matchesSearch && matchesCat && matchesStock;
  });

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-slate-900/60 p-4 rounded-2xl border border-slate-800">
        <div>
          <h2 className="text-xl font-bold text-white flex items-center gap-2">
            <Package className="w-6 h-6 text-blue-400" />
            รายการสินค้าทั้งหมด ({products.length} รายการ)
          </h2>
          <p className="text-xs text-slate-400 mt-1">
            จัดการข้อมูลสินค้า ราคาขาย ต้นทุน สต๊อกคงเหลือ และกำหนดจุดสั่งซื้อขั้นต่ำ (Min Stock)
          </p>
        </div>
        <button
          onClick={openAddModal}
          className="flex items-center justify-center space-x-2 bg-blue-600 hover:bg-blue-500 text-white font-medium px-4 py-2.5 rounded-xl shadow-lg shadow-blue-600/30 transition-all text-sm"
        >
          <Plus className="w-4 h-4" />
          <span>เพิ่มสินค้าใหม่</span>
        </button>
      </div>

      {/* Filter and Search Bar */}
      <div className="grid grid-cols-1 md:grid-cols-12 gap-3 bg-slate-900/80 p-4 rounded-2xl border border-slate-800">
        {/* Search Input */}
        <div className="md:col-span-5 relative">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="ค้นหาตามชื่อสินค้า, รหัส SKU..."
            className="w-full bg-slate-800 border border-slate-700 text-white text-sm rounded-xl pl-10 pr-4 py-2 focus:ring-2 focus:ring-blue-500 focus:outline-none"
          />
        </div>

        {/* Category Filter */}
        <div className="md:col-span-3">
          <select
            value={selectedCategory}
            onChange={(e) => setSelectedCategory(e.target.value)}
            className="w-full bg-slate-800 border border-slate-700 text-white text-sm rounded-xl px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:outline-none"
          >
            <option value="all">ทุกหมวดหมู่สินค้า</option>
            {categories.map(c => (
              <option key={c.id} value={c.id}>{c.name}</option>
            ))}
          </select>
        </div>

        {/* Stock Filter */}
        <div className="md:col-span-4 flex space-x-1 bg-slate-800 p-1 rounded-xl border border-slate-700 text-xs font-medium">
          <button
            onClick={() => setStockFilter('all')}
            className={`flex-1 py-1.5 rounded-lg text-center transition-all ${
              stockFilter === 'all' ? 'bg-blue-600 text-white font-bold' : 'text-slate-400 hover:text-white'
            }`}
          >
            ทั้งหมด
          </button>
          <button
            onClick={() => setStockFilter('normal')}
            className={`flex-1 py-1.5 rounded-lg text-center transition-all ${
              stockFilter === 'normal' ? 'bg-emerald-600 text-white font-bold' : 'text-slate-400 hover:text-white'
            }`}
          >
            ปกติ
          </button>
          <button
            onClick={() => setStockFilter('low')}
            className={`flex-1 py-1.5 rounded-lg text-center transition-all ${
              stockFilter === 'low' ? 'bg-amber-600 text-white font-bold' : 'text-slate-400 hover:text-white'
            }`}
          >
            ใกล้หมด
          </button>
          <button
            onClick={() => setStockFilter('out')}
            className={`flex-1 py-1.5 rounded-lg text-center transition-all ${
              stockFilter === 'out' ? 'bg-rose-600 text-white font-bold' : 'text-slate-400 hover:text-white'
            }`}
          >
            สินค้าหมด
          </button>
        </div>
      </div>

      {/* Desktop Products Table */}
      <div className="hidden lg:block bg-slate-900 rounded-2xl border border-slate-800 overflow-hidden shadow-xl">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-slate-300 text-sm">
            <thead className="bg-slate-800/80 text-slate-400 text-xs uppercase font-semibold border-b border-slate-800">
              <tr>
                <th className="px-4 py-3.5">รหัส SKU / สินค้า</th>
                <th className="px-4 py-3.5">หมวดหมู่</th>
                <th className="px-4 py-3.5 text-right">ต้นทุน</th>
                <th className="px-4 py-3.5 text-right">ราคาขาย</th>
                <th className="px-4 py-3.5 text-center">สต๊อก / จุด Min</th>
                <th className="px-4 py-3.5 text-center">สถานะ</th>
                <th className="px-4 py-3.5 text-center">ตำแหน่ง</th>
                <th className="px-4 py-3.5 text-center">จัดการ</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800">
              {filteredProducts.length === 0 ? (
                <tr>
                  <td colSpan={8} className="text-center py-12 text-slate-500">
                    ไม่พบข้อมูลสินค้าตรงตามเงื่อนไข
                  </td>
                </tr>
              ) : (
                filteredProducts.map((p) => {
                  const isOut = p.currentStock <= 0;
                  const isLow = p.currentStock > 0 && p.currentStock <= p.minStock;

                  return (
                    <tr key={p.id} className="hover:bg-slate-800/50 transition-colors">
                      <td className="px-4 py-3.5">
                        <div className="font-semibold text-white">{p.name}</div>
                        <div className="text-xs text-blue-400 font-mono mt-0.5">{p.sku}</div>
                      </td>
                      <td className="px-4 py-3.5 text-xs text-slate-400">
                        {p.categoryName || 'ทั่วไป'}
                      </td>
                      <td className="px-4 py-3.5 text-right font-mono text-slate-300">
                        ฿{p.costPrice.toLocaleString()}
                      </td>
                      <td className="px-4 py-3.5 text-right font-mono text-emerald-400 font-medium">
                        ฿{p.sellingPrice.toLocaleString()}
                      </td>
                      <td className="px-4 py-3.5 text-center">
                        <span className={`font-bold font-mono text-base ${isOut ? 'text-rose-400' : isLow ? 'text-amber-400' : 'text-white'}`}>
                          {p.currentStock}
                        </span>
                        <span className="text-xs text-slate-500 ml-1">/ {p.minStock} {p.unit}</span>
                      </td>
                      <td className="px-4 py-3.5 text-center">
                        {isOut ? (
                          <span className="inline-flex items-center px-2.5 py-1 rounded-full text-xs font-semibold bg-rose-500/20 text-rose-300 border border-rose-500/30">
                            <XCircle className="w-3.5 h-3.5 mr-1" /> หมดสต็อก
                          </span>
                        ) : isLow ? (
                          <span className="inline-flex items-center px-2.5 py-1 rounded-full text-xs font-semibold bg-amber-500/20 text-amber-300 border border-amber-500/30">
                            <AlertTriangle className="w-3.5 h-3.5 mr-1" /> เตือน Min Stock
                          </span>
                        ) : (
                          <span className="inline-flex items-center px-2.5 py-1 rounded-full text-xs font-semibold bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
                            <CheckCircle2 className="w-3.5 h-3.5 mr-1" /> ปกติ
                          </span>
                        )}
                      </td>
                      <td className="px-4 py-3.5 text-center text-xs font-mono text-slate-400">
                        {p.location || '-'}
                      </td>
                      <td className="px-4 py-3.5 text-center">
                        <div className="flex items-center justify-center space-x-2">
                          {/* Quick Requisition */}
                          <button
                            onClick={() => {
                              if (onSelectProductForRequisition) onSelectProductForRequisition(p);
                              setActiveTab('requisition');
                            }}
                            className="p-1.5 bg-blue-500/20 hover:bg-blue-500/30 text-blue-300 rounded-lg border border-blue-500/30 text-xs font-medium transition-colors"
                            title="เบิกสินค้าให้สาขา"
                          >
                            เบิก
                          </button>
                          <button
                            onClick={() => openEditModal(p)}
                            className="p-1.5 text-slate-400 hover:text-white hover:bg-slate-800 rounded-lg transition-colors"
                            title="แก้ไขสินค้า"
                          >
                            <Edit3 className="w-4 h-4" />
                          </button>
                          <button
                            onClick={() => {
                              if (confirm(`คุณต้องการลบสินค้า "${p.name}" ใช่หรือไม่?`)) {
                                onDeleteProduct(p.id);
                              }
                            }}
                            className="p-1.5 text-slate-400 hover:text-rose-400 hover:bg-rose-500/10 rounded-lg transition-colors"
                            title="ลบสินค้า"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Mobile / Tablet Products Grid Cards */}
      <div className="lg:hidden grid grid-cols-1 sm:grid-cols-2 gap-3">
        {filteredProducts.length === 0 ? (
          <div className="col-span-full text-center py-10 text-slate-500 bg-slate-900 rounded-2xl border border-slate-800">
            ไม่พบข้อมูลสินค้า
          </div>
        ) : (
          filteredProducts.map((p) => {
            const isOut = p.currentStock <= 0;
            const isLow = p.currentStock > 0 && p.currentStock <= p.minStock;

            return (
              <div
                key={p.id}
                className="bg-slate-900 p-4 rounded-2xl border border-slate-800 space-y-3 shadow-lg hover:border-slate-700 transition-all"
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-blue-950 text-blue-400 border border-blue-800">
                      {p.sku}
                    </span>
                    <h3 className="font-bold text-white text-base mt-1 line-clamp-2">
                      {p.name}
                    </h3>
                  </div>
                  {isOut ? (
                    <span className="px-2 py-0.5 text-[10px] font-bold bg-rose-500/20 text-rose-300 border border-rose-500/30 rounded-full whitespace-nowrap">
                      หมดสต็อก
                    </span>
                  ) : isLow ? (
                    <span className="px-2 py-0.5 text-[10px] font-bold bg-amber-500/20 text-amber-300 border border-amber-500/30 rounded-full whitespace-nowrap">
                      ใกล้หมด
                    </span>
                  ) : (
                    <span className="px-2 py-0.5 text-[10px] font-bold bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 rounded-full whitespace-nowrap">
                      ปกติ
                    </span>
                  )}
                </div>

                <div className="grid grid-cols-2 gap-2 text-xs bg-slate-800/60 p-2.5 rounded-xl">
                  <div>
                    <span className="text-slate-400 block">คงเหลือ</span>
                    <span className={`font-bold font-mono text-lg ${isOut ? 'text-rose-400' : isLow ? 'text-amber-400' : 'text-emerald-400'}`}>
                      {p.currentStock} {p.unit}
                    </span>
                  </div>
                  <div>
                    <span className="text-slate-400 block">ขั้นต่ำ (Min)</span>
                    <span className="font-mono text-slate-200 text-sm">{p.minStock} {p.unit}</span>
                  </div>
                  <div className="col-span-2 pt-1 border-t border-slate-700/50 flex justify-between">
                    <span className="text-slate-400">ราคาต้นทุน / ขาย:</span>
                    <span className="font-mono text-slate-200">
                      ฿{p.costPrice} / <strong className="text-emerald-400">฿{p.sellingPrice}</strong>
                    </span>
                  </div>
                </div>

                <div className="flex items-center justify-between pt-1">
                  <span className="text-[11px] text-slate-500">
                    หมวดหมู่: {p.categoryName || 'ทั่วไป'}
                  </span>
                  <div className="flex space-x-2">
                    <button
                      onClick={() => {
                        if (onSelectProductForRequisition) onSelectProductForRequisition(p);
                        setActiveTab('requisition');
                      }}
                      className="px-3 py-1 bg-blue-600 text-white rounded-lg text-xs font-semibold hover:bg-blue-500 transition-colors"
                    >
                      เบิกสินค้า
                    </button>
                    <button
                      onClick={() => openEditModal(p)}
                      className="p-1.5 bg-slate-800 text-slate-300 hover:text-white rounded-lg text-xs"
                    >
                      <Edit3 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            );
          })
        )}
      </div>

      {/* Add/Edit Product Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm overflow-y-auto">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl w-full max-w-lg p-6 space-y-4 shadow-2xl my-8">
            <h3 className="text-lg font-bold text-white border-b border-slate-800 pb-3 flex items-center gap-2">
              <Package className="w-5 h-5 text-blue-400" />
              {editingProduct ? 'แก้ไขข้อมูลสินค้า' : 'เพิ่มสินค้าใหม่'}
            </h3>

            <form onSubmit={handleSubmit} className="space-y-4 text-sm">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-400 text-xs mb-1">รหัส SKU *</label>
                  <input
                    type="text"
                    required
                    value={formData.sku}
                    onChange={e => setFormData({ ...formData, sku: e.target.value })}
                    className="w-full bg-slate-800 border border-slate-700 text-white rounded-xl px-3 py-2 font-mono"
                  />
                </div>
                <div>
                  <label className="block text-slate-400 text-xs mb-1">หมวดหมู่ *</label>
                  <select
                    value={formData.categoryId}
                    onChange={e => setFormData({ ...formData, categoryId: e.target.value })}
                    className="w-full bg-slate-800 border border-slate-700 text-white rounded-xl px-3 py-2"
                  >
                    {categories.map(c => (
                      <option key={c.id} value={c.id}>{c.name}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-slate-400 text-xs mb-1">ชื่อสินค้า *</label>
                <input
                  type="text"
                  required
                  value={formData.name}
                  onChange={e => setFormData({ ...formData, name: e.target.value })}
                  placeholder="เช่น เมล็ดกาแฟ อาราบิก้า 100%"
                  className="w-full bg-slate-800 border border-slate-700 text-white rounded-xl px-3 py-2"
                />
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="block text-slate-400 text-xs mb-1">หน่วยนับ</label>
                  <input
                    type="text"
                    value={formData.unit}
                    onChange={e => setFormData({ ...formData, unit: e.target.value })}
                    className="w-full bg-slate-800 border border-slate-700 text-white rounded-xl px-3 py-2"
                  />
                </div>
                <div>
                  <label className="block text-slate-400 text-xs mb-1">ราคาต้นทุน (บาท)</label>
                  <input
                    type="number"
                    min="0"
                    value={formData.costPrice}
                    onChange={e => setFormData({ ...formData, costPrice: Number(e.target.value) })}
                    className="w-full bg-slate-800 border border-slate-700 text-white rounded-xl px-3 py-2 font-mono"
                  />
                </div>
                <div>
                  <label className="block text-slate-400 text-xs mb-1">ราคาขาย (บาท)</label>
                  <input
                    type="number"
                    min="0"
                    value={formData.sellingPrice}
                    onChange={e => setFormData({ ...formData, sellingPrice: Number(e.target.value) })}
                    className="w-full bg-slate-800 border border-slate-700 text-white rounded-xl px-3 py-2 font-mono"
                  />
                </div>
              </div>

              <div className="grid grid-cols-3 gap-3 bg-slate-800/40 p-3 rounded-xl border border-slate-800">
                <div>
                  <label className="block text-slate-400 text-xs mb-1">สต๊อกปัจจุบัน</label>
                  <input
                    type="number"
                    min="0"
                    value={formData.currentStock}
                    onChange={e => setFormData({ ...formData, currentStock: Number(e.target.value) })}
                    className="w-full bg-slate-800 border border-slate-700 text-white rounded-xl px-3 py-2 font-mono font-bold text-blue-400"
                  />
                </div>
                <div>
                  <label className="block text-amber-400 text-xs mb-1">จุดเตือน (Min Stock)</label>
                  <input
                    type="number"
                    min="0"
                    value={formData.minStock}
                    onChange={e => setFormData({ ...formData, minStock: Number(e.target.value) })}
                    className="w-full bg-slate-800 border border-amber-500/50 text-amber-300 rounded-xl px-3 py-2 font-mono"
                  />
                </div>
                <div>
                  <label className="block text-slate-400 text-xs mb-1">สต๊อกสูงสุด (Max)</label>
                  <input
                    type="number"
                    min="0"
                    value={formData.maxStock}
                    onChange={e => setFormData({ ...formData, maxStock: Number(e.target.value) })}
                    className="w-full bg-slate-800 border border-slate-700 text-white rounded-xl px-3 py-2 font-mono"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-400 text-xs mb-1">ซัพพลายเออร์</label>
                  <select
                    value={formData.supplierId}
                    onChange={e => setFormData({ ...formData, supplierId: e.target.value })}
                    className="w-full bg-slate-800 border border-slate-700 text-white rounded-xl px-3 py-2"
                  >
                    {suppliers.map(s => (
                      <option key={s.id} value={s.id}>{s.name}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-slate-400 text-xs mb-1">ตำแหน่งชั้นวาง</label>
                  <input
                    type="text"
                    value={formData.location}
                    onChange={e => setFormData({ ...formData, location: e.target.value })}
                    placeholder="เช่น A-01-02"
                    className="w-full bg-slate-800 border border-slate-700 text-white rounded-xl px-3 py-2 font-mono"
                  />
                </div>
              </div>

              <div className="flex justify-end space-x-2 pt-3 border-t border-slate-800">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-xl text-xs font-medium"
                >
                  ยกเลิก
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-blue-600 hover:bg-blue-500 text-white rounded-xl text-xs font-semibold shadow-lg shadow-blue-600/30"
                >
                  บันทึกข้อมูล
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
