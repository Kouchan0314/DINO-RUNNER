// Node 24+, no external dependencies. Serve only the game assets and public Firebase web config.
import { createServer } from 'node:http';
import { readFileSync } from 'node:fs';
import { randomBytes } from 'node:crypto';
import { DatabaseSync } from 'node:sqlite';

const assets = new Map([
  ['/', ['index.html', 'text/html']],
  ['/index.html', ['index.html', 'text/html']],
  ['/style.css', ['style.css', 'text/css']],
  ['/game.js', ['game.js', 'text/javascript']],
  ["/firebase-config.json", ["firebase-config.json", "application/json"]],
  ["/firebase-leaderboard.js", ["firebase-leaderboard.js", "text/javascript"]],
]);
const db = new DatabaseSync(process.env.DINO_DB || 'scores.sqlite');
db.exec(`CREATE TABLE IF NOT EXISTS scores (
  id INTEGER PRIMARY KEY, mode TEXT, difficulty TEXT, player TEXT, score INTEGER
);
CREATE INDEX IF NOT EXISTS leaderboard ON scores(mode, difficulty, score DESC, id);`);
const top = db.prepare(`SELECT player, score FROM scores WHERE mode=? AND difficulty=?
  ORDER BY score DESC,id LIMIT 10`);
const add = db.prepare('INSERT INTO scores(mode,difficulty,player,score) VALUES (?,?,?,?)');
const trim = db.prepare(`DELETE FROM scores WHERE mode=? AND difficulty=? AND id NOT IN
  (SELECT id FROM scores WHERE mode=? AND difficulty=? ORDER BY score DESC,id LIMIT 100)`);
const recent = new Map();
setInterval(() => recent.clear(), 60000).unref();
const server = createServer(async (req,res) => {
  res.setHeader('Cache-Control','no-store');
  res.setHeader('X-Content-Type-Options','nosniff');
  const reply = (status,data={}) => {
    res.writeHead(status,{'Content-Type':'application/json'});
    res.end(JSON.stringify(data));
  };
  try {
    const url = new URL(req.url,'http://localhost');
    const asset=assets.get(url.pathname);
    if(asset && req.method==='GET'){
      const content=readFileSync(new URL(asset[0],import.meta.url));
      res.writeHead(200,{'Content-Type':asset[1]+'; charset=utf-8'});
      return res.end(content);
    }
    if(url.pathname!=='/api/scores')return reply(404);
    let data;
    if(req.method==='GET') {
      data=Object.fromEntries(url.searchParams);
    } else if(req.method==='POST'){
      if(req.headers['content-type']?.split(';')[0]!=='application/json')return reply(415);
      if(req.headers['sec-fetch-site']==='cross-site')return reply(403);
      const address=req.socket.remoteAddress;
      const count=(recent.get(address)||0)+1;
      if(count>30)return reply(429);
      recent.set(address,count);
      let body='';
      for await(const part of req){
        body+=part;
        if(body.length>512)return reply(413);
      }
      try{data=JSON.parse(body);}catch{return reply(400);}
    } else return reply(405);
    const {mode,difficulty,score}=data||{};
    if(!['classic','survival','time','boss'].includes(mode) ||
       !['easy','normal','hard'].includes(difficulty))return reply(400);
    if(req.method==='GET')return reply(200,top.all(mode,difficulty));
    if(!Number.isSafeInteger(score)||score<1||score>(mode==='time'?433:999999))return reply(400);
    if(data.name && (typeof data.name!=='string' || !/^[A-Za-z0-9ぁ-ゖァ-ヺー々一-鿿_-]{1,12}$/.test(data.name)))return reply(400);
    const player=data.name||'DINO-'+randomBytes(3).toString('hex').toUpperCase();
    add.run(mode,difficulty,player,score);
    trim.run(mode,difficulty,mode,difficulty);
    reply(201,{player});
  } catch(error) {
    console.error(error.message);
    reply(500);
  }
});
server.listen(Number(process.env.PORT||3100),process.env.HOST||'127.0.0.1',()=>{
  console.log('DINO RUNNER listening on port',server.address().port);
});
