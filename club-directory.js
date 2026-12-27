// Uses only verified competition records; no invented fallback teams.
window.UNSEENDirectory = {
 async find(client, {season,country,region,category,province,group}) {
   let q=client.from('club_competitions').select('id,club_id,season,country,region,province,category,group_name,clubs(id,name)').eq('verified',true).eq('season',season).eq('country',country).eq('region',region).eq('category',category);
   if(province) q=q.eq('province',province);
   if(group) q=q.eq('group_name',group);
   const {data,error}=await q.order('group_name').limit(1000);
   if(error) throw error;
   return (data||[]).filter(r=>r.clubs).sort((a,b)=>a.clubs.name.localeCompare(b.clubs.name,'it'));
 }
};