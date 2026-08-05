/**
 * Helper for Google Picker API integration
 */

declare global {
  interface Window {
    gapi?: any;
    google?: any;
  }
}

export interface PickedFile {
  id: string;
  name: string;
  url: string;
  mimeType: string;
  iconUrl?: string;
  sizeBytes?: number;
}

let isGapiLoaded = false;
let isPickerLoaded = false;

function loadGooglePickerScript(): Promise<void> {
  return new Promise((resolve, reject) => {
    if (window.google?.picker) {
      resolve();
      return;
    }

    if (!window.gapi) {
      const script = document.createElement('script');
      script.src = 'https://apis.google.com/js/api.js';
      script.async = true;
      script.onload = () => {
        window.gapi.load('picker', {
          callback: () => {
            resolve();
          },
          onerror: () => {
            reject(new Error('โหลด Google Picker API ไม่สำเร็จ'));
          }
        });
      };
      script.onerror = () => reject(new Error('ไม่สามารถโหลด gapi script ได้'));
      document.body.appendChild(script);
    } else {
      window.gapi.load('picker', {
        callback: () => {
          resolve();
        },
        onerror: () => {
          reject(new Error('โหลด Google Picker API ไม่สำเร็จ'));
        }
      });
    }
  });
}

export async function openGooglePicker({
  accessToken,
  onFilePicked,
  viewType = 'all'
}: {
  accessToken: string;
  onFilePicked: (file: PickedFile) => void;
  viewType?: 'all' | 'spreadsheets' | 'documents' | 'folders';
}): Promise<void> {
  if (!accessToken) {
    throw new Error('ต้องระบุ Access Token เพื่อเปิด Google Picker');
  }

  await loadGooglePickerScript();

  if (!window.google?.picker) {
    throw new Error('Google Picker library ยังไม่พร้อมใช้งาน');
  }

  const pickerOrigin =
    window.location.ancestorOrigins && window.location.ancestorOrigins.length > 0
      ? window.location.ancestorOrigins[window.location.ancestorOrigins.length - 1]
      : window.location.origin;

  let view = new window.google.picker.DocsView(window.google.picker.ViewId.DOCS);
  
  if (viewType === 'spreadsheets') {
    view = new window.google.picker.DocsView(window.google.picker.ViewId.SPREADSHEETS);
  } else if (viewType === 'documents') {
    view = new window.google.picker.DocsView(window.google.picker.ViewId.DOCUMENTS);
  } else if (viewType === 'folders') {
    view = new window.google.picker.DocsView(window.google.picker.ViewId.FOLDERS);
  }

  view.setIncludeFolders(true);

  const picker = new window.google.picker.PickerBuilder()
    .addView(view)
    .setOAuthToken(accessToken)
    .setCallback((data: any) => {
      if (data.action === window.google.picker.Action.PICKED) {
        const doc = data.docs[0];
        if (doc) {
          onFilePicked({
            id: doc.id,
            name: doc.name,
            url: doc.url,
            mimeType: doc.mimeType,
            iconUrl: doc.iconUrl,
            sizeBytes: doc.sizeBytes
          });
        }
      }
    })
    .setOrigin(pickerOrigin)
    .setTitle('เลือกไฟล์จาก Google Drive / Google Sheets')
    .build();

  picker.setVisible(true);
}
