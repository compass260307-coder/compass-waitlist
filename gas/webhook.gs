// ============================================================
// Google Apps Script — Compass Waitlist Webhook
// ============================================================
// 使い方:
// 1. Google スプレッドシートを新規作成
// 2. 拡張機能 → Apps Script でこのコードを貼り付け
// 3. 「デプロイ」→「新しいデプロイ」→ 種類:「ウェブアプリ」
//    実行ユーザー: 自分 / アクセスできるユーザー: 全員
// 4. 発行されたURLを .env.local の GAS_WEBHOOK_URL に設定
// ============================================================

function doPost(e) {
  try {
    const data = JSON.parse(e.postData.contents);
    const email = data.email;
    const registeredAt = data.registeredAt || new Date().toISOString();

    const sheet = SpreadsheetApp.getActiveSpreadsheet().getActiveSheet();

    // ヘッダーがなければ追加
    if (sheet.getLastRow() === 0) {
      sheet.appendRow(['メールアドレス', '登録日時']);
      sheet.getRange(1, 1, 1, 2).setFontWeight('bold');
    }

    // 重複チェック
    const emails = sheet.getRange(2, 1, Math.max(sheet.getLastRow() - 1, 1), 1).getValues().flat();
    if (emails.includes(email)) {
      return ContentService
        .createTextOutput(JSON.stringify({ success: true, duplicate: true }))
        .setMimeType(ContentService.MimeType.JSON);
    }

    // 書き込み
    sheet.appendRow([email, registeredAt]);

    return ContentService
      .createTextOutput(JSON.stringify({ success: true }))
      .setMimeType(ContentService.MimeType.JSON);

  } catch (err) {
    return ContentService
      .createTextOutput(JSON.stringify({ success: false, error: err.message }))
      .setMimeType(ContentService.MimeType.JSON);
  }
}

// テスト用（Apps Scriptエディタから実行可能）
function testDoPost() {
  const mock = { postData: { contents: JSON.stringify({ email: 'test@example.com', registeredAt: new Date().toISOString() }) } };
  Logger.log(doPost(mock).getContent());
}
