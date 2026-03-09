import { NextRequest, NextResponse } from 'next/server'
import { Resend } from 'resend'

const resend = new Resend(process.env.RESEND_API_KEY)

export async function POST(req: NextRequest) {
  try {
    const { email } = await req.json()

    // バリデーション
    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return NextResponse.json({ error: 'Invalid email' }, { status: 400 })
    }

    // ① Google スプレッドシートに保存（GAS経由）
    const gasRes = await fetch(process.env.GAS_WEBHOOK_URL!, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        email,
        registeredAt: new Date().toISOString(),
      }),
    })
    if (!gasRes.ok) {
      console.error('GAS error:', await gasRes.text())
      return NextResponse.json({ error: 'Failed to save' }, { status: 500 })
    }

    // ② 登録者に確認メールを送信（Resend）
    await resend.emails.send({
      from: 'Compass <onboarding@resend.dev>', // 本番はカスタムドメインに変更
      to: email,
      subject: '【Compass】先行登録を受け付けました',
      html: `
        <div style="background:#080808;color:#e8e4dc;font-family:'Helvetica Neue',sans-serif;max-width:560px;margin:0 auto;padding:48px 40px;">
          <div style="font-family:monospace;font-size:18px;letter-spacing:0.15em;color:#c8a96e;margin-bottom:32px;">
            COMPASS
          </div>
          <h1 style="font-size:22px;font-weight:300;line-height:1.6;margin-bottom:24px;">
            先行登録を受け付けました。
          </h1>
          <p style="font-size:14px;line-height:2;color:rgba(232,228,220,0.6);margin-bottom:32px;">
            Compassの先行登録ありがとうございます。<br>
            公開準備ができ次第、このメールアドレス宛にご連絡します。
          </p>
          <div style="border-left:2px solid #c8a96e;padding:16px 20px;background:rgba(200,169,110,0.08);margin-bottom:32px;">
            <p style="font-size:13px;line-height:1.9;color:#e8e4dc;margin:0;">
              偏差値じゃない、価値観で選ぶ大学探し。<br>
              あなたに合った大学との出会いを、一緒に作っていきます。
            </p>
          </div>
          <p style="font-size:11px;color:rgba(232,228,220,0.3);letter-spacing:0.05em;">
            このメールに心当たりがない場合は、無視していただいて構いません。
          </p>
        </div>
      `,
    })

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error('Waitlist error:', error)
    return NextResponse.json({ error: 'Server error' }, { status: 500 })
  }
}
