(function(){
  var U='https://aaiekgvrxijvfmaoevtr.supabase.co';
  var K='eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImFhaWVrZ3ZyeGlqdmZtYW9ldnRyIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzcyMDgxNzgsImV4cCI6MjA5Mjc4NDE3OH0.t6-nwT_OYxpCioWEjt9u6BIoe6iz-GgSy0202tx-lkg';
  var F='d0fd2cb8-fcfd-4715-89a4-74362610854b';

  var H={'Content-Type':'application/json','apikey':K,'Authorization':'Bearer '+K,'Prefer':'return=minimal'};
  var sid=sessionStorage.getItem('fs_sid');
  if(!sid){sid='xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g,function(c){var r=(Math.random()*16)|0;return(c==='x'?r:(r&0x3)|0x8).toString(16)});sessionStorage.setItem('fs_sid',sid)}
  var p={};new URLSearchParams(location.search).forEach(function(v,k){p[k]=v});
  function post(path,b){fetch(U+path,{method:'POST',headers:H,body:JSON.stringify(b),keepalive:true}).catch(function(){})}

  var STEPS={
    '/':           '7c68e095-8de3-40ef-9a31-b62c433c7f99',
    '/tool':       'e3b2ed6b-d640-4343-a722-061cc2c9d080',
    '/buy':        '3f0e5e15-362e-4079-a2a3-271ddddd2066',
    '/order':      '3ef533c4-4634-4a12-a6d2-ae1e0ab01e0e',
    '/thank_you':  'fa3cf42a-a994-472d-90a2-22e0ff6f6cc9'
  };

  window._fsVisit=function(stepId){
    post('/rest/v1/events',{type:'visit',funnel_id:F,step_id:stepId,session_id:sid,params:p,user_agent:navigator.userAgent});
    post('/rest/v1/rpc/increment_step_visits',{step_id_val:stepId});
  };

  var path=location.pathname.replace(/\/$/,'')||'/';
  var autoStep=STEPS[path];
  if(!autoStep)Object.keys(STEPS).forEach(function(k){if(k!=='/'&&path.indexOf(k)===0)autoStep=STEPS[k];});
  if(autoStep)window._fsVisit(autoStep);

  window._fsClick=function(stepId,linkId,dest){
    post('/rest/v1/events',{type:'click',funnel_id:F,step_id:stepId,link_id:linkId,session_id:sid,params:p,user_agent:navigator.userAgent});
    post('/rest/v1/rpc/increment_link_clicks',{link_id_val:linkId});
    if(dest)setTimeout(function(){location.href=dest},150);
  };
})();
