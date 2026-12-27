import re,glob,shutil,sys
src,dst=sys.argv[1],sys.argv[2]
R=re.compile(r'(rbox\(1, 1, 1, [.\d]+, \d\)\)?)\.translate\(0, \.5, 0\)')
I=re.compile(r"(?:^|\b)(?:add\((?:[A-Z0-9]+, ?)?|remake\(|redoK\()'([a-z0-9]+)'",re.M)
ids=[]
for p in sorted(glob.glob(src+'/*.js')):
    s=open(p).read()
    if not R.search(s): continue
    marks=[(m.start(),m.group(1)) for m in I.finditer(s)]
    for m in R.finditer(s):
        c=[i for a,i in marks if a<m.start()]; i=c[-1] if c else '?'+p
        if i not in ids: ids.append(i)
    open(dst+'/'+p.split('/')[-1],'w').write(R.sub(r'\1',s))
print(len(ids),','.join(ids))
