import fs from 'node:fs';
import path from 'node:path';
import assert from 'node:assert/strict';
const root=path.resolve('dist');
const base=(process.env.SITE_BASE||'').replace(/\/$/,'');
const html=[];
function walk(dir){
  for(const e of fs.readdirSync(dir,{withFileTypes:true})){
    const p=path.join(dir,e.name);
    if(e.isDirectory())walk(p);
    else if(p.endsWith('.html'))html.push(p);
  }
}
walk(root);
for(const file of html){
  const doc=fs.readFileSync(file,'utf8');
  assert.match(doc,/<title>[^<]+<\/title>/);
  assert.equal((doc.match(/<h1>/g)||[]).length,1, file+' should have one H1');
  for(const m of doc.matchAll(/(?:href|src)="(\/(?!\/)[^"]*)"/g)){
    let rel=m[1].split(/[?#]/)[0];
    if(base){assert.ok(rel.startsWith(base+'/'),file+': missing base path '+rel);rel=rel.slice(base.length)}
    const target=path.join(root,rel);
    assert.ok(fs.existsSync(target)&&(fs.statSync(target).isFile()||fs.existsSync(path.join(target,'index.html'))),file+' has broken link '+rel);
  }
}
// Primary routes must exist regardless of how many posts/projects are published.
for(const route of ['index.html','work/index.html','writing/index.html','about/index.html','404.html','rss.xml']){
  assert.ok(fs.existsSync(path.join(root,route)),'Missing required page: '+route);
}
assert.ok(!fs.existsSync(path.join(root,'bookshelf')),'The retired bookshelf page should not be generated.');
console.log('Passed HTML and internal-link checks for '+html.length+' pages.');
