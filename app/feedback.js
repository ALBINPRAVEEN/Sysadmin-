'use strict';
(() => {
 const dialog=document.querySelector('#feedbackDialog'),form=document.querySelector('#feedbackForm');
 const context=document.querySelector('#feedbackContext'),details=document.querySelector('#feedbackDetails'),source=document.querySelector('#feedbackSource');
 const kind=document.querySelector('#feedbackKind');
 let lesson=null;
 document.querySelectorAll('[data-feedback]').forEach(button=>button.addEventListener('click',()=>{
  form.reset();details.setCustomValidity('');
  lesson=button.dataset.feedback==='lesson'?lessonById(state.lesson):null;
  context.textContent=lesson?'Lesson '+lesson.id+' · '+lesson.title:'General course or website feedback';
  if(!dialog.open)dialog.showModal();
 }));
 document.querySelector('#feedbackClose').addEventListener('click',()=>dialog.close());
 details.addEventListener('input',()=>details.setCustomValidity(''));
 form.addEventListener('submit',event=>{
  if(!details.value.trim()){event.preventDefault();details.setCustomValidity('Please describe the correction or suggestion.');details.reportValidity();return;}
  const ref=lesson?'Lesson '+lesson.id+' — '+lesson.title:'General feedback';
  const url=lesson?new URL('#lesson/'+lesson.id,location.href).href:new URL('.',location.href).href;
  document.querySelector('#feedbackTitle').value='['+kind.value+'] '+ref;
  document.querySelector('#feedbackBody').value=['**Location**',ref,url,'','**Feedback**',details.value.trim(),'','**Supporting reference**',source.value.trim()||'Not provided'].join('\n');
 });
})();
