import type { Metadata } from 'next'

export const metadata: Metadata = {
  title: 'Compass — 偏差値じゃない、価値観で選ぶ大学探し',
  description: '偏差値ではなく、価値観で大学を選ぶ。Compassはあなたの価値観から大学を探すアプリです。',
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ja">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link
          href="https://fonts.googleapis.com/css2?family=Noto+Serif+JP:wght@300;400;600&family=Space+Mono:wght@400;700&family=Zen+Kaku+Gothic+New:wght@300;400;700&display=swap"
          rel="stylesheet"
        />
      </head>
      <body>{children}</body>
    </html>
  )
}
