def apply(root):
 p=root/'build.py'
 t=p.read_text()
 anchor="# Stable revision and complete offline cache; never cache API responses or OAuth."
 assert anchor in t
 t=t.replace(anchor,'''# Classic game scripts must arrive together: a partially loaded release can leave
# the starter and movement engine without runtime dependencies.
html=files['/index.html']['body']
classic=re.findall(r'<script src="([^"]+\\.js)"></script>',html)
assert classic and all('/'+name in files for name in classic)
combined=';\\n'.join(files['/'+name]['body'] for name in classic)
files['/aetheria-app.js']={'type':'text/javascript; charset=utf-8','body':combined}
first='<script src="'+classic[0]+'"></script>'
html=html.replace(first,'<script src="aetheria-app.js"></script>',1)
for name in classic[1:]:html=html.replace('<script src="'+name+'"></script>','',1)
files['/index.html']['body']=html
bundled={'/'+name for name in classic}
'''+anchor,1)
 t=t.replace("if k not in ('/index.html','/sw.js') and not k.endswith('.txt')","if k not in ('/index.html','/sw.js') and k not in bundled and not k.endswith('.txt')",1)
 p.write_text(t)
