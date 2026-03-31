export const runtime = "edge";

export async function POST(req) {
  try {
    const { imageBase64, mimeType, timeframe, style, risk } = await req.json();

    if (!imageBase64) {
      return Response.json({ error: "画像が必要です" }, { status: 400 });
    }

    const apiKey = process.env.ANTHROPIC_API_KEY;
    if (!apiKey) {
      return Response.json({ error: "APIキーが設定されていません" }, { status: 500 });
    }

    const systemPrompt = `あなたはXAUUSD（ゴールド/ドル）専門のプロFXトレーダーAIです。
チャート画像を詳細に分析し、必ず純粋なJSONのみで回答してください。\`\`\`や説明文は一切不要です。

{
  "signal": "BUY" または "SELL" または "NEUTRAL",
  "confidence": 50〜95の整数,
  "patterns": ["パターン名1", "パターン名2"],
  "entry": "エントリー価格またはゾーン",
  "entry_note": "根拠（短く）",
  "tp": "利確価格",
  "tp_note": "根拠",
  "sl": "損切り価格",
  "sl_note": "根拠",
  "rr_ratio": "例: 1:2.1",
  "volatility": "高 または 中 または 低",
  "trend_strength": "強い上昇 または 弱い上昇 または 横ばい または 弱い下降 または 強い下降",
  "position_size": "例: 資金の1〜2%推奨",
  "analysis": "詳細な分析テキスト（日本語、200〜350文字）"
}`;

    const res = await fetch("https://api.anthropic.com/v1/messages", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-api-key": apiKey,
        "anthropic-version": "2023-06-01",
      },
      body: JSON.stringify({
        model: "claude-opus-4-5",
        max_tokens: 1024,
        system: systemPrompt,
        messages: [
          {
            role: "user",
            content: [
              {
                type: "image",
                source: {
                  type: "base64",
                  media_type: mimeType || "image/jpeg",
                  data: imageBase64,
                },
              },
              {
                type: "text",
                text: `このXAUUSDチャートを分析してください。\n時間足:${timeframe} スタイル:${style} リスク:${risk}\n純粋なJSONのみで回答してください。`,
              },
            ],
          },
        ],
      }),
    });

    if (!res.ok) {
      const err = await res.json().catch(() => ({}));
      return Response.json(
        { error: err.error?.message || `APIエラー: ${res.status}` },
        { status: res.status }
      );
    }

    const data = await res.json();
    const raw = data.content.map((b) => b.text || "").join("");
    const cleaned = raw.replace(/```json|```/g, "").trim();

    let parsed;
    try {
      parsed = JSON.parse(cleaned);
    } catch {
      return Response.json({ error: "AI応答の解析に失敗しました", raw }, { status: 500 });
    }

    return Response.json(parsed);
  } catch (err) {
    return Response.json({ error: err.message || "サーバーエラー" }, { status: 500 });
  }
}
