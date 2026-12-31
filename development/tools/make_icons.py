"""Generate original geometric icon artwork (requires Pillow)."""
from PIL import Image,ImageDraw
from pathlib import Path
out=Path(__file__).resolve().parents[1]/"assets"
out.mkdir(exist_ok=True)
im=Image.new("RGBA",(512,512),(0,0,0,0))
d=ImageDraw.Draw(im)
d.rounded_rectangle((14,14,498,498),radius=100,fill="#0b1624",outline="#345163",width=9)
for y,colors in [(100,["#ef8c94","#f9bf69","#75ddcb"]),(181,["#76aef8","#9fa6ff","#43b9ca"])]:
    for c,color in enumerate(colors):
        x=68+c*128
        d.rounded_rectangle((x,y,x+112,y+63),radius=13,fill=color)
        d.rounded_rectangle((x+10,y+9,x+102,y+15),radius=3,fill="#c9e6ef")
d.ellipse((277,295,335,353),fill="#edf3f7")
d.rounded_rectangle((107,406,405,455),radius=24,fill="#75ddcb")
for name,size in [("tile_icon",176),("mini",80),("app_pane",84),("icon",84)]:
    im.resize((size,size),Image.Resampling.LANCZOS).save(out/(name+".png"))
