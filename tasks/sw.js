/* shows task reminders and opens the planner when one is tapped */
self.addEventListener('push',e=>{
 let d={title:'Task reminder',body:''};try{d=e.data.json()}catch(x){}
 e.waitUntil(self.registration.showNotification(d.title,{body:d.body,tag:d.key}));
});
self.addEventListener('notificationclick',e=>{
 e.notification.close();
 e.waitUntil(clients.matchAll({type:'window',includeUncontrolled:true}).then(all=>{
  const open=all.find(c=>c.url.startsWith(self.registration.scope));
  return open?open.focus():clients.openWindow(self.registration.scope);
 }));
});
