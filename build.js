const fs=require('fs');
const read=p=>fs.readFileSync(p,'utf8');
const html=read('template.html').replace(/<script src="([^"]+)"><\/script>/g,(_,file)=>'<script>\n'+read(file)+'\n</script>').replace(/<link rel="stylesheet" href="([^"]+)">/g,(_,file)=>'<style>'+read(file)+'</style>');
fs.writeFileSync('index.html',html);
