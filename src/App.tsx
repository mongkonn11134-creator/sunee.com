/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { Header } from './components/Header';
import { Navigation } from './components/Navigation';
import { ProductsPage } from './components/ProductsPage';
import { BranchRequisitionPage } from './components/BranchRequisitionPage';
import { StockInboundPage } from './components/StockInboundPage';
import { StockBalanceReportPage } from './components/StockBalanceReportPage';
import { DailyBranchPrintPage } from './components/DailyBranchPrintPage';
import { LowStockPOPage } from './components/LowStockPOPage';
import { MasterDataPage } from './components/MasterDataPage';
import { GoogleSheetsSyncPage } from './components/GoogleSheetsSyncPage';

import {
  Category,
  Branch,
  Supplier,
  Product,
  StockInbound,
  BranchRequisition,
  PurchaseOrder,
  GoogleSheetsConfig,
  ActiveTab
} from './types';

import {
  INITIAL_CATEGORIES,
  INITIAL_BRANCHES,
  INITIAL_SUPPLIERS,
  INITIAL_PRODUCTS,
  INITIAL_REQUISITIONS,
  INITIAL_INBOUNDS,
  INITIAL_POS
} from './data/initialData';

export default function App() {
  const [activeTab, setActiveTab] = useState<ActiveTab>('products');

  // Load persistent state from localStorage or initial demo data
  const [categories, setCategories] = useState<Category[]>(() => {
    const saved = localStorage.getItem('app_categories');
    return saved ? JSON.parse(saved) : INITIAL_CATEGORIES;
  });

  const [branches, setBranches] = useState<Branch[]>(() => {
    const saved = localStorage.getItem('app_branches');
    return saved ? JSON.parse(saved) : INITIAL_BRANCHES;
  });

  const [suppliers, setSuppliers] = useState<Supplier[]>(() => {
    const saved = localStorage.getItem('app_suppliers');
    return saved ? JSON.parse(saved) : INITIAL_SUPPLIERS;
  });

  const [products, setProducts] = useState<Product[]>(() => {
    const saved = localStorage.getItem('app_products');
    return saved ? JSON.parse(saved) : INITIAL_PRODUCTS;
  });

  const [requisitions, setRequisitions] = useState<BranchRequisition[]>(() => {
    const saved = localStorage.getItem('app_requisitions');
    return saved ? JSON.parse(saved) : INITIAL_REQUISITIONS;
  });

  const [inbounds, setInbounds] = useState<StockInbound[]>(() => {
    const saved = localStorage.getItem('app_inbounds');
    return saved ? JSON.parse(saved) : INITIAL_INBOUNDS;
  });

  const [pos, setPos] = useState<PurchaseOrder[]>(() => {
    const saved = localStorage.getItem('app_pos');
    return saved ? JSON.parse(saved) : INITIAL_POS;
  });

  const [sheetsConfig, setSheetsConfig] = useState<GoogleSheetsConfig>(() => {
    const saved = localStorage.getItem('app_sheets_config');
    return saved
      ? JSON.parse(saved)
      : {
          spreadsheetId: '',
          spreadsheetUrl: '',
          sheetTitle: 'ระบบจัดการสต๊อกสินค้า',
          lastSyncedAt: null,
          isConnected: true
        };
  });

  const [isSyncing, setIsSyncing] = useState(false);
  const [preSelectedProductForReq, setPreSelectedProductForReq] = useState<Product | null>(null);
  const [selectedReqForPrint, setSelectedReqForPrint] = useState<BranchRequisition | null>(null);

  // Sync state to localStorage
  useEffect(() => {
    localStorage.setItem('app_categories', JSON.stringify(categories));
  }, [categories]);

  useEffect(() => {
    localStorage.setItem('app_branches', JSON.stringify(branches));
  }, [branches]);

  useEffect(() => {
    localStorage.setItem('app_suppliers', JSON.stringify(suppliers));
  }, [suppliers]);

  useEffect(() => {
    localStorage.setItem('app_products', JSON.stringify(products));
  }, [products]);

  useEffect(() => {
    localStorage.setItem('app_requisitions', JSON.stringify(requisitions));
  }, [requisitions]);

  useEffect(() => {
    localStorage.setItem('app_inbounds', JSON.stringify(inbounds));
  }, [inbounds]);

  useEffect(() => {
    localStorage.setItem('app_pos', JSON.stringify(pos));
  }, [pos]);

  useEffect(() => {
    localStorage.setItem('app_sheets_config', JSON.stringify(sheetsConfig));
  }, [sheetsConfig]);

  // Low stock products count
  const lowStockCount = products.filter(p => p.currentStock <= p.minStock).length;

  // PRODUCT HANDLERS
  const handleAddProduct = (newP: Omit<Product, 'id' | 'updatedAt'>) => {
    const created: Product = {
      ...newP,
      id: 'prod-' + Date.now(),
      updatedAt: new Date().toISOString().split('T')[0]
    };
    setProducts(prev => [created, ...prev]);
  };

  const handleUpdateProduct = (updated: Product) => {
    setProducts(prev => prev.map(p => p.id === updated.id ? updated : p));
  };

  const handleDeleteProduct = (id: string) => {
    setProducts(prev => prev.filter(p => p.id !== id));
  };

  // REQUISITION HANDLER (Deducts Inventory Stock)
  const handleAddRequisition = (newReq: Omit<BranchRequisition, 'id'>) => {
    const created: BranchRequisition = {
      ...newReq,
      id: 'req-' + Date.now()
    };

    setRequisitions(prev => [created, ...prev]);

    // Deduct stock for each item in requisition
    setProducts(prevProducts => {
      return prevProducts.map(prod => {
        const reqItem = created.items.find(i => i.productId === prod.id);
        if (reqItem) {
          return {
            ...prod,
            currentStock: Math.max(0, prod.currentStock - reqItem.quantity),
            updatedAt: new Date().toISOString().split('T')[0]
          };
        }
        return prod;
      });
    });
  };

  // INBOUND HANDLER (Increases Inventory Stock)
  const handleAddInbound = (newInb: Omit<StockInbound, 'id'>) => {
    const created: StockInbound = {
      ...newInb,
      id: 'in-' + Date.now()
    };

    setInbounds(prev => [created, ...prev]);

    // If inbound is linked to a PO, update that PO's status to 'received'
    if (newInb.poNo) {
      setPos(prevPos =>
        prevPos.map(po =>
          po.poNo === newInb.poNo ? { ...po, status: 'received' } : po
        )
      );
    }

    // Increase stock for each item
    setProducts(prevProducts => {
      return prevProducts.map(prod => {
        const inbItem = created.items.find(i => i.productId === prod.id);
        if (inbItem) {
          return {
            ...prod,
            currentStock: prod.currentStock + inbItem.quantity,
            costPrice: inbItem.costPrice || prod.costPrice,
            updatedAt: new Date().toISOString().split('T')[0]
          };
        }
        return prod;
      });
    });
  };

  // PO HANDLER
  const handleAddPO = (newPO: Omit<PurchaseOrder, 'id'>) => {
    const created: PurchaseOrder = {
      ...newPO,
      id: 'po-' + Date.now()
    };
    setPos(prev => [created, ...prev]);
  };

  // MASTER DATA HANDLERS
  const handleAddBranch = (b: Omit<Branch, 'id'>) => {
    setBranches(prev => [...prev, { ...b, id: 'br-' + Date.now() }]);
  };
  const handleUpdateBranch = (updated: Branch) => {
    setBranches(prev => prev.map(b => b.id === updated.id ? updated : b));
  };
  const handleDeleteBranch = (id: string) => {
    setBranches(prev => prev.filter(b => b.id !== id));
  };

  const handleAddCategory = (c: Omit<Category, 'id'>) => {
    setCategories(prev => [...prev, { ...c, id: 'cat-' + Date.now() }]);
  };
  const handleUpdateCategory = (updated: Category) => {
    setCategories(prev => prev.map(c => c.id === updated.id ? updated : c));
  };
  const handleDeleteCategory = (id: string) => {
    setCategories(prev => prev.filter(c => c.id !== id));
  };

  const handleAddSupplier = (s: Omit<Supplier, 'id'>) => {
    setSuppliers(prev => [...prev, { ...s, id: 'sup-' + Date.now() }]);
  };
  const handleUpdateSupplier = (updated: Supplier) => {
    setSuppliers(prev => prev.map(s => s.id === updated.id ? updated : s));
  };
  const handleDeleteSupplier = (id: string) => {
    setSuppliers(prev => prev.filter(s => s.id !== id));
  };

  // GOOGLE SHEETS SYNC
  const handleTriggerSync = async () => {
    setIsSyncing(true);
    try {
      const res = await fetch('/api/sheets/sync', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          spreadsheetId: sheetsConfig.spreadsheetId || 'default',
          products,
          requisitions,
          inbounds,
          pos
        })
      });

      const data = await res.json();
      if (data.success) {
        setSheetsConfig(prev => ({
          ...prev,
          lastSyncedAt: data.lastSyncedAt || new Date().toISOString()
        }));
      }
    } catch (err) {
      console.error('Sync failed:', err);
    } finally {
      setIsSyncing(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col font-sans antialiased selection:bg-blue-600 selection:text-white">
      {/* Top Header */}
      <Header
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        lowStockCount={lowStockCount}
        sheetsConfig={sheetsConfig}
        onQuickSync={handleTriggerSync}
        isSyncing={isSyncing}
      />

      {/* Navigation Bar */}
      <Navigation
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        lowStockCount={lowStockCount}
      />

      {/* Main Body Content */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6 pb-24 sm:pb-12">
        {activeTab === 'products' && (
          <ProductsPage
            products={products}
            categories={categories}
            suppliers={suppliers}
            onAddProduct={handleAddProduct}
            onUpdateProduct={handleUpdateProduct}
            onDeleteProduct={handleDeleteProduct}
            setActiveTab={setActiveTab}
            onSelectProductForRequisition={(p) => setPreSelectedProductForReq(p)}
          />
        )}

        {activeTab === 'requisition' && (
          <BranchRequisitionPage
            branches={branches}
            products={products}
            requisitions={requisitions}
            onAddRequisition={handleAddRequisition}
            setActiveTab={setActiveTab}
            onSelectRequisitionForPrint={(req) => setSelectedReqForPrint(req)}
            preSelectedProduct={preSelectedProductForReq}
          />
        )}

        {activeTab === 'inbound' && (
          <StockInboundPage
            suppliers={suppliers}
            products={products}
            inbounds={inbounds}
            pos={pos}
            onAddInbound={handleAddInbound}
          />
        )}

        {activeTab === 'balance_report' && (
          <StockBalanceReportPage
            products={products}
            categories={categories}
            setActiveTab={setActiveTab}
          />
        )}

        {activeTab === 'daily_branch_print' && (
          <DailyBranchPrintPage
            branches={branches}
            requisitions={requisitions}
            selectedRequisitionForPrint={selectedReqForPrint}
          />
        )}

        {activeTab === 'low_stock_po' && (
          <LowStockPOPage
            products={products}
            suppliers={suppliers}
            pos={pos}
            onAddPO={handleAddPO}
          />
        )}

        {activeTab === 'master_data' && (
          <MasterDataPage
            branches={branches}
            categories={categories}
            suppliers={suppliers}
            onAddBranch={handleAddBranch}
            onUpdateBranch={handleUpdateBranch}
            onDeleteBranch={handleDeleteBranch}
            onAddCategory={handleAddCategory}
            onUpdateCategory={handleUpdateCategory}
            onDeleteCategory={handleDeleteCategory}
            onAddSupplier={handleAddSupplier}
            onUpdateSupplier={handleUpdateSupplier}
            onDeleteSupplier={handleDeleteSupplier}
          />
        )}

        {activeTab === 'sheets_sync' && (
          <GoogleSheetsSyncPage
            sheetsConfig={sheetsConfig}
            onUpdateConfig={(cfg) => setSheetsConfig(prev => ({ ...prev, ...cfg }))}
            products={products}
            requisitions={requisitions}
            inbounds={inbounds}
            pos={pos}
            onTriggerSync={handleTriggerSync}
            isSyncing={isSyncing}
          />
        )}
      </main>

      {/* Footer */}
      <footer className="print:hidden border-t border-slate-900 bg-slate-950 py-4 text-center text-xs text-slate-500">
        <div className="max-w-7xl mx-auto px-4 flex flex-col sm:flex-row justify-between items-center gap-2">
          <span>ระบบ WebApp การจัดการสต๊อกสินค้าเบิกประจำสาขา &copy; {new Date().getFullYear()}</span>
          <span className="text-slate-600">รองรับการใช้งานบนมือถือ และเชื่อมต่อ Google Sheets API</span>
        </div>
      </footer>
    </div>
  );
}
