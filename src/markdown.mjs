import fs from 'node:fs';
import path from 'node:path';

export const escapeHtml = s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
// Deliberately limited, readable front matter format: flat key: value fields.
export function readMarkdown(file){
  const text=fs.readFileSync(file,'utf8').replace(/\r\n/g,'\n');
  const match=/^---\n([\s\S]*?)\n---\n?([\s\S]*)$/.exec(text);
  if(!match)throw new Error(file+': Add a --- front matter block at the top.');
  const meta={};
  for(const line of match[1].split('\n')){
    if(!line.trim()||line.trimStart().startsWith('#'))continue;
    const found=/^([A-Za-z][\w-]*):\s*(.*)$/.exec(line);
    if(!found)throw new Error(file+': Invalid front matter: '+line);
    let value=found[2].trim();
    if((value.startsWith('"')&&value.endsWith('"'))||(value.startsWith("'")&&value.endsWith("'")))value=value.slice(1,-1);
    meta[found[1]]=value;
  }
  return {meta,body:match[2].trim(),slug:path.basename(file,'.md')};
}
const allowedUrl=url=>/^(?:https?:\/\/|mailto:|\/[^/]|#)/i.test(url);
function inline(text){
  const tokens=[];
  const save=html=>{tokens.push(html);return '\u0000'+(tokens.length-1)+'\u0000'};
  let t=String(text).replace(/`([^`]+)`/g,(_,code)=>save('<code>'+escapeHtml(code)+'</code>'));
  t=t.replace(/!\[([^\]]*)\]\(([^\s)]+)\)/g,(_,alt,url)=>allowedUrl(url)?save('<img src="'+escapeHtml(url)+'" alt="'+escapeHtml(alt)+'" loading="lazy">'):alt);
  t=t.replace(/\[([^\]]+)\]\(([^\s)]+)\)/g,(_,label,url)=>allowedUrl(url)?save('<a href="'+escapeHtml(url)+'">'+escapeHtml(label)+'</a>'):label);
  t=escapeHtml(t).replace(/\*\*([^*]+)\*\*/g,'<strong>$1</strong>').replace(/\*([^*]+)\*/g,'<em>$1</em>');
  return t.replace(/\u0000(\d+)\u0000/g,(_,i)=>tokens[Number(i)]);
}
export function renderMarkdown(body) {
  const lines=body.split('\n'),out=[];
  let paragraph=[],list=null,listLines=[];
  const flushP=()=>{if(paragraph.length){out.push('<p>'+inline(paragraph.join(' '))+'</p>');paragraph=[];}};
  const flushL=()=>{if(list){out.push('<'+list+'>'+listLines.map(x=>'<li>'+inline(x)+'</li>').join('')+'</'+list+'>');list=null;listLines=[];}};
  for(let i=0;i<lines.length;i++){
    const line=lines[i];
    if(/^\s*```/.test(line)){
      flushP();flushL();let code=[];while(++i<lines.length&&!/^\s*```/.test(lines[i]))code.push(lines[i]);out.push('<pre><code>'+escapeHtml(code.join('\n'))+'</code></pre>');continue;
    }
    if(!line.trim()){flushP();flushL();continue;}
    const heading=/^(#{1,6})\s+(.+)$/.exec(line);
    if(heading){flushP();flushL();const n=Math.min(6,heading[1].length+1);out.push('<h'+n+'>'+inline(heading[2])+'</h'+n+'>');continue;}
    const item=/^\s*(?:([-*+])|(\d+)\.)\s+(.+)$/.exec(line);
    if(item){flushP();const kind=item[2]?'ol':'ul';if(list!==kind)flushL();list=kind;listLines.push(item[3]);continue;}
    if(/^>\s?/.test(line)){flushP();flushL();let quote=[line.replace(/^>\s?/,'')];while(i+1<lines.length&&/^>\s?/.test(lines[i+1]))quote.push(lines[++i].replace(/^>\s?/,''));out.push('<blockquote>'+inline(quote.join(' '))+'</blockquote>');continue;}
    if(/^\s*---\s*$/.test(line)){flushP();flushL();out.push('<hr>');continue;}
    flushL();paragraph.push(line.trim());
  }
  flushP();flushL();return out.join('\n');
}
function entries(dir){return fs.readdirSync(dir).filter(f=>f.endsWith('.md')).sort().map(f=>readMarkdown(path.join(dir,f)));}
function required(entry,fields){for(const k of fields)if(!entry.meta[k])throw new Error(entry.slug+': missing '+k);}
function displayDate(s){return new Intl.DateTimeFormat('en-GB',{day:'numeric',month:'long',year:'numeric',timeZone:'UTC'}).format(new Date(s+'T12:00:00Z'));}
export function loadContent({production=false}={}) {
  const allPosts=entries('content/posts').map(e=>{
    required(e,['title','date','category']);
    const m=e.meta, date=m.date;
    if(!/^\d{4}-\d{2}-\d{2}$/.test(date)||Number.isNaN(new Date(date+'T12:00:00Z').getTime()))throw new Error(e.slug+': Date must be YYYY-MM-DD.');
    const words=e.body.trim().split(/\s+/).filter(Boolean).length;
    if(!['Books','Technology','Society & Policy','Miscellaneous'].includes(m.category))throw new Error(e.slug+': invalid category');
    return {...m,slug:e.slug,displayDate:displayDate(date),readingTime:Math.max(1,Math.ceil(words/210))+' min read',draft:m.draft==='true',bodyHtml:renderMarkdown(e.body),excerpt:m.excerpt||e.body.split('\n\n')[0].slice(0,180),image:m.image||null,imageAlt:m.imageAlt||'Editorial photograph',book:m.bookTitle&&m.bookAuthor?{title:m.bookTitle,author:m.bookAuthor,genre:m.bookGenre||'Book'}:null};
  }).sort((a,b)=>b.date.localeCompare(a.date));
  const posts=allPosts.filter(p=>!production||!p.draft);
  const books=entries('content/books').map(e=>{
    required(e,['title','author','status']);
    if(!['Reading','Finished','Want to read'].includes(e.meta.status))throw new Error(e.slug+': invalid reading status.');
    return {...e.meta,slug:e.slug,note:e.body,review:posts.find(p=>p.slug===e.meta.review)?.slug||null,genre:e.meta.genre||'Book'};
  });
  // A review with book metadata automatically creates a finished-book entry
  // unless a separate book file defines its status or notes.
  for(const p of posts){
    if(p.book&&!books.some(b=>b.title.toLowerCase()===p.book.title.toLowerCase()&&b.author.toLowerCase()===p.book.author.toLowerCase())){
      books.push({...p.book,slug:p.slug,status:'Finished',note:p.excerpt,review:p.slug});
    }
  }
  return {posts,books};
}
