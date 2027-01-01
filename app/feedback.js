'use strict';
(() => {
 const dialog=document.querySelector('#feedbackDialog'),form=document.querySelector('#feedbackForm');
 const context=document.querySelector('#feedbackContext'),details=document.querySelector('#feedbackDetails'),source=document.querySelector('#feedbackSource');
 const kind=document.querySelector('#feedbackKind'),preview=document.querySelector('#feedbackPreview'),status=document.querySelector('#feedbackStatus'),title=document.querySelector('#feedbackTitle'),body=document.querySelector('#feedbackBody');
 let lesson=null;
 function draft(){
  const ref=lesson?'Lesson '+lesson.id+' — '+lesson.title:'General feedback';
  const url=lesson?new URL('#lesson/'+lesson.id,location.href).href:new URL('.',location.href).href;
  title.value='['+kind.value+'] '+ref;
  body.value=['**Location**',ref,url,'','**Feedback**',details.value.trim(),'','**Supporting reference**',source.value.trim()||'Not provided'].join('\n');
  preview.textContent=title.value+'\n\n'+body.value;
  const query=new URLSearchParams({title:title.value,body:body.value});
  const tooLong=form.action.length+1+query.toString().length>1800;
  document.querySelector('#feedbackSubmit').disabled=tooLong;
  status.textContent=tooLong?'This report is too long to prefill safely. Copy it, then open a blank issue and paste the text.':'';
  return tooLong;
 }
 document.querySelectorAll('[data-feedback]').forEach(button=>button.addEventListener('click',()=>{
  form.reset();details.setCustomValidity('');
  lesson=button.dataset.feedback==='lesson'?lessonById(state.lesson):null;
  context.textContent=lesson?'Lesson '+lesson.id+' · '+lesson.title:'General course or website feedback';
  draft();if(!dialog.open)dialog.showModal();
 }));
 document.querySelector('#feedbackClose').addEventListener('click',()=>dialog.close());
 form.addEventListener('input',()=>{details.setCustomValidity('');draft()});
 kind.addEventListener('change',draft);
 document.querySelector('#feedbackCopy').addEventListener('click',async()=>{
  draft();try{await navigator.clipboard.writeText(preview.textContent);status.textContent='Report copied. Review and remove any private information before sharing.'}catch{preview.parentElement.open=true;status.textContent='Clipboard unavailable. Select and copy the preview text manually.'}
 });
 form.addEventListener('submit',event=>{
  if(!details.value.trim()){event.preventDefault();details.setCustomValidity('Please describe the correction or suggestion.');details.reportValidity();return}
  if(draft())event.preventDefault();
 });
})();
