'use strict';
(() => {
 const dialog=document.querySelector('#privacyDialog');
 document.querySelectorAll('[data-privacy]').forEach(b=>b.addEventListener('click',()=>dialog.showModal()));
 document.querySelector('#privacyClose').addEventListener('click',()=>dialog.close());
})();
