from pathlib import Path
from zipfile import ZipFile,ZIP_DEFLATED
from subprocess import run
from shutil import copyfile
work=Path(__file__).resolve().parent
out=work.parent/'outputs'
src=work/'src'
files=['README.md','index.html','scene.js','app.js','style.css','build.mjs','素材说明.md']
files+=['assets/'+f.name for f in (src/'assets').iterdir() if f.suffix=='.webp']
copyfile(work/'preview.png',out/'圣诞拾光-预览.png')
name=out/'圣诞拾光-源码.zip'
with ZipFile(name,'w',ZIP_DEFLATED,compresslevel=9) as z:
    for f in files:z.write(src/f,'christmas-photo-tree/'+f)
with ZipFile(name,'r') as z:
    assert z.testzip() is None
    assert len(z.namelist())==len(files)
    z.extractall(work/'verify')
check=work/'verify'/'christmas-photo-tree'
run(['node','build.mjs','verify.html'],cwd=check,check=True)
assert (check/'verify.html').read_bytes()==(out/'圣诞拾光.html').read_bytes()
print('ZIP verified and rebuild identical')

