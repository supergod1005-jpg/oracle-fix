"use client";
import { useState, useRef, useCallback } from "react";

const LOAD_MSGS = [
  "チャートパターンを認識中...",
  "サポート・レジスタンスを検出中...",
  "トレンド方向を分析中...",
  "エントリーポイントを計算中...",
  "リスクリワードを最適化中...",
  "レポートを生成中...",
];

const TF_OPTS = [
  ["M1","M1（1分足）"],["M5","M5（5分足）"],["M15","M15（15分足）"],
  ["M30","M30（30分足）"],["H1","H1（1時間足）"],["H4","H4（4時間足）"],
  ["D1","D1（日足）"],["W1","W1（週足）"],
];
const ST_OPTS = [
  ["scalp","スキャルピング"],["day","デイトレード"],
  ["swing","スイングトレード"],["position","ポジショントレード"],
];
const RK_OPTS = [
  ["conservative","保守的（RR 1:1.5）"],
  ["moderate","標準（RR 1:2）"],
  ["aggressive","積極的（RR 1:3）"],
];
const ST_MAP = { scalp:"スキャルピング", day:"デイトレード", swing:"スイングトレード", position:"ポジショントレード" };
const RK_MAP = { conservative:"保守的（RR 1:1.5）", moderate:"標準（RR 1:2）", aggressive:"積極的（RR 1:3）" };

export default function Analyzer() {
  const [imgSrc, setImgSrc] = useState(null);
  const [imgB64, setImgB64] = useState(null);
  const [imgMime, setImgMime] = useState("image/jpeg");
  const [drag, setDrag] = useState(false);
  const [tf, setTf] = useState("H1");
  const [st, setSt] = useState("day");
  const [rk, setRk] = useState("moderate");
  const [loading, setLoading] = useState(false);
  const [loadMsg, setLoadMsg] = useState(LOAD_MSGS[0]);
  const [result, setResult] = useState(null);
  const [error, setError] = useState(null);
  const [confW, setConfW] = useState(0);
  const fileRef = useRef();
  const ivRef = useRef();

  const handleFile = useCallback((file) => {
    if (!file || !file.type.startsWith("image/")) return;
    setImgMime(file.type || "image/jpeg");
    const reader = new FileReader();
    reader.onload = (ev) => {
      const url = ev.target.result;
      setImgSrc(url);
      setImgB64(url.split(",")[1]);
      setResult(null); setError(null);
    };
    reader.readAsDataURL(file);
  }, []);

  const startLoad = () => {
    let i = 0; setLoadMsg(LOAD_MSGS[0]);
    ivRef.current = setInterval(() => { i = (i+1)%LOAD_MSGS.length; setLoadMsg(LOAD_MSGS[i]); }, 1800);
  };
  const stopLoad = () => clearInterval(ivRef.current);

  const analyze = async () => {
    if (!imgB64) return;
    setLoading(true); setResult(null); setError(null); setConfW(0);
    startLoad();
    try {
      const res = await fetch("/api/analyze", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          imageBase64: imgB64,
          mimeType: imgMime,
          timeframe: tf,
          style: ST_MAP[st],
          risk: RK_MAP[rk],
        }),
      });
      const data = await res.json();
      if (!res.ok || data.error) throw new Error(data.error || "分析失敗");
      stopLoad(); setLoading(false);
      setResult({ ...data, ts: new Date() });
      setTimeout(() => setConfW(Math.min(95, Math.max(50, data.confidence || 70))), 200);
    } catch (err) {
      stopLoad(); setLoading(false);
      setError(err.message || "エラーが発生しました");
    }
  };

  const fmtTs = (d) => d
    ? `${d.getFullYear()}/${String(d.getMonth()+1).padStart(2,"0")}/${String(d.getDate()).padStart(2,"0")} ${String(d.getHours()).padStart(2,"0")}:${String(d.getMinutes()).padStart(2,"0")} JST`
    : "";

  return (
    <>
      <style>{`
        *{box-sizing:border-box;margin:0;padding:0;}
        :root{
          --g:#C9A84C;--gb:#F0C040;--gd:#7A5F25;
          --bk:#0A0A0B;--pn:#16161A;--pn2:#1C1C22;
          --br:#2A2A33;--tx:#E8E8F0;--mu:#7A7A8A;
          --gr:#2ECC71;--rd:#E74C3C;
        }
        body{background:var(--bk);color:var(--tx);font-family:'Noto Sans JP',sans-serif;}
        body::before{content:'';position:fixed;inset:0;
          background-image:linear-gradient(rgba(201,168,76,.03) 1px,transparent 1px),
            linear-gradient(90deg,rgba(201,168,76,.03) 1px,transparent 1px);
          background-size:40px 40px;pointer-events:none;z-index:0;}
        @keyframes blink{0%,100%{opacity:1}50%{opacity:.2}}
        @keyframes loadbar{0%{width:0%;margin-left:0%}50%{width:80%;margin-left:0%}100%{width:0%;margin-left:100%}}
        @keyframes fadein{from{opacity:0;transform:translateY(10px)}to{opacity:1;transform:translateY(0)}}
        @keyframes pulse{0%,100%{opacity:.35}50%{opacity:1}}
      `}</style>

      {/* Header */}
      <header style={{position:"sticky",top:0,zIndex:10,borderBottom:"1px solid var(--br)",
        background:"rgba(10,10,11,.95)",backdropFilter:"blur(12px)",
        padding:"0 1.5rem",display:"flex",alignItems:"center",justifyContent:"space-between",height:60}}>
        <div style={{display:"flex",alignItems:"baseline",gap:".5rem"}}>
          <span style={{fontFamily:"'Bebas Neue',sans-serif",fontSize:"1.8rem",letterSpacing:".12em",
            background:"linear-gradient(135deg,#F0C040,#C9A84C,#7A5F25)",
            WebkitBackgroundClip:"text",WebkitTextFillColor:"transparent",backgroundClip:"text"}}>
            GOLD ORACLE
          </span>
          <span style={{fontFamily:"'DM Mono',monospace",fontSize:".58rem",color:"var(--mu)",letterSpacing:".18em"}}>
            XAUUSD AI ANALYZER
          </span>
        </div>
        <div style={{display:"flex",alignItems:"center",gap:".8rem"}}>
          <div style={{display:"flex",alignItems:"center",gap:".4rem",fontFamily:"'DM Mono',monospace",fontSize:".65rem",color:"var(--gr)"}}>
            <span style={{width:7,height:7,borderRadius:"50%",background:"var(--gr)",boxShadow:"0 0 8px var(--gr)",display:"inline-block",animation:"blink 2s infinite"}}></span>
            AI ONLINE
          </div>
          <span style={{fontFamily:"'DM Mono',monospace",fontSize:".72rem",color:"var(--g)",border:"1px solid var(--gd)",padding:".22rem .6rem"}}>
            XAU / USD
          </span>
        </div>
      </header>

      <main style={{position:"relative",zIndex:1,maxWidth:1000,margin:"0 auto",padding:"2rem 1.25rem 4rem"}}>
        {/* Hero */}
        <div style={{textAlign:"center",marginBottom:"2.5rem"}}>
          <p style={{fontFamily:"'DM Mono',monospace",fontSize:".62rem",color:"var(--g)",letterSpacing:".3em",textTransform:"uppercase",marginBottom:".6rem"}}>
            Powered by Claude AI
          </p>
          <h1 style={{fontFamily:"'Bebas Neue',sans-serif",fontSize:"clamp(2rem,5vw,3.8rem)",letterSpacing:".06em",lineHeight:1,marginBottom:".7rem"}}>
            チャートを読む、
            <span style={{background:"linear-gradient(135deg,#F0C040,#C9A84C)",WebkitBackgroundClip:"text",WebkitTextFillColor:"transparent",backgroundClip:"text"}}>
              AIが語る。
            </span>
          </h1>
          <p style={{color:"var(--mu)",fontSize:".85rem",fontWeight:300,lineHeight:1.75,maxWidth:480,margin:"0 auto"}}>
            XAUUSDのチャート画像をアップロードして設定を選ぶだけ。AIが即座に分析しエントリー・利確・損切りを提示します。
          </p>
        </div>

        {/* Upload */}
        <div
          onClick={() => fileRef.current.click()}
          onDragOver={e=>{e.preventDefault();setDrag(true);}}
          onDragLeave={()=>setDrag(false)}
          onDrop={e=>{e.preventDefault();setDrag(false);handleFile(e.dataTransfer.files[0]);}}
          style={{
            border:`1.5px dashed ${drag?"var(--g)":"var(--gd)"}`,
            background:drag?"rgba(201,168,76,.06)":"var(--pn)",
            padding:imgSrc?0:"2.5rem 1.5rem",
            textAlign:"center",cursor:"pointer",
            transition:"all .3s",marginBottom:"1.2rem",
            position:"relative",overflow:"hidden",
          }}
        >
          <input ref={fileRef} type="file" accept="image/*" style={{display:"none"}} onChange={e=>handleFile(e.target.files[0])} />
          {imgSrc
            ? <img src={imgSrc} alt="chart" style={{width:"100%",maxHeight:420,objectFit:"contain",padding:".75rem",display:"block"}} />
            : <>
                <div style={{fontSize:"2.5rem",marginBottom:"1rem",opacity:.6}}>📊</div>
                <p style={{fontFamily:"'DM Mono',monospace",fontSize:".82rem",color:"var(--tx)",letterSpacing:".08em",marginBottom:".4rem"}}>
                  チャート画像をドロップ または クリックして選択
                </p>
                <p style={{fontSize:".72rem",color:"var(--mu)"}}>PNG / JPG / WebP 対応 — 任意の時間足</p>
              </>
          }
        </div>

        {/* Settings */}
        <div style={{display:"grid",gridTemplateColumns:"repeat(3,1fr)",gap:"1rem",marginBottom:"1.2rem"}}>
          {[[tf,setTf,TF_OPTS,"時間足"],[st,setSt,ST_OPTS,"トレードスタイル"],[rk,setRk,RK_OPTS,"リスク許容度"]].map(([val,set,opts,lbl])=>(
            <div key={lbl} style={{background:"var(--pn)",border:"1px solid var(--br)",padding:"1rem"}}>
              <div style={{fontFamily:"'DM Mono',monospace",fontSize:".6rem",color:"var(--mu)",letterSpacing:".2em",textTransform:"uppercase",marginBottom:".4rem"}}>{lbl}</div>
              <select value={val} onChange={e=>set(e.target.value)}
                style={{width:"100%",background:"var(--pn2)",border:"1px solid var(--br)",color:"var(--tx)",fontFamily:"'DM Mono',monospace",fontSize:".75rem",padding:".45rem",cursor:"pointer",outline:"none"}}>
                {opts.map(([v,l])=><option key={v} value={v}>{l}</option>)}
              </select>
            </div>
          ))}
        </div>

        {/* Analyze button */}
        <button
          disabled={!imgB64 || loading}
          onClick={analyze}
          style={{
            width:"100%",border:"none",
            background:"linear-gradient(135deg,var(--gd),var(--g))",
            color:"#0A0A0B",fontFamily:"'Bebas Neue',sans-serif",
            fontSize:"1.4rem",letterSpacing:".2em",padding:"1rem",
            cursor:(!imgB64||loading)?"not-allowed":"pointer",
            opacity:(!imgB64||loading)?.38:1,
            transition:"all .3s",marginBottom:"2rem",
          }}
        >
          {loading ? "分析中..." : "▶ AIで分析する"}
        </button>

        {/* Error */}
        {error && (
          <div style={{background:"rgba(231,76,60,.1)",border:"1px solid rgba(231,76,60,.3)",padding:"1rem 1.2rem",marginBottom:"1.2rem",fontFamily:"'DM Mono',monospace",fontSize:".78rem",color:"var(--rd)"}}>
            ⚠ {error}
          </div>
        )}

        {/* Loading */}
        {loading && (
          <div style={{background:"var(--pn)",border:"1px solid var(--br)",textAlign:"center",padding:"2.5rem",marginBottom:"1.5rem"}}>
            <p style={{fontFamily:"'DM Mono',monospace",fontSize:".72rem",color:"var(--g)",letterSpacing:".2em",animation:"pulse 1.5s infinite"}}>
              {loadMsg}
            </p>
            <div style={{width:180,height:2,background:"var(--br)",margin:"1.2rem auto .8rem",overflow:"hidden"}}>
              <div style={{height:"100%",background:"linear-gradient(90deg,var(--gd),#F0C040)",animation:"loadbar 2s ease-in-out infinite"}}></div>
            </div>
            <p style={{fontSize:".65rem",color:"var(--mu)",fontFamily:"'DM Mono',monospace"}}>GOLD ORACLE AI — 分析処理中</p>
          </div>
        )}

        {/* Results */}
        {result && (
          <div style={{animation:"fadein .5s ease"}}>
            {/* Header */}
            <div style={{display:"flex",alignItems:"center",justifyContent:"space-between",marginBottom:"1.4rem",paddingBottom:"1rem",borderBottom:"1px solid var(--br)"}}>
              <span style={{fontFamily:"'Bebas Neue',sans-serif",fontSize:"1.5rem",letterSpacing:".1em",color:"var(--g)"}}>分析レポート</span>
              <span style={{fontFamily:"'DM Mono',monospace",fontSize:".62rem",color:"var(--mu)"}}>{fmtTs(result.ts)}</span>
            </div>

            {/* Signal + patterns */}
            <div style={{display:"flex",alignItems:"center",gap:".75rem",flexWrap:"wrap",marginBottom:"1.4rem"}}>
              <span style={{
                display:"inline-flex",alignItems:"center",padding:".38rem .95rem",
                fontFamily:"'Bebas Neue',sans-serif",fontSize:"1.05rem",letterSpacing:".12em",
                background:result.signal==="BUY"?"rgba(46,204,113,.1)":result.signal==="SELL"?"rgba(231,76,60,.1)":"rgba(201,168,76,.1)",
                border:result.signal==="BUY"?"1px solid rgba(46,204,113,.4)":result.signal==="SELL"?"1px solid rgba(231,76,60,.4)":"1px solid var(--gd)",
                color:result.signal==="BUY"?"var(--gr)":result.signal==="SELL"?"var(--rd)":"var(--g)",
              }}>
                {result.signal==="BUY"?"▲ BUY シグナル":result.signal==="SELL"?"▼ SELL シグナル":"◆ 様子見"}
              </span>
              {(result.patterns||[]).map((p,i)=>(
                <span key={i} style={{fontFamily:"'DM Mono',monospace",fontSize:".68rem",color:"var(--g)",border:"1px solid var(--gd)",padding:".22rem .55rem",background:"rgba(201,168,76,.05)"}}>
                  {p}
                </span>
              ))}
            </div>

            {/* Confidence */}
            <div style={{background:"var(--pn)",border:"1px solid var(--br)",padding:"1.1rem 1.4rem",marginBottom:"1.4rem"}}>
              <div style={{display:"flex",justifyContent:"space-between",marginBottom:".6rem"}}>
                <span style={{fontFamily:"'DM Mono',monospace",fontSize:".62rem",color:"var(--mu)",letterSpacing:".18em"}}>AI信頼度スコア</span>
                <span style={{fontFamily:"'DM Mono',monospace",fontSize:".82rem",color:"var(--g)"}}>{result.confidence}%</span>
              </div>
              <div style={{height:4,background:"var(--br)"}}>
                <div style={{height:"100%",background:"linear-gradient(90deg,var(--gd),#F0C040)",width:`${confW}%`,transition:"width 1s ease"}}></div>
              </div>
            </div>

            {/* Price levels */}
            <div style={{display:"grid",gridTemplateColumns:"repeat(3,1fr)",gap:1,background:"var(--br)",marginBottom:"1.4rem"}}>
              {[
                ["エントリー",result.entry,result.entry_note,"var(--g)"],
                ["利確（TP）",result.tp,result.tp_note,"var(--gr)"],
                ["損切り（SL）",result.sl,result.sl_note,"var(--rd)"],
              ].map(([lbl,val,note,col])=>(
                <div key={lbl} style={{background:"var(--pn)",padding:"1.1rem",textAlign:"center"}}>
                  <div style={{fontFamily:"'DM Mono',monospace",fontSize:".62rem",color:"var(--mu)",letterSpacing:".14em",textTransform:"uppercase",marginBottom:".3rem"}}>{lbl}</div>
                  <div style={{fontFamily:"'DM Mono',monospace",fontSize:"1.2rem",fontWeight:500,color:col}}>{val||"—"}</div>
                  <div style={{fontSize:".68rem",color:"var(--mu)",marginTop:".2rem",fontFamily:"'DM Mono',monospace"}}>{note||""}</div>
                </div>
              ))}
            </div>

            {/* Analysis */}
            <div style={{background:"var(--pn)",border:"1px solid var(--br)",borderLeft:"3px solid var(--g)",padding:"1.3rem 1.5rem",marginBottom:"1.4rem"}}>
              <div style={{fontFamily:"'DM Mono',monospace",fontSize:".62rem",color:"var(--g)",letterSpacing:".2em",textTransform:"uppercase",marginBottom:".9rem"}}>◆ AI詳細分析</div>
              <div style={{fontSize:".88rem",color:"var(--tx)",lineHeight:1.85,fontWeight:300}}>{result.analysis||""}</div>
            </div>

            {/* Risk grid */}
            <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:"1rem",marginBottom:"2rem"}}>
              {[
                ["リスクリワード比",result.rr_ratio],
                ["推定ボラティリティ",result.volatility],
                ["トレンド強度",result.trend_strength],
                ["推奨ポジションサイズ",result.position_size],
              ].map(([l,v])=>(
                <div key={l} style={{background:"var(--pn)",border:"1px solid var(--br)",padding:"1rem 1.1rem"}}>
                  <div style={{fontFamily:"'DM Mono',monospace",fontSize:".62rem",color:"var(--mu)",letterSpacing:".12em",marginBottom:".25rem"}}>{l}</div>
                  <div style={{fontFamily:"'DM Mono',monospace",fontSize:".9rem",color:"var(--tx)"}}>{v||"—"}</div>
                </div>
              ))}
            </div>

            <button onClick={()=>{setResult(null);setConfW(0);setImgSrc(null);setImgB64(null);}}
              style={{width:"100%",border:"none",background:"linear-gradient(135deg,var(--gd),var(--g))",color:"#0A0A0B",fontFamily:"'Bebas Neue',sans-serif",fontSize:"1.3rem",letterSpacing:".2em",padding:".95rem",cursor:"pointer",marginBottom:"1.5rem"}}>
              ▶ 新しい分析をする
            </button>

            <div style={{textAlign:"center",fontSize:".7rem",color:"var(--mu)",lineHeight:1.7,padding:"1.2rem",borderTop:"1px solid var(--br)"}}>
              <strong style={{color:"var(--gd)"}}>⚠ 免責事項</strong><br/>
              本ツールはAIによる教育・参考目的の分析であり、投資助言ではありません。<br/>
              FX取引には元本割れのリスクが伴います。実際の取引は自己責任で行ってください。
            </div>
          </div>
        )}
      </main>
    </>
  );
}
