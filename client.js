import {createClient} from '@supabase/supabase-js'
import QRCode from 'qrcode'
window.partyClient=createClient(PROJECT_URL,PUBLIC_KEY,{auth:{storage:sessionStorage,detectSessionInUrl:false}})
window.partyQR=text=>QRCode.toDataURL(text,{width:360,margin:3})
