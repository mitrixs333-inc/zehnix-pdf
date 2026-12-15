(function(){
  var K="zehnix-pdf-theme";
  function resolve(t){
    if(t==="light"||t==="dark")return t;
    return matchMedia("(prefers-color-scheme:light)").matches?"light":"dark";
  }
  function sync(mode){
    var m=document.getElementById("meta-tc");
    if(m)m.content=mode==="light"?"#FFF5F5":"#0D090F";
    var b=document.getElementById("theme-btn");
    if(b){
      var isL=mode==="light";
      b.setAttribute("aria-pressed",String(isL));
      b.setAttribute("aria-label",isL?"Switch to dark theme":"Switch to light theme");
      b.title=isL?"Switch to dark theme":"Switch to light theme";
    }
  }
  function apply(t){
    var r=document.documentElement;
    if(t==="light"||t==="dark"){r.dataset.theme=t;sync(t);}
    else{delete r.dataset.theme;sync(resolve(null));}
  }
  try{apply(localStorage.getItem(K));}catch(e){apply(null);}
  document.addEventListener("DOMContentLoaded",function(){
    var cur=document.documentElement.dataset.theme||resolve(null);
    sync(cur);
  });
  window.addEventListener("pageshow",function(){
    try{apply(localStorage.getItem(K));}catch(e){}
  });
  document.addEventListener("click",function(e){
    var t=e.target&&e.target.closest?e.target.closest("#theme-btn"):null;
    if(!t)return;
    var cur=document.documentElement.dataset.theme||resolve(null);
    var next=cur==="light"?"dark":"light";
    apply(next);
    try{localStorage.setItem(K,next);}catch(err){}
  });
})();
