import os, hashlib
root = r'docs/MRX Genius Cloud Unified R6.1/closure-sprint-2026-11-17/tool-057-evidence-2026-11-27'
items = []
for d, _, fs in os.walk(root):
    for f in fs:
        p = os.path.join(d, f)
        rel = os.path.relpath(p, root).replace('\\','/')
        if rel == 'SHA256SUMS': continue
        items.append((rel, hashlib.sha256(open(p,'rb').read()).hexdigest()))
items.sort()
open(os.path.join(root,'SHA256SUMS'),'w',encoding='utf-8',newline='\n').write(''.join(f'{h}  {r}\n' for r,h in items))
print('files', len(items))
print(open(os.path.join(root,'SHA256SUMS'),encoding='utf-8').read()[:600])