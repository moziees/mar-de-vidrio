#!/usr/bin/env python3
from pathlib import Path
import os, shutil
from playwright.sync_api import sync_playwright
root=Path(__file__).resolve().parents[1]
url=os.environ.get('MDV_E2E_URL') or (root/'Mar_de_Vidrio.html').as_uri()
exe=os.environ.get('MDV_CHROMIUM') or shutil.which('chromium') or shutil.which('google-chrome') or shutil.which('chrome')
errors=[];console=[]
with sync_playwright() as p:
  kwargs=dict(headless=True,args=['--no-sandbox','--disable-dev-shm-usage','--allow-file-access-from-files'])
  if exe: kwargs['executable_path']=exe
  browser=p.chromium.launch(**kwargs)
  page=browser.new_page()
  page.on('console',lambda msg: console.append((msg.type,msg.text)))
  page.on('pageerror',lambda e: errors.append(str(e)))
  page.goto(url,wait_until='domcontentloaded',timeout=20000)
  page.wait_for_timeout(2500)
  checks={
    'title':page.title(),
    'chatInput':page.locator('#chatInput').count(),
    'secFunciones':page.locator('#sec-funciones').count(),
    'preflight':page.evaluate("typeof mdvDistribucionPreflightCompleto==='function'"),
    'distBox':page.locator('#mdvDistBox').count(),
  }
  print('URL',url);print('CHECKS',checks);print('PAGE_ERRORS',errors);print('CONSOLE_ERRORS',[x for x in console if x[0]=='error'][:20])
  browser.close()
  if errors or not all([checks['chatInput'],checks['secFunciones'],checks['preflight'],checks['distBox']]): raise SystemExit(2)
