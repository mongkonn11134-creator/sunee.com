import { Category, Branch, Supplier, Product, StockInbound, BranchRequisition, PurchaseOrder } from '../types';

export const INITIAL_CATEGORIES: Category[] = [
  { id: 'cat-1', code: 'IT', name: 'อุปกรณ์ไอทีและคอมพิวเตอร์', description: 'อุปกรณ์คอมพิวเตอร์และต่อพ่วง' },
  { id: 'cat-2', code: 'OFF', name: 'เครื่องเขียนและอุปกรณ์สำนักงาน', description: 'กระดาษ กระดาษชำระ ปากกา แฟ้ม' },
  { id: 'cat-3', code: 'BEV', name: 'เครื่องดื่มและเบเกอรี่', description: 'เมล็ดกาแฟ ชา น้ำเชื่อม แก้วกาแฟ' },
  { id: 'cat-4', code: 'CLN', name: 'อุปกรณ์ทำความสะอาด', description: 'น้ำยาทำความสะอาด ผ้าเช็ด ถุงขยะ' },
];

export const INITIAL_BRANCHES: Branch[] = [
  { id: 'br-1', code: 'B001', name: 'สาขา สยามพารากอน', address: '991 ถนนพระราม 1 แขวงปทุมวัน เขตปทุมวัน กรุงเทพฯ 10330', phone: '02-123-4567', contactPerson: 'คุณสมชาย (ผู้จัดการ)' },
  { id: 'br-2', code: 'B002', name: 'สาขา เซ็นทรัลลาดพร้าว', address: '1693 ถนนพหลโยธิน แขวงจตุจักร เขตจตุจักร กรุงเทพฯ 10900', phone: '02-987-6543', contactPerson: 'คุณวิภา (หัวหน้าสต๊อก)' },
  { id: 'br-3', code: 'B003', name: 'สาขา เมกาบางนา', address: '39 หมู่ 6 ถนนบางนา-ตราด กม.8 ต.บางแก้ว อ.บางพลี จ.สมุทรปราการ', phone: '02-456-7890', contactPerson: 'คุณณัฐพล' },
  { id: 'br-4', code: 'B004', name: 'สาขา เชียงใหม่ (นิมมาน)', address: '12 ถนนนิมมานเฮมินทร์ ต.สุเทพ อ.เมือง จ.เชียงใหม่ 50200', phone: '053-112-233', contactPerson: 'คุณนภา' },
  { id: 'br-5', code: 'B005', name: 'สาขา พัทยาบีช', address: '218 หมู่ 10 ถนนพัทยาสาย 2 ต.หนองปรือ อ.บางละมุง จ.ชลบุรี', phone: '038-445-566', contactPerson: 'คุณธนพล' },
];

export const INITIAL_SUPPLIERS: Supplier[] = [
  { id: 'sup-1', name: 'บริษัท สยามเปเปอร์ แอนด์ ออฟฟิศ จำกัด', contactPerson: 'คุณกิตติ', phone: '02-111-2222', email: 'sales@siampaper.co.th', address: '123 ถนนบางนา-ตราด สมุทรปราการ' },
  { id: 'sup-2', name: 'บริษัท อโรม่า คอฟฟี่ ซัพพลาย จำกัด', contactPerson: 'คุณพิมพ์ใจ', phone: '02-333-4444', email: 'order@aromacoffee.com', address: '456 ถนนสุขุมวิท กรุงเทพฯ' },
  { id: 'sup-3', name: 'บริษัท เทคไทป์ ไอที โซลูชั่น จำกัด', contactPerson: 'คุณวีระ', phone: '02-555-6666', email: 'info@techtype.co.th', address: '789 ถนนรัชดาภิเษก กรุงเทพฯ' },
  { id: 'sup-4', name: 'บริษัท โปรคลีน เทรดดิ้ง จำกัด', contactPerson: 'คุณศิริพร', phone: '02-777-8888', email: 'proclean@supplier.co.th', address: '321 ถนนพระราม 2 กรุงเทพฯ' },
];

export const INITIAL_PRODUCTS: Product[] = [
  {
    id: 'prod-1',
    sku: 'SKU-BEV-001',
    name: 'เมล็ดกาแฟคั่วเข้ม อาราบิก้า 100% (1 กก.)',
    categoryId: 'cat-3',
    categoryName: 'เครื่องดื่มและเบเกอรี่',
    unit: 'ถุง',
    costPrice: 280,
    sellingPrice: 450,
    currentStock: 12,
    minStock: 25,
    maxStock: 100,
    supplierId: 'sup-2',
    supplierName: 'บริษัท อโรม่า คอฟฟี่ ซัพพลาย จำกัด',
    location: 'A-01-01',
    updatedAt: '2026-08-05'
  },
  {
    id: 'prod-2',
    sku: 'SKU-BEV-002',
    name: 'แก้วกระดาษ 16 ออนซ์ พร้อมฝา (บรรจุ 50 ใบ)',
    categoryId: 'cat-3',
    categoryName: 'เครื่องดื่มและเบเกอรี่',
    unit: 'แถว',
    costPrice: 65,
    sellingPrice: 110,
    currentStock: 8,
    minStock: 20,
    maxStock: 80,
    supplierId: 'sup-2',
    supplierName: 'บริษัท อโรม่า คอฟฟี่ ซัพพลาย จำกัด',
    location: 'A-01-02',
    updatedAt: '2026-08-05'
  },
  {
    id: 'prod-3',
    sku: 'SKU-OFF-001',
    name: 'กระดาษถ่ายเอกสาร A4 80 แกรม (500 แผ่น/รีม)',
    categoryId: 'cat-2',
    categoryName: 'เครื่องเขียนและอุปกรณ์สำนักงาน',
    unit: 'รีม',
    costPrice: 105,
    sellingPrice: 145,
    currentStock: 45,
    minStock: 15,
    maxStock: 150,
    supplierId: 'sup-1',
    supplierName: 'บริษัท สยามเปเปอร์ แอนด์ ออฟฟิศ จำกัด',
    location: 'B-02-01',
    updatedAt: '2026-08-05'
  },
  {
    id: 'prod-4',
    sku: 'SKU-OFF-002',
    name: 'ปากกาลูกลื่น น้ำเงิน 0.5มม. (กล่อง 12 ด้าม)',
    categoryId: 'cat-2',
    categoryName: 'เครื่องเขียนและอุปกรณ์สำนักงาน',
    unit: 'กล่อง',
    costPrice: 85,
    sellingPrice: 120,
    currentStock: 5,
    minStock: 10,
    maxStock: 50,
    supplierId: 'sup-1',
    supplierName: 'บริษัท สยามเปเปอร์ แอนด์ ออฟฟิศ จำกัด',
    location: 'B-02-03',
    updatedAt: '2026-08-05'
  },
  {
    id: 'prod-5',
    sku: 'SKU-IT-001',
    name: 'กระดาษใบเสร็จความร้อน Thermal Paper 80x80mm (10 ม้วน)',
    categoryId: 'cat-1',
    categoryName: 'อุปกรณ์ไอทีและคอมพิวเตอร์',
    unit: 'แพ็ค',
    costPrice: 220,
    sellingPrice: 350,
    currentStock: 18,
    minStock: 10,
    maxStock: 60,
    supplierId: 'sup-3',
    supplierName: 'บริษัท เทคไทป์ ไอที โซลูชั่น จำกัด',
    location: 'C-01-01',
    updatedAt: '2026-08-05'
  },
  {
    id: 'prod-6',
    sku: 'SKU-IT-002',
    name: 'เครื่องสแกนบาร์โค้ดไร้สาย USB 2D',
    categoryId: 'cat-1',
    categoryName: 'อุปกรณ์ไอทีและคอมพิวเตอร์',
    unit: 'เครื่อง',
    costPrice: 1250,
    sellingPrice: 1890,
    currentStock: 4,
    minStock: 5,
    maxStock: 20,
    supplierId: 'sup-3',
    supplierName: 'บริษัท เทคไทป์ ไอที โซลูชั่น จำกัด',
    location: 'C-01-05',
    updatedAt: '2026-08-05'
  },
  {
    id: 'prod-7',
    sku: 'SKU-CLN-001',
    name: 'น้ำยาถูพื้นฆ่าเชื้อแบคทีเรีย 5,000 มล.',
    categoryId: 'cat-4',
    categoryName: 'อุปกรณ์ทำความสะอาด',
    unit: 'แกลลอน',
    costPrice: 180,
    sellingPrice: 260,
    currentStock: 30,
    minStock: 10,
    maxStock: 60,
    supplierId: 'sup-4',
    supplierName: 'บริษัท โปรคลีน เทรดดิ้ง จำกัด',
    location: 'D-03-01',
    updatedAt: '2026-08-05'
  },
  {
    id: 'prod-8',
    sku: 'SKU-BEV-003',
    name: 'ซอสคาราเมลสำหรับเครื่องดื่ม 2.5 ลิตร',
    categoryId: 'cat-3',
    categoryName: 'เครื่องดื่มและเบเกอรี่',
    unit: 'แกลลอน',
    costPrice: 380,
    sellingPrice: 590,
    currentStock: 3,
    minStock: 8,
    maxStock: 30,
    supplierId: 'sup-2',
    supplierName: 'บริษัท อโรม่า คอฟฟี่ ซัพพลาย จำกัด',
    location: 'A-02-01',
    updatedAt: '2026-08-05'
  }
];

export const INITIAL_REQUISITIONS: BranchRequisition[] = [
  {
    id: 'req-1001',
    docNo: 'REQ-20260805-001',
    date: '2026-08-05',
    branchId: 'br-1',
    branchName: 'สาขา สยามพารากอน',
    items: [
      { productId: 'prod-1', productSku: 'SKU-BEV-001', productName: 'เมล็ดกาแฟคั่วเข้ม อาราบิก้า 100% (1 กก.)', quantity: 5, unit: 'ถุง', unitPrice: 450 },
      { productId: 'prod-2', productSku: 'SKU-BEV-002', productName: 'แก้วกระดาษ 16 ออนซ์ พร้อมฝา (บรรจุ 50 ใบ)', quantity: 10, unit: 'แถว', unitPrice: 110 },
      { productId: 'prod-5', productSku: 'SKU-IT-001', productName: 'กระดาษใบเสร็จความร้อน Thermal Paper 80x80mm (10 ม้วน)', quantity: 2, unit: 'แพ็ค', unitPrice: 350 }
    ],
    totalItems: 17,
    totalAmount: 4050,
    status: 'completed',
    note: 'เบิกประจำวันสำหรับหน้าร้านและเครื่อง POS',
    requestedBy: 'คุณสมชาย (ผู้จัดการสาขา)',
    approvedBy: 'ผู้ดูแลคลังกลาง'
  },
  {
    id: 'req-1002',
    docNo: 'REQ-20260805-002',
    date: '2026-08-05',
    branchId: 'br-2',
    branchName: 'สาขา เซ็นทรัลลาดพร้าว',
    items: [
      { productId: 'prod-3', productSku: 'SKU-OFF-001', productName: 'กระดาษถ่ายเอกสาร A4 80 แกรม (500 แผ่น/รีม)', quantity: 4, unit: 'รีม', unitPrice: 145 },
      { productId: 'prod-7', productSku: 'SKU-CLN-001', productName: 'น้ำยาถูพื้นฆ่าเชื้อแบคทีเรีย 5,000 มล.', quantity: 2, unit: 'แกลลอน', unitPrice: 260 }
    ],
    totalItems: 6,
    totalAmount: 1100,
    status: 'completed',
    note: 'เบิกของใช้สำนักงานและทำความสะอาด',
    requestedBy: 'คุณวิภา (หัวหน้าสต๊อก)',
    approvedBy: 'ผู้ดูแลคลังกลาง'
  }
];

export const INITIAL_INBOUNDS: StockInbound[] = [
  {
    id: 'in-5001',
    docNo: 'IN-20260801-001',
    date: '2026-08-01',
    supplierId: 'sup-2',
    supplierName: 'บริษัท อโรม่า คอฟฟี่ ซัพพลาย จำกัด',
    items: [
      { productId: 'prod-1', productSku: 'SKU-BEV-001', productName: 'เมล็ดกาแฟคั่วเข้ม อาราบิก้า 100% (1 กก.)', quantity: 30, costPrice: 280, unit: 'ถุง' },
      { productId: 'prod-2', productSku: 'SKU-BEV-002', productName: 'แก้วกระดาษ 16 ออนซ์ พร้อมฝา (บรรจุ 50 ใบ)', quantity: 50, costPrice: 65, unit: 'แถว' }
    ],
    totalAmount: 11650,
    note: 'รับสินค้าล็อตประจำสัปดาห์ตาม PO-20260728-001',
    createdBy: 'เจ้าหน้าที่คลังสินค้า'
  }
];

export const INITIAL_POS: PurchaseOrder[] = [
  {
    id: 'po-7001',
    poNo: 'PO-20260805-001',
    date: '2026-08-05',
    supplierId: 'sup-2',
    supplierName: 'บริษัท อโรม่า คอฟฟี่ ซัพพลาย จำกัด',
    items: [
      { productId: 'prod-1', productSku: 'SKU-BEV-001', productName: 'เมล็ดกาแฟคั่วเข้ม อาราบิก้า 100% (1 กก.)', currentStock: 12, minStock: 25, suggestedQty: 50, quantity: 50, unit: 'ถุง', unitPrice: 280, totalPrice: 14000 },
      { productId: 'prod-2', productSku: 'SKU-BEV-002', productName: 'แก้วกระดาษ 16 ออนซ์ พร้อมฝา (บรรจุ 50 ใบ)', currentStock: 8, minStock: 20, suggestedQty: 40, quantity: 40, unit: 'แถว', unitPrice: 65, totalPrice: 2600 },
      { productId: 'prod-8', productSku: 'SKU-BEV-003', productName: 'ซอสคาราเมลสำหรับเครื่องดื่ม 2.5 ลิตร', currentStock: 3, minStock: 8, suggestedQty: 15, quantity: 15, unit: 'แกลลอน', unitPrice: 380, totalPrice: 5700 }
    ],
    totalAmount: 22300,
    status: 'ordered',
    expectedDeliveryDate: '2026-08-08',
    note: 'สั่งซื้อด่วนเนื่องจากสินค้าสต๊อกต่ำกว่าเกณฑ์ขั้นต่ำ (Min Stock)',
    createdBy: 'ผู้จัดการฝ่ายจัดซื้อ'
  }
];
