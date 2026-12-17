'use strict';
(()=>{
const route=window.RelayRouteMap,baseMap=route.map,baseContent=route.content;
const escape=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const VERSION='1.9.4',CDN=`https://cdn.jsdelivr.net/npm/leaflet@${VERSION}/dist/`;
let leafletPromise,featuresPromise;
const roadCache=new Map();
function loadLeaflet(){
 if(window.L)return Promise.resolve(window.L);
 if(leafletPromise)return leafletPromise;
 leafletPromise=new Promise((resolve,reject)=>{
  let cssReady=false,jsReady=false,settled=false;
  const timer=setTimeout(()=>finish(Error('Leaflet did not load. Check network access to jsDelivr.')),20000);
  const finish=error=>{if(settled)return;if(error){settled=true;clearTimeout(timer);reject(error);return}if(cssReady&&jsReady){settled=true;clearTimeout(timer);resolve(window.L)}};
  const css=document.createElement('link');css.rel='stylesheet';css.href=CDN+'leaflet.css';css.crossOrigin='anonymous';css.onload=()=>{cssReady=true;finish()};css.onerror=()=>finish(Error('Leaflet stylesheet unavailable'));
  const script=document.createElement('script');script.src=CDN+'leaflet.js';script.crossOrigin='anonymous';script.async=true;script.onload=()=>{jsReady=Boolean(window.L);finish(jsReady?null:Error('Leaflet library unavailable'))};script.onerror=()=>finish(Error('Leaflet could not load'));
  document.head.append(css,script);
 });
 return leafletPromise;
}
function features(){return featuresPromise||(featuresPromise=fetch('/api/features',{cache:'no-store'}).then(r=>{if(!r.ok)throw Error('Map configuration unavailable');return r.json()}).catch(()=>({mapbox_public_token:''}))) }
function roadRoute(token,points){
 const key=JSON.stringify(points);if(roadCache.has(key))return roadCache.get(key);
 const controller=new AbortController(),timer=setTimeout(()=>controller.abort(),15000),path=points.map(p=>p[1]+','+p[0]).join(';');
 const request=fetch('https://api.mapbox.com/directions/v5/mapbox/driving/'+path+'?geometries=geojson&overview=full&steps=false&alternatives=false&access_token='+encodeURIComponent(token),{signal:controller.signal,referrerPolicy:'origin'}).then(async response=>{const data=await response.json();if(!response.ok||data.code!=='Ok'||!data.routes?.[0]?.geometry?.coordinates?.length)throw Error('Road routing unavailable');return data.routes[0]}).finally(()=>clearTimeout(timer));
 roadCache.set(key,request);if(roadCache.size>30)roadCache.delete(roadCache.keys().next().value);request.catch(()=>roadCache.delete(key));return request;
}
function segments(points){
 const output=[];let line=[];
 for(const point of points){const next=[Number(point[0]),Number(point[1])];if(line.length){const previous=line.at(-1);if(Math.abs(next[1]-previous[1])>180){const adjusted=next[1]+(next[1]>previous[1]?-360:360),edge=adjusted>180?180:-180,lat=previous[0]+(next[0]-previous[0])*(edge-previous[1])/(adjusted-previous[1]);line.push([lat,edge]);if(line.length>1)output.push(line);line=[ [lat,-edge] ]}}line.push(next)}
 if(line.length>1)output.push(line);return output;
}
function bounds(map,points,initial){
 const valid=points.filter(p=>Number.isFinite(Number(p.latitude))&&Number.isFinite(Number(p.longitude))).map(p=>[Number(p.latitude),Number(p.longitude)]);
 if(!valid.length){if(initial&&Number.isFinite(Number(initial.latitude))&&Number.isFinite(Number(initial.longitude))){map.setView([Number(initial.latitude),Number(initial.longitude)],Number(initial.zoom)||15);return}map.setView([15,0],2);return}
 if(valid.length===1){map.setView(valid[0],12);return}
 map.fitBounds(window.L.latLngBounds(valid),{padding:[35,35],maxZoom:14});
}
function map(host,points,options={}){
 host.__relayLeaflet?.remove();host.__relayLeaflet=null;
 const fallback=baseMap(host,points,options),svg=host.querySelector('.route-map-svg'),credit=host.querySelector('.route-map-credit'),status=host.querySelector('.route-map-tools>span');
 if(!svg)return fallback;
 const canvas=document.createElement('div');canvas.className='route-leaflet-map';canvas.setAttribute('role','region');canvas.setAttribute('aria-label',options.picker?'Choose a milestone location on the map':'Shipment route map');canvas.hidden=true;svg.after(canvas);
 let instance=null,markers=[],selectedIndex=null;
 const getPoints=()=>{const all=[...(options.plan?[options.plan.origin,options.plan.destination]:[]),...points];return all.filter(p=>Number.isFinite(Number(p.latitude))&&Number.isFinite(Number(p.longitude)))};
 const onSelect=baseSelect=>index=>{selectedIndex=index;baseSelect(index);if(markers[index]){instance?.setView(markers[index].getLatLng(),Math.max(instance.getZoom(),15),{animate:true});markers[index].openPopup()}};
 const originalSelect=fallback.select;
 const select=onSelect(originalSelect);
 const buttons=[...host.querySelectorAll('[data-map]')];
 const fit=()=>{if(instance)bounds(instance,getPoints(),options.initial)};
 loadLeaflet().then(async L=>{
  if(!host.isConnected||!canvas.isConnected)return;
  instance=L.map(canvas,{zoomControl:false,attributionControl:true,scrollWheelZoom:false,worldCopyJump:true}).setView([15,0],2);
  const tiles=L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png',{maxZoom:19,attribution:'&copy; <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">OpenStreetMap contributors</a>',crossOrigin:true});
  const satellite=L.tileLayer('https://services.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}',{maxZoom:19,attribution:'Tiles &copy; Esri, Maxar, Earthstar Geographics, and the GIS User Community'});
  const nauticalPane=instance.createPane('nauticalPane');nauticalPane.style.zIndex='350';nauticalPane.style.filter='grayscale(1)';
  const nautical=L.tileLayer.wms('https://gis.charttools.noaa.gov/arcgis/rest/services/MCS/NOAAChartDisplay/MapServer/exts/MaritimeChartService/WMSServer',{layers:'0,1,2,3,4,5,6,7,8,9,10,11,12',format:'image/png',transparent:false,version:'1.3.0',pane:'nauticalPane',attribution:'<a href="https://nauticalcharts.noaa.gov/" target="_blank" rel="noopener">NOAA nautical charts (U.S. waters)</a>'});
  L.control.layers({'Street map':tiles,'Satellite':satellite,'Nautical grayscale (U.S.)':nautical},null,{position:'topright',collapsed:true}).addTo(instance);
  tiles.addTo(instance);L.control.zoom({position:'topright'}).addTo(instance);
  let loadedTiles=0,failedTiles=0;tiles.on('load',()=>{loadedTiles++});tiles.on('tileerror',()=>{failedTiles++;if(!loadedTiles&&failedTiles>=6)showFallback('Map tiles unavailable · showing the basic map.')});
  canvas._leafletMap=instance;const lineLayers=[];
  if(options.plan){const plan=[options.plan.origin,options.plan.destination];L.polyline(segments(plan.map(p=>[p.latitude,p.longitude])),{color:'#8495a6',weight:3,dashArray:'7 7',opacity:.75}).addTo(instance)}
  if(points.length>1)L.polyline(segments(points.map(p=>[p.latitude,p.longitude])),{color:'#38835e',weight:3,dashArray:'6 6',opacity:.8}).addTo(instance);
  function pin(point,glyph,color,title){const icon=L.divIcon({className:'relay-leaflet-pin-wrap',html:`<span class="relay-leaflet-pin" style="--pin-color:${color}">${escape(glyph)}</span>`,iconSize:[30,36],iconAnchor:[15,34],popupAnchor:[0,-30]}),marker=L.marker([Number(point.latitude),Number(point.longitude)],{icon,title,keyboard:true}).addTo(instance);marker.on('click',()=>instance.setView(marker.getLatLng(),Math.max(instance.getZoom(),15),{animate:true}));return marker}
  if(options.plan){pin(options.plan.origin,'A','#3c7c9e','Origin: '+options.plan.origin.label).bindPopup('<strong>Origin</strong><br>'+escape(options.plan.origin.label));pin(options.plan.destination,'B','#81679e','Destination: '+options.plan.destination.label).bindPopup('<strong>Destination</strong><br>'+escape(options.plan.destination.label))}
  markers=points.map((point,index)=>{const latest=index===points.length-1,label=point.location||point.status||'Milestone',marker=pin(point,latest?'●':String(index+1),latest?'#176d51':'#8aa078',(latest?'Latest recorded location: ':'Recorded milestone: ')+label);marker.bindPopup('<strong>'+escape(label)+'</strong><br>'+escape(String(point.status||'').replaceAll('_',' '))+' · '+escape(new Date(point.created_at).toLocaleString())+'<br>'+Number(point.latitude).toFixed(5)+', '+Number(point.longitude).toFixed(5));marker.on('click',()=>{originalSelect(index);selectedIndex=index});return marker});
  let pickedMarker=null;instance.on('click',event=>{if(options.picker){const point={latitude:Number(event.latlng.lat.toFixed(5)),longitude:Number(event.latlng.lng.toFixed(5))};if(pickedMarker)pickedMarker.setLatLng(event.latlng);else pickedMarker=L.marker(event.latlng,{icon:L.divIcon({className:'relay-leaflet-pin-wrap',html:'<span class="relay-leaflet-pin" style="--pin-color:#176d51">●</span>',iconSize:[30,36],iconAnchor:[15,34]})}).addTo(instance);options.onPick?.(point)}});
  if(options.picker){status.textContent='Leaflet street map · click to set coordinates';credit.textContent='© OpenStreetMap contributors · Coordinates are manually selected.';}
  else{status.textContent='Leaflet street map · recorded locations, not live GPS';credit.textContent='© OpenStreetMap contributors · Route lines are schematic unless road routing is available.';}
  let activeLayer='street';instance.on('baselayerchange',event=>{if(event.layer===tiles){activeLayer='street';status.textContent=options.picker?'Street map · click to set coordinates':'Leaflet street map · recorded locations, not live GPS';credit.textContent='© OpenStreetMap contributors · '+(options.picker?'Coordinates are manually selected.':'Route lines are schematic unless road routing is available.')}else if(event.layer===satellite){activeLayer='satellite';status.textContent='Satellite imagery · street names may not be shown';credit.textContent='Satellite imagery © Esri, Maxar, Earthstar Geographics, and the GIS User Community.'}else if(event.layer===nautical){activeLayer='nautical';status.textContent='NOAA nautical grayscale · U.S. waters · informational only';credit.textContent='NOAA chart data · U.S. coverage only · Not for navigation.'}});
  canvas.hidden=false;svg.hidden=true;instance.invalidateSize();bounds(instance,getPoints(),options.initial);
  buttons.forEach(button=>button.onclick=()=>{const action=button.dataset.map;if(action==='in')instance.zoomIn();else if(action==='out')instance.zoomOut();else if(action==='fit')fit();else if(action==='world')instance.setView([15,0],2)});
  host.__relayLeaflet={remove:()=>{if(instance){instance.remove();instance=null}canvas.remove()}};
  if(selectedIndex!==null&&markers[selectedIndex]){instance.setView(markers[selectedIndex].getLatLng(),Math.max(instance.getZoom(),15));markers[selectedIndex].openPopup()}
  if(options.plan&&!options.picker&&points.length&&options.mode==='land'){
   const config=await features();if(!host.isConnected||!instance)return;
    if(config.mapbox_public_token){if(activeLayer==='street')status.textContent='Leaflet map · checking road routing…';const current=points.at(-1),same=(a,b)=>Math.abs(Number(a.latitude)-Number(b.latitude))<.000001&&Math.abs(Number(a.longitude)-Number(b.longitude))<.000001,via=current&&!same(current,options.plan.origin)&&!same(current,options.plan.destination)?[Number(current.latitude),Number(current.longitude)]:null,waypoints=[[Number(options.plan.origin.latitude),Number(options.plan.origin.longitude)],...(via?[via]:[]),[Number(options.plan.destination.latitude),Number(options.plan.destination.longitude)]];try{const road=await roadRoute(config.mapbox_public_token,waypoints);if(!host.isConnected||!instance)return;lineLayers.forEach(layer=>layer.remove());const roadLatLngs=road.geometry.coordinates.map(p=>[p[1],p[0]]),line=L.polyline(segments(roadLatLngs),{color:'#287957',weight:5,opacity:.95}).addTo(instance);lineLayers.push(line);bounds(instance,[...getPoints(),...road.geometry.coordinates.map(p=>({latitude:p[1],longitude:p[0]}))]);if(activeLayer==='street'){status.textContent='Leaflet map · road route by Mapbox Directions';credit.textContent='© OpenStreetMap contributors · Road route data © Mapbox';}}catch{if(host.isConnected&&activeLayer==='street')status.textContent='Leaflet map · road routing unavailable; showing recorded locations.'}}
   else if(activeLayer==='street')status.textContent='Leaflet map · schematic land connection; road routing is not configured.';
  }
 }).catch(error=>{if(!host.isConnected)return;showFallback(error.message)});
 function showFallback(message){if(instance){instance.remove();instance=null}host.__relayLeaflet=null;canvas.hidden=true;svg.hidden=false;canvas.remove();if(status)status.textContent=message;if(credit)credit.textContent='Basic schematic map · Leaflet or map tiles are unavailable.'}
 return {select};
}
function eta(result){if(result.status==='delivered')return 'Delivered · see published milestone';if(result.status==='cancelled')return 'Cancelled · no active ETA';if(result.status==='on_hold')return 'On hold · ETA under review';if(result.estimated_arrival_at){const date=new Date(result.estimated_arrival_at);return (date<new Date()?'Previous estimate: ':'')+date.toLocaleString(undefined,{dateStyle:'medium',timeStyle:'short'})+' (your timezone)'}if(result.estimated_delivery)return result.estimated_delivery+' · date only';return 'To be confirmed by operations'}
function content(host,result,options={}){
 baseContent(host,result,options);
 const original=host.querySelector('.route-canvas');if(!original)return;
 const current=result.points.at(-1),info=document.createElement('div');info.className='enhanced-route-info';info.innerHTML=`<div><small><span data-relay-ui>SHIPMENT ARRIVAL ESTIMATE</span></small><strong>${escape(eta(result))}</strong><span>Published by operations · subject to transit/customs conditions</span></div><div><small>LATEST ${options.customer?'APPROVED':'RECORDED'} LOCATION</small><strong>${escape(current?.location||'No location pin published')}</strong><span>${current?escape(new Date(current.created_at).toLocaleString())+' · not live GPS':'No current position is inferred'}</span></div>${result.route_plan?`<div class="enhanced-route-endpoints"><small><span data-relay-ui>PLANNED ROUTE</span></small><strong>${escape(result.route_plan.origin.label)} → ${escape(result.route_plan.destination.label)}</strong><span>${result.mode==='land'?'Leaflet map with optional road routing':'Schematic '+escape(result.mode)+' connection · not a road route'}</span></div>`:'<div class="enhanced-route-endpoints"><small><span data-relay-ui>PLANNED ROUTE</span></small><span>Origin/destination map points have not been published.</span></div>'}`;
 host.insertBefore(info,original);
 const controls=document.createElement('div');controls.className='leaflet-map-switch';controls.innerHTML='<span class="leaflet-map-state" role="status">Loading Leaflet street map…</span><button type="button" class="btn"><span data-relay-ui>Use basic map</span></button>';host.insertBefore(controls,original);
 const status=controls.querySelector('.leaflet-map-state'),button=controls.querySelector('button');let state=null;
 button.onclick=()=>{const canvas=host.querySelector('.route-leaflet-map'),fallback=host.querySelector('.route-map-svg');if(!canvas||!fallback)return;if(state==='failed'){status.textContent='Leaflet unavailable · showing the basic map';return}const basic=fallback.hidden;fallback.hidden=!basic;canvas.hidden=basic;button.textContent=basic?'Show street map':'Use basic map';if(!basic)canvas._leafletMap?.invalidateSize()};
 const enhancedHost=host.querySelector('.route-canvas');
 // The map wrapper updates this status node once Leaflet has loaded.
 enhancedHost.__leafletStatus=status;
 const observer=new MutationObserver(()=>{if(!enhancedHost.isConnected){observer.disconnect();return}const canvas=enhancedHost.querySelector('.route-leaflet-map');if(canvas&&!canvas.hidden){state='ready';status.textContent='Leaflet street map loaded · recorded locations only';button.hidden=false}else if(!canvas&&enhancedHost.querySelector('.route-map-svg')&&!enhancedHost.querySelector('.route-map-svg').hidden){state='failed';status.textContent='Leaflet unavailable · basic map shown';button.hidden=true}});
 observer.observe(enhancedHost,{childList:true,subtree:true,attributes:true,attributeFilter:['hidden']});
}
route.map=map;route.content=content;
window.relayFeatures=features;
})();
