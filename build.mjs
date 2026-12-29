import fs from 'node:fs';
import path from 'node:path';
import { profile, projects } from './src/content.mjs';
import {loadContent} from './src/markdown.mjs';
const production=process.argv.includes('--production');
const {posts,books}=loadContent({production});

const dist = path.resolve('dist');
const siteOrigin=(process.env.SITE_URL||'https://n-t-raghava.github.io').replace(/\/$/,'');
const base=(process.env.SITE_BASE||'').replace(/\/$/,'');
const prefixLinks=html=>html.replace(/(href|src)="(\/(?!\/)[^"]*)"/g,(_,attr,url)=>attr+'="'+base+url+'"');
fs.rmSync(dist, { recursive: true, force: true });
fs.mkdirSync(dist, { recursive: true });
fs.cpSync('src/assets',path.join(dist,'assets'),{recursive:true});
for (const f of ['styles.css','client.js']) fs.copyFileSync('src/'+f,path.join(dist,f));

const safe = s => String(s ?? '').replace(/[&<>"']/g, x => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[x]));
const links = [
  ['GitHub',profile.github],
  ['LinkedIn',profile.linkedin],
  ['Email',profile.email ? 'mailto:'+profile.email : null],
  ['Résumé',profile.resume]
].filter(([,url])=>url);
const ext = (title,url,cls='')=>'<a class="'+cls+'" href="'+safe(url)+'" target="_blank" rel="noopener noreferrer">'+safe(title)+'</a>';
const tag = t=>'<span class="tag">'+safe(t)+'</span>';
const nav = active => '<header class="header"><div class="shell header-inner"><a class="brand" href="/" aria-label="Tanmai Raghava, home">tr<span>.</span></a><nav aria-label="Main navigation">'+[['Home','/'],['Work','/work/'],['Writing','/writing/'],['About','/about/']].map(([label,url])=>'<a href="'+url+'" '+(active===label?'aria-current="page"':'')+'>'+label+'</a>').join('')+'</nav><button class="theme-toggle" type="button" aria-label="Switch to dark mode"><span aria-hidden="true" class="theme-icon">◐</span><span class="theme-label">Dark</span></button></div></header>';
const footer = () => '<footer class="shell footer"><div><a class="brand" href="/">tr<span>.</span></a></div><div class="footer-right"><div class="footer-links">'+links.map(([t,u])=>ext(t,u)).join('')+'</div><span class="mono">© '+new Date().getFullYear()+' Tanmai Raghava</span></div></footer>';
function layout(title,active,body,description="Personal portfolio and writing by Tanmai Raghava.") {
  return '<!doctype html><html lang="en" data-theme="light"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="description" content="'+safe(description)+'"><meta name="theme-color" content="#fafafa"><meta property="og:title" content="'+safe(title)+'"><meta property="og:description" content="'+safe(description)+'"><title>'+safe(title)+'</title><link rel="icon" href="/assets/favicon.svg" type="image/svg+xml"><link rel="alternate" type="application/rss+xml" title="Notes in the Margins" href="/rss.xml"><link rel="stylesheet" href="/styles.css"><script>try {const t=localStorage.getItem("tr-theme");if(t==="dark"||t==="light")document.documentElement.dataset.theme=t;}catch(e){}</script><script defer src="/client.js"></script></head><body data-section="'+active.toLowerCase()+'"><a class="skip" href="#main">Skip to content</a>'+nav(active)+'<main id="main">'+body+'</main>'+footer()+'</body></html>';
}
function write(route,title,active,body,description) {
  const dir=path.join(dist,route);
  fs.mkdirSync(dir,{recursive:true});
  fs.writeFileSync(path.join(dir,'index.html'),prefixLinks(layout(title,active,body,description)));
}
const projectRow = p => '<a class="project-row" data-filter-item data-group="'+safe(p.kind)+'" data-search="'+safe([p.title,p.intro,...p.tags].join(' '))+'" href="/work/'+p.slug+'/"><div class="project-type mono">'+safe(p.kind)+'</div><div class="project-info"><h3>'+safe(p.title)+'</h3><p>'+safe(p.intro)+'</p></div><div class="project-tags">'+p.tags.map(tag).join('')+'</div><span class="project-detail" aria-hidden="true">View project</span></a>';
const featuredPost = p => p?'<a class="feature-post'+(p.image?'':' text-only')+'" href="/writing/'+p.slug+'/">'+(p.image?'<div class="feature-image"><img src="'+safe(p.image)+'" alt="'+safe(p.imageAlt)+'"></div>':'')+'<div class="feature-copy"><div class="eyebrow">'+safe(p.category)+' · '+safe(p.readingTime)+(p.draft?' · Draft':'')+'</div><h3>'+safe(p.title)+'</h3><p>'+safe(p.excerpt)+'</p><span class="text-link">Read article</span></div></a>':'<div class="empty-writing"><p>New writing will appear here as I publish it.</p><a class="text-link" href="/bookshelf/">Explore the bookshelf</a></div>';
const pageTitle = (overline,title,desc,extra='')=>'<section class="page-intro shell"><div class="eyebrow">'+safe(overline)+'</div><div class="page-heading"><h1>'+safe(title)+'</h1>'+extra+'</div><p>'+safe(desc)+'</p></section>';
const filterButtons = (groups, label)=>'<div role="group" aria-label="'+safe(label)+'" class="filter-tabs">'+groups.map((g,i)=>'<button type="button" class="filter-tab" data-filter="'+safe(g)+'" aria-pressed="'+(i===0)+'">'+safe(g)+'</button>').join('')+'</div>';
const searchInput = placeholder=>'<label class="search-field"><span class="search-icon" aria-hidden="true"></span><span class="sr-only">Search</span><input type="search" placeholder="'+safe(placeholder)+'" data-search-input></label>';

write('', 'Tanmai Raghava — Portfolio & Writing','Home',
  '<section class="hero shell"><div class="hero-content"><div class="hero-meta"><span class="mini-square"></span><span class="mono">COMPUTER SCIENCE · IIT KHARAGPUR</span></div><h1>Tanmai<br>Raghava<span>.</span></h1><p>'+safe(profile.bio)+'</p><div class="hero-actions"><a class="button primary" href="/work/">Explore my work</a><a class="button secondary" href="/writing/">Read my writing</a></div></div><aside class="hero-aside"><div class="identity-mark" role="img" aria-label="Abstract typographic monogram combining code brackets with the letters tr."><span class="mark-line mark-top"></span><span class="mark-line mark-bottom"></span><span class="mark-edge mark-left"></span><span class="mark-edge mark-right"></span><span class="mark-cross cross-one">+</span><span class="mark-cross cross-two">+</span><div class="mark-core"><span class="mark-brace">{</span><span class="mark-tr">tr<span>.</span></span><span class="mark-brace">}</span></div></div><div class="current-info"><span class="eyebrow">Currently</span><p>Student at IIT Kharagpur</p><p>Incoming AI/ML intern at Fidelity Investments</p></div></aside></section>'+
  '<section class="section shell"><div class="section-heading"><h2>Projects<span>.</span></h2><a class="text-link" href="/work/">All projects</a></div><div class="project-list">'+projects.filter(p=>p.featured).map(projectRow).join('')+'</div></section>'+
  '<section class="section shell writing-home"><div class="section-heading"><h2>From the margins<span>.</span></h2><a class="text-link" href="/writing/">All writing</a></div>'+featuredPost(posts[0])+'</section>'+
  '<section class="shell last-section"><div class="closing"><div><h2>More than code.</h2><p>Books, ideas, and the questions that keep me curious.</p></div><a class="button secondary" href="/about/">A little about me</a></div></section>');

write('work','Work — Tanmai Raghava','Work',
  pageTitle('Portfolio','Work.','A list of projects, experiments and research at the intersection of machine learning, systems and software.')+
  '<section class="shell archive" data-collection><div class="collection-tools">'+filterButtons(['All',...new Set(projects.map(p=>p.kind))],'Filter projects')+searchInput('Search projects')+'</div><div class="project-list" data-results>'+projects.map(projectRow).join('')+'</div><p class="empty-state" data-empty hidden>No projects match your search. Try a different filter.</p></section>',
  'Projects and research from Tanmai Raghava.');

for(const p of projects){
  write('work/'+p.slug,p.title+' — Tanmai Raghava','Work',
    '<article class="shell case-study"><a class="back-link" href="/work/">← All work</a><div class="case-lead"><div class="eyebrow">'+safe(p.kind)+' · '+safe(p.year)+'</div><h1>'+safe(p.title)+'</h1><p>'+safe(p.description)+'</p><div class="case-meta"><div class="project-tags">'+p.tags.map(tag).join('')+'</div>'+(p.link?ext(p.linkLabel,p.link,'button primary'):'')+'</div></div>'+
    (p.metrics.length?'<div class="metrics">'+p.metrics.map(([value,label])=>'<div><strong>'+safe(value)+'</strong><span>'+safe(label)+'</span></div>').join('')+'</div>':'')+
    '<div class="case-body">'+p.sections.map(([title,body])=>'<section><h2>'+safe(title)+'</h2><p>'+safe(body)+'</p></section>').join('')+'</div><div class="article-end"><a class="button secondary" href="/work/">Explore other projects</a></div></article>',p.description);
}

write('writing','Notes in the Margins — Tanmai Raghava','Writing',
  pageTitle('Writing','Notes in the Margins.','Books, ideas, and everything in between.', '<a class="button secondary" href="/bookshelf/">The bookshelf</a>')+
  '<section class="shell archive" data-collection><div class="collection-tools">'+filterButtons(['All','Books','Technology','Society & Policy','Miscellaneous'],'Filter writing')+searchInput('Search writing')+'</div><div data-results class="post-list">'+posts.map((p)=>'<div class="post-item" data-filter-item data-group="'+safe(p.category)+'" data-search="'+safe([p.title,p.excerpt,p.book?.author].join(' '))+'">'+featuredPost(p)+'<div class="post-date mono">'+safe(p.displayDate)+'</div></div>').join('')+'</div><p class="empty-state" data-empty '+(posts.length?'hidden':'')+'>No notes here yet. Explore another category or search term.</p></section>',
  'Book reviews, reflections, essays and notes by Tanmai Raghava.');

for(const p of posts){
  write('writing/'+p.slug,p.title+' — Notes in the Margins','Writing',
    '<div aria-hidden="true" class="reading-progress" id="reading-progress"></div><article class="article shell" data-article><a class="back-link" href="/writing/">← All writing</a><header class="article-lead"><div class="eyebrow">'+safe(p.category)+(p.draft?' · Review draft':'')+'</div><h1>'+safe(p.title)+'</h1><p class="article-deck">'+safe(p.excerpt)+'</p><div class="article-meta"><span>'+safe(p.displayDate)+' · '+safe(p.readingTime)+'</span><span>Tanmai Raghava</span></div></header>' +(p.image?'<img class="article-image" src="'+safe(p.image)+'" alt="'+safe(p.imageAlt)+'">':'')+'<div class="article-text">'+(p.book?'<div class="book-note"><div><span class="eyebrow">The book</span><h2>'+safe(p.book.title)+'</h2><p>'+safe(p.book.author)+' · '+safe(p.book.genre)+'</p></div><a class="text-link" href="/bookshelf/">Bookshelf</a></div>':'')+(p.draft?'<p class="draft-note">Draft — not part of the public build.</p>':'')+p.bodyHtml+'<div class="article-end"><a class="button secondary" href="/writing/">Back to writing</a><button type="button" class="button secondary" data-copy-link>Copy article link</button><span data-copy-status class="sr-only" aria-live="polite"></span></div></div></article>',p.excerpt);
}

write('bookshelf','The Bookshelf — Tanmai Raghava','Writing',
  pageTitle('Reading','The bookshelf.','A growing record of my reading journey.', '<a class="button secondary" href="/writing/">Writing archive</a>')+
  '<section class="shell archive" data-collection><div class="collection-tools">'+filterButtons(['All','Reading','Finished','Want to read'],'Filter books')+searchInput('Search books')+'</div><div class="books-grid" data-results>'+books.map(b=>'<div class="book-entry" data-filter-item data-group="'+safe(b.status)+'" data-search="'+safe([b.title,b.author,b.genre].join(' '))+'"><div class="book-cover" aria-label="Original typographic book card, not the book cover"><div class="book-cover-top">A READING NOTE</div><div class="book-cover-title">'+safe(b.title)+'</div><div class="book-cover-author">'+safe(b.author)+'</div></div><div class="book-entry-info"><div class="eyebrow">'+safe(b.status)+' · '+safe(b.genre)+'</div><h2>'+safe(b.title)+'</h2><p class="book-author">'+safe(b.author)+'</p><p>'+safe(b.note)+'</p>'+(b.review?'<a class="text-link" href="/writing/'+b.review+'/">Read my notes</a>':'')+'</div></div>').join('')+'</div><p class="empty-state" data-empty hidden>No books in this view yet.</p></section>',
  'A personal reading shelf and book notes.');

write('about','About — Tanmai Raghava','About',
  pageTitle('About','A little about me.','A student, builder, and a casual reader.')+
  '<section class="shell about-grid"><div class="about-main"><h2>Hi, I’m Tanmai.</h2><p>A Computer Science major at IIT Kharagpur, where much of my curiosity revolves around machine learning, the engineering behind Autonomous AI systems, and building software. I enjoy understanding how things work beneath the abstractions, experimenting with ideas.</p><p>My interests span Applied Machine Learning, Artificial Intelligence, and Systems Engineering. I find the process of building something just as interesting as understanding why it works, or, more often than I’d like to admit, why it doesn’t.</p><h2>Beyond the screen</h2><p>Building stuff is only one part of what I find interesting. I’m also a casual reader, from classics to modern literature, fiction to non-fiction, cosy reads to thrillers. Somehow, I end up liking almost everything I read. Either I have no standards, or I’m exceptionally good at picking books. I prefer to believe the latter.</p> <p>But a good thriller? Anything that keeps me on the edge of my seat and makes me question every character’s existence has my undivided attention. And yes, I blog. Not to influence anyone or impart wisdom, but to put my thoughts out there.</p><p>This little corner of the internet is where it all comes together, a home for the things I build, the books I read, and the thoughts I think are worth keeping.</p><a class="text-link" href="/writing/">Read my writing</a></div><aside class="about-aside"><div class="about-mark">tr<span>.</span></div><div class="aside-block"><h3>Currently</h3><p>Computer Science & Engineering<br>IIT Kharagpur</p><p>Incoming AI/ML intern<br>Fidelity Investments</p></div><div class="aside-block"><h3>Interests</h3><div class="project-tags">'+['AI & ML','Systems','Books','Public policy','Open source'].map(tag).join('')+'</div></div><div class="aside-block"><h3>Find me online</h3><div class="about-links">'+links.map(([t,u])=>ext(t,u)).join('')+'</div></div></aside></section>',
  'About Tanmai Raghava, Computer Science student at IIT Kharagpur.');

fs.writeFileSync(path.join(dist,'404.html'),prefixLinks(layout('Page not found — Tanmai Raghava','', '<section class="page-intro shell"><div class="eyebrow">404</div><h1>Page not found.</h1><p>That page may have moved.</p><a class="button primary" href="/">Go home</a></section>')));
// Publish only approved articles to the RSS feed.
const approved=posts.filter(p=>!p.draft);
fs.writeFileSync(path.join(dist,'rss.xml'),'<?xml version="1.0" encoding="UTF-8"?><rss version="2.0"><channel><title>Notes in the Margins</title><link>'+safe(siteOrigin+'/writing/')+'</link><description>Books, ideas, and everything in between.</description>'+approved.map(p=>'<item><title>'+safe(p.title)+'</title><link>'+safe(siteOrigin+'/writing/'+p.slug+'/')+'</link><guid>'+safe(siteOrigin+'/writing/'+p.slug+'/')+'</guid><description>'+safe(p.excerpt)+'</description><pubDate>'+new Date(p.date+'T12:00:00Z').toUTCString()+'</pubDate></item>').join('')+'</channel></rss>');
fs.writeFileSync(path.join(dist,'.nojekyll'),'');
console.log('Built', projects.length, 'project pages,', posts.length, 'article(s), and 5 primary pages.');
