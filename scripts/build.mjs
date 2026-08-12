import {readFile,writeFile} from 'node:fs/promises';
const root=new URL('../',import.meta.url);
const [template,styles,app]=await Promise.all(['src/index.template.html','src/styles.css','src/app.js'].map(file=>readFile(new URL(file,root),'utf8')));
if(!template.includes('/*__STYLES__*/')||!template.includes('/*__APP__*/'))throw new Error('Build markers are missing.');
const html=template.replace('/*__STYLES__*/',()=>styles.replace(/<\/style/gi,'<\\/style')).replace('/*__APP__*/',()=>app.replace(/<\/script/gi,'<\\/script'));
await writeFile(new URL('index.html',root),html);
console.log(`Built standalone index.html (${Buffer.byteLength(html).toLocaleString()} bytes).`);
