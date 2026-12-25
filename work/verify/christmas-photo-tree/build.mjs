import {readFileSync,writeFileSync} from 'node:fs';
const read = path=>readFileSync(new URL(path,import.meta.url),'utf8');
const data = path=>readFileSync(new URL('assets/'+path,import.meta.url)).toString('base64');
const template=read('index.html');
const values={
 css:read('style.css'), scene:read('scene.js'), app:read('app.js'),
 snow:data('snow.webp'), gifts:data('gifts.webp'), atlas:data('atlas.webp')
};
const html = template.replace(/\{\{(\w+)\}\}/g,(_,k)=>values[k]);
writeFileSync(process.argv[2]||'圣诞拾光.html',html,'utf8');
console.log('Built '+(Buffer.byteLength(html)/1048576).toFixed(2)+' MiB');
