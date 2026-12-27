window.UNSEENClubStudio = async function(client, clubId, root) {
 const {data:{user}}=await client.auth.getUser();
 if(!user) throw Error('Accedi prima di continuare');
 const {data:club,error}=await client.from('clubs').select('id,name,owner_id,verified,logo_url').eq('id',clubId).single();
 if(error) throw error;
 if(!club.verified||club.owner_id!==user.id) throw Error('Manager non autorizzato');
 const {data:identity,error:readError}=await client.from('club_identity').select('*').eq('club_id',clubId).maybeSingle();
 if(readError) throw readError;
 root.replaceChildren();
 const heading=document.createElement('h2');heading.textContent=club.name+' · Club Studio';root.append(heading);
 const preview=document.createElement('div');preview.style.cssText='padding:32px;border-radius:16px;text-align:center;font-size:32px;font-weight:bold;color:white;text-shadow:0 1px 4px black';preview.textContent=club.name;root.append(preview);
 const fields={};
 for(const [key,label,initial] of [['primary_color','Colore principale',identity?.primary_color||'#555555'],['secondary_color','Colore secondario',identity?.secondary_color||'#ffffff']]){
 const l=document.createElement('label');l.textContent=label;const i=document.createElement('input');i.type='color';i.value=initial;l.append(i);root.append(l);fields[key]=i;
 }
 const pattern=document.createElement('select');for(const [v,t] of [['solid','Tinta unita'],['striped','Strisce'],['split','Bicolore']]){const o=document.createElement('option');o.value=v;o.textContent=t;pattern.append(o)}pattern.value=identity?.kit_pattern||'solid';root.append(pattern);
 function draw(){const a=fields.primary_color.value,b=fields.secondary_color.value;preview.style.background=pattern.value==='striped'?'repeating-linear-gradient(90deg,'+a+' 0 24px,'+b+' 24px 48px)':pattern.value==='split'?'linear-gradient(90deg,'+a+' 50%,'+b+' 50%)':a}
 for(const i of [...Object.values(fields),pattern])i.addEventListener('input',draw);draw();
 const save=document.createElement('button');save.textContent='Salva identità';const status=document.createElement('p');root.append(save,status);
 save.onclick=async()=>{save.disabled=true;status.textContent='Salvataggio…';try{const payload={primary_color:fields.primary_color.value,secondary_color:fields.secondary_color.value,kit_pattern:pattern.value};const {error}=await client.from('club_identity').upsert({club_id:clubId,...payload},{onConflict:'club_id'});if(error)throw error;status.textContent='Identità salvata';}catch(e){status.textContent=e.message||'Errore di salvataggio'}finally{save.disabled=false}};
};