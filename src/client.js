(() => {
  const root=document.documentElement;
  const theme=document.querySelector('.theme-toggle');
  const updateTheme=()=>{
    const dark=root.dataset.theme==='dark';
    if(theme){
      theme.setAttribute('aria-label', dark?'Switch to light mode':'Switch to dark mode');
      theme.querySelector('.theme-label').textContent=dark?'Light':'Dark';
      theme.querySelector('.theme-icon').textContent=dark?'☀':'◐';
    }
    document.querySelector('meta[name="theme-color"]')?.setAttribute('content',dark?'#151515':'#fafafa');
  };
  updateTheme();
  theme?.addEventListener('click',()=>{
    root.dataset.theme=root.dataset.theme==='dark'?'light':'dark';
    try{localStorage.setItem('tr-theme',root.dataset.theme)}catch{}
    updateTheme();
  });
  document.querySelectorAll('[data-collection]').forEach(collection=>{
    const tabs=[...collection.querySelectorAll('[data-filter]')];
    const items=[...collection.querySelectorAll('[data-filter-item]')];
    const input=collection.querySelector('[data-search-input]');
    const empty=collection.querySelector('[data-empty]');
    let group='All';
    const apply=()=>{
      const q=(input?.value||'').toLowerCase().trim();
      let count=0;
      items.forEach(el=>{
        const found=(group==='All'||el.dataset.group===group)&&el.dataset.search.toLowerCase().includes(q);
        el.hidden=!found;
        if(found)count++;
      });
      if(empty)empty.hidden=count!==0;
    };
    tabs.forEach(tab=>tab.addEventListener('click',()=>{
      group=tab.dataset.filter;
      tabs.forEach(t=>t.setAttribute('aria-pressed',String(t===tab)));
      apply();
    }));
    input?.addEventListener('input',apply);
  });
  const copy=document.querySelector('[data-copy-link]');
  copy?.addEventListener('click',async()=>{
    try{
      await navigator.clipboard.writeText(location.href);
      copy.textContent='Link copied';
      document.querySelector('[data-copy-status]').textContent='Article link copied.';
      window.setTimeout(()=>copy.textContent='Copy article link',2000);
    }catch{
      document.querySelector('[data-copy-status]').textContent='Could not copy link. Copy the address from your browser.';
      copy.textContent='Copy from address bar';
    }
  });
  const progress=document.querySelector('#reading-progress');
  const article=document.querySelector('[data-article]');
  if(progress&&article){
    const draw=()=>{
      const max=article.offsetTop+article.offsetHeight-innerHeight;
      const ratio=max>0?Math.min(Math.max(scrollY/max,0),1):1;
      progress.style.transform='scaleX('+ratio+')';
    };
    addEventListener('scroll',draw,{passive:true});
    addEventListener('resize',draw);
    draw();
  }
})();
