import {build} from 'esbuild'
import fs from 'node:fs'
const url=(process.env.SUPABASE_URL||'').trim().replace(/\/$/,'')
const key=(process.env.SUPABASE_PUBLISHABLE_KEY||'').trim()
if(!/^https:\/\/[a-z0-9-]+\.supabase\.co$/.test(url)) throw Error('Set SUPABASE_URL to the project URL, e.g. https://abcdefgh.supabase.co')
if(!/^sb_publishable_[A-Za-z0-9_-]+$/.test(key)) throw Error('Set SUPABASE_PUBLISHABLE_KEY to a publishable key beginning sb_publishable_. Never use a secret key.')
fs.rmSync('dist',{recursive:true,force:true})
fs.cpSync('public','dist',{recursive:true})
fs.mkdirSync('dist/remote')
fs.copyFileSync('public/index.html','dist/remote/index.html')
await build({entryPoints:['client.js'],bundle:true,minify:true,format:'iife',platform:'browser',target:['safari16','chrome110'],outfile:'dist/client.js',define:{PROJECT_URL:JSON.stringify(url),PUBLIC_KEY:JSON.stringify(key)}})
