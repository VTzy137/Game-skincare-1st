// Bundle a second entry point without changing the skin clinic or its public assets.
import { build } from 'vite'
import { readFileSync, writeFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
const root = fileURLToPath(new URL('../nha-khoa/',import.meta.url))
const license = readFileSync(new URL('../node_modules/three/LICENSE',import.meta.url),'utf8')
const gnm = readFileSync(new URL('../../tai-nguyen/gnm-head-v4/LICENSE-APACHE-2.0.txt',import.meta.url),'utf8')
const bundle = await build({
  root, configFile:false, base:'./', logLevel:'warn',
  build:{target:'chrome110',modulePreload:false,write:false,cssCodeSplit:false,chunkSizeWarningLimit:1000}
})
const code = bundle.output.find(o=>o.isEntry).code.replace(/<\/script/gi,'<\\/script')
const asset = suffix => bundle.output.find(o=>o.fileName.endsWith(suffix)).source
const html = asset('.html')
  .replace(/<script[^>]*src="[^"]+"[^>]*><\/script>/,'')
  .replace(/<link[^>]*rel="stylesheet"[^>]*>/,()=>'<style>'+asset('.css')+'</style>')
  .replace('</body>',()=>`<!-- Three.js\n${license}\nGoogle GNM Head v4.0. Modified by fitting jaw and eyelid poses, extracting eyelid boundaries, generating identities, subdividing and baking occlusion.\n${gnm}\n--><script type="module">${code}</script></body>`)
if(!html.includes('<style>')||!html.includes('<script type="module">')||/(src|href)="\.\//.test(html))throw Error('Incomplete dental bundle')
writeFileSync(new URL('../../nha-khoa.html',import.meta.url),html)
console.log('nha-khoa.html', Math.round(Buffer.byteLength(html)/1024),'KiB')
