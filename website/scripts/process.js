// Rokovi se prikazuju tek kad su popunjeni (window.SV_DEADLINES u tracking-config ili ovde).
(function(){
  var d = window.SV_DEADLINES || {};
  document.querySelectorAll('.process_deadline[data-field]').forEach(function(el){
    var v = d[el.getAttribute('data-field')];
    if (v) { el.textContent = v; el.hidden = false; }
  });
})();
