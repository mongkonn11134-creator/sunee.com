/**
 * Service for Gmail API operations
 */

export interface GmailMessageSendOptions {
  to: string;
  subject: string;
  bodyHtml: string;
}

// Convert string to base64url encoding for Gmail API
function encodeRFC2822(to: string, subject: string, bodyHtml: string): string {
  const emailLines = [
    `To: ${to}`,
    `Subject: =?utf-8?B?${btoa(unescape(encodeURIComponent(subject)))}?=`,
    'Content-Type: text/html; charset=utf-8',
    'MIME-Version: 1.0',
    '',
    bodyHtml
  ];

  const emailText = emailLines.join('\r\n');
  
  // Base64URL encode
  const base64 = btoa(unescape(encodeURIComponent(emailText)));
  return base64.replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

export async function sendGmailMessage(
  accessToken: string, 
  { to, subject, bodyHtml }: GmailMessageSendOptions
) {
  if (!accessToken) {
    throw new Error('กรุณาล็อกอินด้วย Google Account ก่อนใช้งาน Gmail');
  }

  const raw = encodeRFC2822(to, subject, bodyHtml);

  const response = await fetch('https://gmail.googleapis.com/gmail/v1/users/me/messages/send', {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${accessToken}`,
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({ raw })
  });

  if (!response.ok) {
    const errorData = await response.json();
    throw new Error(errorData?.error?.message || 'ไม่สามารถส่งอีเมลผ่าน Gmail ได้');
  }

  return await response.json();
}

export async function listGmailMessages(accessToken: string, query: string = '', maxResults: number = 10) {
  if (!accessToken) {
    throw new Error('กรุณาล็อกอินด้วย Google Account ก่อนเรียกดู Gmail');
  }

  const params = new URLSearchParams({
    q: query,
    maxResults: maxResults.toString()
  });

  const response = await fetch(`https://gmail.googleapis.com/gmail/v1/users/me/messages?${params}`, {
    headers: {
      'Authorization': `Bearer ${accessToken}`
    }
  });

  if (!response.ok) {
    const err = await response.json();
    throw new Error(err?.error?.message || 'ไม่สามารถโหลดรายการข้อความจาก Gmail ได้');
  }

  const data = await response.json();
  if (!data.messages || data.messages.length === 0) {
    return [];
  }

  // Fetch detail for each message
  const details = await Promise.all(
    data.messages.slice(0, maxResults).map(async (msg: { id: string }) => {
      const resDetail = await fetch(`https://gmail.googleapis.com/gmail/v1/users/me/messages/${msg.id}?format=metadata`, {
        headers: { 'Authorization': `Bearer ${accessToken}` }
      });
      if (resDetail.ok) {
        return await resDetail.json();
      }
      return null;
    })
  );

  return details.filter(Boolean);
}
