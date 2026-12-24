(()=> {
 const fade=$('nav-fade'),reduced=matchMedia('(prefers-reduced-motion: reduce)');
 let timer;
 // Do not run this over the longer entering-the-arena transition.
 window.fadeNavigation=()=>{
  if(reduced.matches||!$('transition').hidden)return;
  clearTimeout(timer);fade.hidden=false;fade.classList.remove('nav-fading');void fade.offsetWidth;fade.classList.add('nav-fading');
  timer=setTimeout(()=>{fade.hidden=true;fade.classList.remove('nav-fading')},260);
 };
})();
