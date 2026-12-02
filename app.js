const $ = (id) => document.getElementById(id);
let candles = [];
let log = [];

function makeData() {
  const start = 1.0820 + Math.random() * 0.02;
  let p = start;
  candles = [];
  for (let i = 0; i < 70; i++) {
    const drift = (Math.random() - 0.49) * 0.0012;
    p += drift;
    candles.push(p);
  }
  render();
}

function ema(values, period) {
  const k = 2 / (period + 1);
  let result = values[0];
  for (let i = 1; i < values.length; i++) result = values[i] * k + result * (1-k);
  return result;
}

function rsi(values, period=14) {
  let gains=0, losses=0;
  for(let i=values.length-period;i<values.length;i++){
    const d=values[i]-values[i-1];
    if(d>0) gains+=d; else losses-=d;
  }
  if(losses===0) return 100;
  const rs=(gains/period)/(losses/period);
  return 100-(100/(1+rs));
}

function renderChart(e) {
  const canvas=$("chart"), ctx=canvas.getContext("2d");
  const dpr=window.devicePixelRatio||1, w=canvas.clientWidth, h=250;
  canvas.width=w*dpr; canvas.height=h*dpr; ctx.scale(dpr,dpr);
  ctx.clearRect(0,0,w,h);
  const min=Math.min(...candles)-0.0005, max=Math.max(...candles)+0.0005;
  const y=v=>h-12-((v-min)/(max-min))*(h-24);
  ctx.strokeStyle="#26334d";ctx.lineWidth=1;
  for(let i=0;i<5;i++){let yy=12+i*(h-24)/4;ctx.beginPath();ctx.moveTo(0,yy);ctx.lineTo(w,yy);ctx.stroke();}
  const vals=[]; let prev=candles[0], k=2/10;
  candles.forEach((v,i)=>{prev=i===0?v:v*k+prev*(1-k);vals.push(prev)});
  ctx.beginPath();ctx.strokeStyle="#fbbf24";ctx.lineWidth=1.8;
  vals.forEach((v,i)=>{let x=i*(w/(vals.length-1));i?ctx.lineTo(x,y(v)):ctx.moveTo(x,y(v))});ctx.stroke();
  ctx.beginPath();ctx.strokeStyle="#60a5fa";ctx.lineWidth=2.4;
  candles.forEach((v,i)=>{let x=i*(w/(candles.length-1));i?ctx.lineTo(x,y(v)):ctx.moveTo(x,y(v))});ctx.stroke();
  ctx.fillStyle="#94a3b8";ctx.font="10px system-ui";ctx.fillText(max.toFixed(5),4,10);ctx.fillText(min.toFixed(5),4,h-2);
}

function render() {
  if(!candles.length) return;
  const current=candles[candles.length-1], e=ema(candles.slice(-20),9), rv=rsi(candles);
  const trend=current>e?"Uptrend":current<e?"Downtrend":"Sideways";
  let signal="WAIT", cls="neutral", why="The practice indicators are mixed. Learn to wait when there is no clear setup.";
  if(rv<35 && current>e){signal="BUY SETUP (DEMO)";cls="up";why="Example only: RSI is low and price is above EMA. This is not a reliable prediction."}
  else if(rv>65 && current<e){signal="SELL SETUP (DEMO)";cls="down";why="Example only: RSI is high and price is below EMA. This is not a reliable prediction."}
  $("price").textContent=current.toFixed(5);
  $("signal").textContent=signal;$("signal").className="signal "+cls;
  $("explain").textContent=why;$("rsi").textContent=rv.toFixed(1);$("ema").textContent=e.toFixed(5);$("trend").textContent=trend;
  renderChart();
  const time=new Date().toLocaleTimeString();
  log.unshift({time,asset:$("asset").value,rsi:rv.toFixed(1),trend,signal});
  log=log.slice(0,8);renderLog();
}
function renderLog(){
  $("history").innerHTML=log.length?log.map(x=>`<tr><td>${x.time}</td><td>${x.asset}</td><td>${x.rsi}</td><td>${x.trend}</td><td>${x.signal}</td></tr>`).join(""):'<tr><td colspan="5" class="empty">No readings yet.</td></tr>';
}
$("refresh").addEventListener("click",makeData);
$("clear").addEventListener("click",()=>{log=[];renderLog()});
window.addEventListener("resize",()=>{if(candles.length)renderChart()});
makeData();
