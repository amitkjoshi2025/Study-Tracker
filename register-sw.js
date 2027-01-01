'use strict';
// Offline shell for the Study Hub and trackers.
(()=>{const root=new URL('./',document.currentScript.src);
if('serviceWorker' in navigator&&root.origin===location.origin)navigator.serviceWorker.register(new URL('study-hub-sw.js',root),{scope:root.pathname}).catch(()=>{});})();
