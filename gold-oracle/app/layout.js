export const metadata = {
  title: "GOLD ORACLE — XAUUSD AI分析",
  description: "XAUUSDチャートをAIが分析。エントリー・利確・損切りを即提示。",
};

export default function RootLayout({ children }) {
  return (
    <html lang="ja">
      <head>
        <link
          href="https://fonts.googleapis.com/css2?family=Bebas+Neue&family=DM+Mono:wght@300;400;500&family=Noto+Sans+JP:wght@300;400;700&display=swap"
          rel="stylesheet"
        />
      </head>
      <body style={{ margin: 0, background: "#0A0A0B" }}>{children}</body>
    </html>
  );
}
