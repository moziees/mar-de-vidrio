from pathlib import Path
from playwright.sync_api import sync_playwright
from tempfile import TemporaryDirectory
import wave, math, struct, base64, json, subprocess
r=Path(__file__).resolve().parents[1]
with TemporaryDirectory() as tmp:
 tmp=Path(tmp); audio=tmp/'tono.wav'
 with wave.open(str(audio),'wb') as f:
  f.setparams((1,2,24000,0,'NONE','not compressed'));f.writeframes(b''.join(struct.pack('<h',int(5000*math.sin(2*math.pi*220*i/24000)) if 12000<=i<36000 else 0) for i in range(48000)))
 with sync_playwright() as p:
  b=p.chromium.launch(executable_path='/usr/bin/chromium',headless=True,args=['--no-sandbox','--disable-dev-shm-usage','--autoplay-policy=no-user-gesture-required']);page=b.new_page();errs=[];page.on('pageerror',lambda e:errs.append(str(e)));page.set_content('<html><body></body></html>');page.evaluate('''()=>{window.levels=[];const fn=AnalyserNode.prototype.getFloatTimeDomainData;AnalyserNode.prototype.getFloatTimeDomainData=function(a){fn.call(this,a);levels.push(Math.sqrt(a.reduce((s,v)=>s+v*v,0)/a.length));};}''');page.add_script_tag(path=str(r/'estudios/ejemplos-forjas.js'));page.add_script_tag(path=str(r/'estudios/publi-webtoon.js'));page.evaluate("window.galGuardar=async x=>{window.saved=x;return {temporal:false}};MDVMediaForge.open('publiforge')")
  f=page.locator('.mdv-media-forge[aria-label="PubliForge"]');f.locator('[data-f=example]').select_option('2');f.locator('[data-a=example]').click();assert f.locator('[data-f=scene]').input_value()=='presentador';f.locator('[data-f=seconds]').fill('.5');f.locator('[data-f=audio]').set_input_files(str(audio));f.locator('[data-a=record]').click();page.wait_for_function('window.saved?.blob?.size > 0',timeout=20000)
  levels=page.evaluate('levels');assert len(levels)>10 and max(levels)>.04 and min(levels)<.003,levels;assert f.locator('[data-f=player]').is_visible();assert page.evaluate("document.querySelector('[data-f=player]').textTracks[0].mode")=='disabled';f.locator('[data-f=showSubs]').check();assert page.evaluate("document.querySelector('[data-f=player]').textTracks[0].mode")=='showing';f.locator('[data-f=showSubs]').uncheck();assert page.evaluate("document.querySelector('[data-f=player]').textTracks[0].mode")=='disabled'
  data=page.evaluate("async()=>{const b=new Uint8Array(await saved.blob.arrayBuffer());let s='';for(let i=0;i<b.length;i+=8192)s+=String.fromCharCode(...b.subarray(i,i+8192));return {name:saved.nombre,data:btoa(s)}}")
  out=tmp/data['name'];out.write_bytes(base64.b64decode(data['data']));info=json.loads(subprocess.check_output(['ffprobe','-v','error','-show_streams','-of','json',str(out)]));streams={x['codec_type']:x['codec_name'] for x in info['streams']};assert {'video','audio'}<=streams.keys(),streams;assert not errs,errs;print('OK Chromium: mezcla real con voz/silencio detectados, vídeo y subtítulos, FFprobe:',streams);b.close()
