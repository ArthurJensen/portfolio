(()=>{
 const root=document.documentElement;
 function apply(theme){
  root.dataset.theme=theme;
  document.querySelector('meta[name="theme-color"]')?.setAttribute('content',theme==='dark'?'#101115':'#f8f7f2');
  const button=document.querySelector('.theme');
  if(button){
   const label='Switch to '+(theme==='dark'?'light':'dark')+' mode';
   button.title=label;button.setAttribute('aria-label',label);
  }
 }
 function read(){try{return localStorage.getItem('aj-theme')==='light'?'light':'dark'}catch{return 'dark'}}
 apply(read());
 window.addEventListener('pageshow',()=>apply(read()));
 window.addEventListener('storage',e=>{if(e.key==='aj-theme')apply(read())});
 document.addEventListener('DOMContentLoaded',()=>{
  apply(root.dataset.theme);
  document.querySelector('.theme').onclick=()=>{
   const value=root.dataset.theme==='dark'?'light':'dark';
   apply(value);try{localStorage.setItem('aj-theme',value)}catch{}
  }
 })
})();
