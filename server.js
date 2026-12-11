const express = require("express");
const helmet = require("helmet");
const fs = require("fs");
const path = require("path");
const crypto = require("crypto");

const app = express();
app.use(helmet({ contentSecurityPolicy: false }));
app.use(express.json({ limit: "20kb" }));
app.use(express.static(path.join(__dirname, "public")));
const PORT = process.env.PORT || 3000;
const SECRET = process.env.SESSION_SECRET || crypto.randomBytes(32).toString("hex");
const DB = process.env.DATA_FILE || "/tmp/goldstar-users.json";
const ADMIN_USER = process.env.ADMIN_USERNAME || "goldadmin";
const ADMIN_PASS = process.env.ADMIN_PASSWORD || "";

function load() {
  try { return JSON.parse(fs.readFileSync(DB, "utf8")); }
  catch { return { users: {}, sessions: {} }; }
}
let store = load();
function save() {
  const tmp = DB + ".tmp";
  fs.writeFileSync(tmp, JSON.stringify(store));
  fs.renameSync(tmp, DB);
}
function token(payload) {
  const body = Buffer.from(JSON.stringify(payload)).toString("base64url");
  const sig = crypto.createHmac("sha256", SECRET).update(body).digest("base64url");
  return body + "." + sig;
}
function readToken(value) {
  if (!value) return null;
  const [body, sig] = value.split(".");
  if (!body || !sig) return null;
  const expected = crypto.createHmac("sha256", SECRET).update(body).digest();
  let actual;
  try { actual = Buffer.from(sig, "base64url"); } catch { return null; }
  if (actual.length !== expected.length || !crypto.timingSafeEqual(actual, expected)) return null;
  try {
    const data = JSON.parse(Buffer.from(body, "base64url").toString());
    return data.exp > Date.now() ? data : null;
  } catch { return null; }
}
function auth(req, res, next) {
  const cookie = (req.headers.cookie || "").split(";").map(x => x.trim()).find(x => x.startsWith("gs_session="));
  const data = readToken(cookie && decodeURIComponent(cookie.slice(11)));
  const user = data && store.users[data.u];
  if (!user) return res.status(401).json({ error: "Oturum açmalısın." });
  req.user = user; req.username = data.u; next();
}
function hashPassword(password, salt = crypto.randomBytes(16).toString("hex")) {
  const hash = crypto.scryptSync(password, salt, 64).toString("hex");
  return { salt, hash };
}
function validPassword(password, record) {
  const hash = crypto.scryptSync(password, record.salt, 64);
  return crypto.timingSafeEqual(hash, Buffer.from(record.hash, "hex"));
}
const symbols = ["👑","💎","⚡","🔱","🐉","🦅","🌌","🛡️","WILD","2X","3X","5X","⭐"];
const weights = [15,14,13,12,10,9,8,7,5,3,2,1,1];
function pick() {
  const n = crypto.randomInt(100);
  let sum = 0;
  for (let i=0;i<weights.length;i++) { sum += weights[i]; if (n < sum) return symbols[i]; }
  return symbols[0];
}
function multiplier(n) {
  if (n >= 30) return 12;
  if (n >= 25) return 10;
  if (n >= 20) return 8;
  if (n >= 16) return 6;
  if (n >= 14) return 4;
  if (n >= 12) return 3;
  if (n >= 10) return 2;
  if (n >= 8) return 1;
  return 0;
}
function makeGrid() { return Array.from({length:6}, () => Array.from({length:8}, pick)); }
function rollCascadeMultiplier() {
  // Small, controlled cascade boost: most cascades are 1x, occasional 2x.
  return crypto.randomInt(100) < 18 ? 2 : 1;
}
// 2X, 3X and 5X symbols now actively boost the current cascade.
// Multiple boost symbols combine additively, capped to keep rewards bounded.
function gridBoostMultiplier(grid) {
  const values = { "2X": 2, "3X": 3, "5X": 5 };
  const bonus = grid.flat().reduce((sum, symbol) => sum + (values[symbol] ? values[symbol] - 1 : 0), 0);
  return Math.min(2, 1 + bonus);
}
function clusters(grid) {
  const found=[], claimedWild=new Set();
  const regular=symbols.filter(s=>!["WILD","2X","3X","5X","⭐"].includes(s));
  for(const sym of regular){
    const cells=[], wildCells=[];
    for(let r=0;r<6;r++) for(let c=0;c<8;c++){
      if(grid[r][c]===sym) cells.push([r,c]);
      else if(grid[r][c]==="WILD" && !claimedWild.has(r+","+c)) wildCells.push([r,c]);
    }
    const needed=Math.max(0,8-cells.length);
    if(cells.length+Math.min(needed,wildCells.length)>=8){
      const usedWild=wildCells.slice(0,needed);
      usedWild.forEach(([r,c])=>claimedWild.add(r+","+c));
      const all=cells.concat(usedWild);
      found.push({symbol:sym,cells:all,count:all.length});
    }
  }
  return found;
}
function drop(grid, removed) {
  const set=new Set(removed.flatMap(x=>x.cells.map(([r,c])=>r+","+c)));
  for(let c=0;c<8;c++){
    const keep=[]; for(let r=5;r>=0;r--) if(!set.has(r+","+c)) keep.push(grid[r][c]);
    for(let r=5;r>=0;r--) grid[r][c]=keep[5-r] || pick();
  }
}
app.post("/api/register", (req,res)=>{
  const username=String(req.body.username||"").trim().toLowerCase();
  const password=String(req.body.password||"");
  if(!/^[a-z0-9_]{3,18}$/.test(username)) return res.status(400).json({error:"Kullanıcı adı 3-18 karakter; harf, rakam ve _ kullan."});
  if(username===ADMIN_USER) return res.status(403).json({error:"Bu kullanıcı adı ayrıcalıklıdır."});
  if(password.length<6||password.length>72) return res.status(400).json({error:"Şifre en az 6 karakter olmalı."});
  if(store.users[username]) return res.status(409).json({error:"Bu kullanıcı adı alınmış."});
  store.users[username]={...hashPassword(password),balance:1000,freeSpins:0,createdAt:Date.now()};
  save(); res.cookie("gs_session",token({u:username,exp:Date.now()+7*86400000}),{httpOnly:true,sameSite:"strict",secure:process.env.NODE_ENV==="production",maxAge:7*86400000});
  res.json({username,balance:1000,freeSpins:0});
});
app.post("/api/login",(req,res)=>{
  const username=String(req.body.username||"").trim().toLowerCase(), password=String(req.body.password||"");
  let user=store.users[username];
  const isAdmin=!!(ADMIN_PASS && username===ADMIN_USER && password===ADMIN_PASS);
  if(isAdmin && !user){user={...hashPassword(ADMIN_PASS),balance:0,freeSpins:0,createdAt:Date.now()};store.users[username]=user;save();}
  if(!isAdmin && (!user||!validPassword(password,user))) return res.status(401).json({error:"Kullanıcı adı veya şifre hatalı."});
  res.cookie("gs_session",token({u:username,exp:Date.now()+7*86400000}),{httpOnly:true,sameSite:"strict",secure:process.env.NODE_ENV==="production",maxAge:7*86400000});
  res.json({username,balance:user.balance,freeSpins:user.freeSpins,admin:isAdmin});
});
app.post("/api/logout",(req,res)=>{res.clearCookie("gs_session");res.json({ok:true});});
app.get("/api/me",auth,(req,res)=>res.json({username:req.username,balance:req.user.balance,freeSpins:req.user.freeSpins,admin:!!ADMIN_PASS && req.username===ADMIN_USER}));
app.post("/api/spin",auth,(req,res)=>{
  const bet=Math.floor(Number(req.body.bet));
  if(!Number.isInteger(bet)||bet<10||bet>5000) return res.status(400).json({error:"Bahis 10-5000 GS arasında olmalı."});
  const free=req.user.freeSpins>0;
  if(!free&&req.user.balance<bet) return res.status(400).json({error:"Yetersiz GS bakiyesi."});
  if(free) req.user.freeSpins--; else req.user.balance-=bet;
  let grid=makeGrid(), total=0, wins=[], cascades=0, frames=[], cascadeMultipliers=[];
  const scatterCount=grid.flat().filter(x=>x==="⭐").length;
  if(scatterCount>=3) req.user.freeSpins+=5;
  const maxSpinWin = bet * 20; // Hard cap: one spin can never pay more than 20x the bet.
  while(cascades<8 && total<maxSpinWin){
    const groups=clusters(grid); if(!groups.length) break;
    const cascadeMultiplier=rollCascadeMultiplier()*gridBoostMultiplier(grid);
    const matches=groups.flatMap(g=>g.cells);
    let cascadeWin=0;
    for(const g of groups){
      const baseMult=multiplier(g.count);
      const requestedPrize=bet*baseMult*cascadeMultiplier;
      const prize=Math.min(requestedPrize, maxSpinWin-total-cascadeWin);
      if(prize<=0) break;
      const mult=prize/bet;
      cascadeWin+=prize;
      wins.push({symbol:g.symbol,count:g.count,multiplier:mult,prize,cascade:cascades+1});
    }
    if(cascadeWin<=0) break;
    total+=cascadeWin;
    const before=grid.map(row=>row.slice());
    drop(grid,groups);
    cascadeMultipliers.push(cascadeMultiplier);
    frames.push({grid:before,nextGrid:grid.map(row=>row.slice()),matches,multiplier:cascadeMultiplier,win:cascadeWin,cascade:cascades+1});
    cascades++;
  }
  req.user.balance+=total; save();
  res.json({grid,frames,cascadeMultipliers,wins,total,balance:req.user.balance,freeSpins:req.user.freeSpins,usedFreeSpin:free,scatterCount,cascades});
});
app.post("/api/admin/credit",auth,(req,res)=>{
  if(!ADMIN_PASS||req.username!==ADMIN_USER) return res.status(403).json({error:"Yetki yok."});
  const target=String(req.body.username||"").trim().toLowerCase(), amount=Math.floor(Number(req.body.amount));
  if(!store.users[target]||!Number.isInteger(amount)||amount<1||amount>1000000) return res.status(400).json({error:"Kullanıcı veya miktar geçersiz."});
  store.users[target].balance+=amount; save(); res.json({username:target,balance:store.users[target].balance});
});
app.get("/health",(req,res)=>res.json({ok:true,app:"GOLD STAR SLOT"}));
app.listen(PORT,"0.0.0.0",()=>console.log("GOLD STAR SLOT listening on "+PORT));
