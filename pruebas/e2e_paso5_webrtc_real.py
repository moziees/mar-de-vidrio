#!/usr/bin/env python3
from pathlib import Path
import json, os, shutil, threading, time
from http.server import ThreadingHTTPServer, SimpleHTTPRequestHandler
from playwright.sync_api import sync_playwright

ROOT=Path(__file__).resolve().parents[1]
OUT=ROOT/'distribucion'/'reporte_paso5_webrtc.json'
ROOM='mdv-paso5-real-'+str(int(time.time()))
PHRASE='mdv-paso5-e2e-real'
report={'schema':1,'step':5,'kind':'browser-real','status':'not-run','room':ROOM,'checks':{},'errors':[]}
server=None

def save():
    OUT.parent.mkdir(parents=True,exist_ok=True)
    OUT.write_text(json.dumps(report,indent=2,ensure_ascii=False)+'\n')

def make_url():
    global server
    env=os.environ.get('MDV_E2E_URL')
    if env:return env
    class H(SimpleHTTPRequestHandler):
        def log_message(self,*a): pass
    os.chdir(ROOT)
    server=ThreadingHTTPServer(('127.0.0.1',0),H)
    threading.Thread(target=server.serve_forever,daemon=True).start()
    return f'http://127.0.0.1:{server.server_port}/Mar_de_Vidrio.html'

def prep(page,pid,name):
    page.evaluate("([id,name])=>{profiles=[{id,name,createdAt:Date.now(),updatedAt:Date.now()}];currentProfileId=id;saveProfiles();renderRedP2P();}",[pid,name])
    page.fill('#p2pSala',ROOM);page.fill('#p2pFrase',PHRASE)

def connect(page):
    page.click('#p2pBtn')

try:
    url=make_url();report['url']=url
    exe=os.environ.get('MDV_CHROMIUM') or shutil.which('chromium') or shutil.which('google-chrome') or shutil.which('chrome')
    with sync_playwright() as p:
        kwargs={'headless':True,'args':['--no-sandbox','--disable-dev-shm-usage']}
        if exe:kwargs['executable_path']=exe
        browser=p.chromium.launch(**kwargs)
        ca,cb=browser.new_context(),browser.new_context();a,b=ca.new_page(),cb.new_page()
        for label,page in [('A',a),('B',b)]:
            page.on('pageerror',lambda e,l=label: report['errors'].append(f'{l}:pageerror:{e}'))
            page.goto(url,wait_until='domcontentloaded',timeout=20000)
        prep(a,'paso5-a','Paso5 A');prep(b,'paso5-b','Paso5 B')
        b.evaluate("window.__mdvPaso5Recv=null;mdvP2P.on('paso5-probe',(d)=>window.__mdvPaso5Recv=d)")
        connect(a);connect(b)
        deadline=time.time()+35
        peersA=peersB=0
        while time.time()<deadline:
            peersA=a.evaluate("mdvRedP2PContext().peers.size")
            peersB=b.evaluate("mdvRedP2PContext().peers.size")
            if peersA>0 and peersB>0:break
            time.sleep(.5)
        report['checks']['peersA']=peersA;report['checks']['peersB']=peersB
        report['checks']['statusA']=a.locator('#p2pEstado').inner_text()
        report['checks']['statusB']=b.locator('#p2pEstado').inner_text()
        if not (peersA>0 and peersB>0):
            raise RuntimeError('No se formó el par WebRTC/Trystero en 35 s')
        nonce='probe-'+str(int(time.time()*1000))
        a.evaluate("n=>mdvP2P.send('paso5-probe',{nonce:n})",nonce)
        deadline=time.time()+10;got=None
        while time.time()<deadline:
            got=b.evaluate("window.__mdvPaso5Recv")
            if got:break
            time.sleep(.25)
        report['checks']['probeSent']=nonce;report['checks']['probeReceived']=got
        if not got or got.get('nonce')!=nonce:raise RuntimeError('El evento P2P real no llegó al segundo contexto')
        report['status']='pass';browser.close()
except Exception as e:
    msg=str(e);report['errors'].append(msg)
    if 'ERR_BLOCKED_BY_ADMINISTRATOR' in msg:report['status']='blocked-environment'
    elif 'No se formó el par' in msg:report['status']='blocked-or-transport-failed'
    else:report['status']='fail'
finally:
    if server:
        try:server.shutdown()
        except Exception:pass
    save()
    print(json.dumps(report,indent=2,ensure_ascii=False))
    if report['status']=='fail':raise SystemExit(2)
