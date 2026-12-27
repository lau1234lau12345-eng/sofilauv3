# Genera los sprites de caminata (32x48, 4 direcciones x 4 pasos)
from PIL import Image, ImageDraw
import os
W,H=32,48
OUT=os.path.dirname(os.path.abspath(__file__))
C=dict(linea=(45,20,28),piel=(246,190,150),piel_s=(218,150,112),ojo=(58,30,22),blanco=(255,245,235),
 rubor=(236,130,116),boca=(172,72,66),jean=(70,100,146),jean_s=(50,72,110),zapa=(52,40,48),suela=(226,218,205))
SOFI=dict(pelo=(150,104,64),pelo_s=(108,72,46),pelo_l=(190,144,94),ropa=(158,44,58),ropa_s=(116,28,44),
 saco=(146,146,156),saco_s=(110,108,122),bolso=(94,128,70),bolso_s=(64,92,50))
LAU=dict(pelo=(48,34,40),pelo_s=(30,20,28),pelo_l=(88,66,70),ropa=(46,42,52),ropa_s=(30,28,36),
 logo=(150,144,150),barba=(196,142,118),river=(244,242,240),river_s=(204,202,208),banda=(206,32,44),
 mochila=(188,48,46),mochila_s=(136,30,36))

def cuadro(quien,mirando,paso,prenda=None,extra=False):
    pal={**C,**(LAU if quien=='lau' else SOFI)}
    im=Image.new('RGBA',(W,H)); d=ImageDraw.Draw(im)
    R=lambda x0,y0,x1,y1,c: d.rectangle([x0,y0,x1,y1],fill=pal[c])
    E=lambda x0,y0,x1,y1,c: d.ellipse([x0,y0,x1,y1],fill=pal[c])
    P=lambda pts,c: [d.point(p,fill=pal[c]) for p in pts]
    sube = 1 if paso in (1,3) else 0          # rebote del cuerpo
    fase = {0:0,1:1,2:0,3:-1}[paso]           # pierna adelantada
    y=-sube
    lado = mirando in ('izq','der')

    # melena por detrás
    if quien!='lau' and mirando!='arriba':
        a,b=(9,23) if lado else (6,25)
        if lado: a,b=14,25      # perfil izquierdo: el pelo cae atrás
        R(a,12+y,b,32+y,'pelo_s')
        if quien=='rulos':
            for yy in range(14,33,4):
                E(a-2,yy+y,a+2,yy+4+y,'pelo_s'); E(b-2,yy+2+y,b+2,yy+6+y,'pelo_s')

    # piernas
    if lado:
        for f,c,zc in ((-fase,'jean_s','zapa'),(fase,'jean','zapa')):
            x=14-f*3
            alto = 1 if f<0 else 0
            R(x,35+y,x+3,43-alto,c); R(x-1,43-alto,x+3,45-alto,zc); R(x-1,45-alto,x+3,45-alto,'suela')
    else:
        for x,s in ((11,1),(17,-1)):
            alto = 2 if fase==s else 0
            R(x,35+y,x+3,43-alto,'jean'); R(x+(3 if s==1 else 0),36+y,x+(3 if s==1 else 0),43-alto,'jean_s')
            R(x,43-alto,x+3,45-alto,'zapa'); R(x,45-alto,x+3,45-alto,'suela')

    # torso y brazos
    if lado:
        R(12,24+y,20,36+y,'ropa'); R(18,25+y,20,36+y,'ropa_s')
        bx=14+fase*3
        d.line([(15,26+y),(bx+1,33+y)],fill=pal['ropa_s'],width=4); R(bx,33+y,bx+2,35+y,'piel')
        if quien=='lau': R(17,23+y,21,27+y,'ropa_s')
    else:
        R(10,24+y,21,36+y,'ropa'); R(10,35+y,21,36+y,'ropa_s')
        for x,s in ((7,1),(22,-1)):
            largo = 33 + (fase*s if fase else 0)
            R(x,25+y,x+2,largo+y,'ropa_s'); R(x,largo+1+y,x+2,largo+2+y,'piel')
        if quien=='lau':
            if mirando=='abajo':
                R(14,25+y,14,29+y,'logo'); R(17,25+y,17,29+y,'logo')   # cordones
                R(13,31+y,18,33+y,'logo'); R(15,31+y,16,32+y,'ropa')   # estampa
            else: E(11,23+y,20,30+y,'ropa_s')                          # capucha
        elif mirando=='abajo': R(14,24+y,17,25+y,'piel_s')
    if prenda=='gris':       # saco largo abierto
        if lado:
            R(12,24+y,20,39+y,'saco'); R(18,25+y,20,39+y,'saco_s'); R(12,25+y,12,34+y,'ropa')
            d.line([(15,26+y),(14+fase*3+1,33+y)],fill=pal['saco_s'],width=4); R(14+fase*3,33+y,14+fase*3+2,35+y,'piel')
        else:
            R(10,24+y,21,39+y,'saco'); R(10,38+y,21,39+y,'saco_s')
            if mirando=='abajo':
                R(14,24+y,17,37+y,'ropa'); R(13,25+y,13,39+y,'saco_s'); R(18,25+y,18,39+y,'saco_s'); R(14,24+y,17,25+y,'piel_s')
            for x,sg in ((7,1),(22,-1)):
                largo=33+(fase*sg if fase else 0)
                R(x,25+y,x+2,largo+y,'saco_s')
    if prenda=='river':      # camiseta blanca con la banda roja
        if lado:
            R(12,24+y,20,36+y,'river'); R(18,25+y,20,36+y,'river_s')
            bx=14+fase*3
            d.line([(15,26+y),(bx+1,33+y)],fill=pal['piel'],width=3); d.line([(15,26+y),(15+fase,29+y)],fill=pal['river_s'],width=4)
            d.line([(12,26+y),(20,34+y)],fill=pal['banda'],width=3)
            R(bx,33+y,bx+2,35+y,'piel')
        else:
            R(10,24+y,21,36+y,'river'); R(10,35+y,21,36+y,'river_s')
            for t in range(11):
                x = 10+t if mirando=='abajo' else 21-t
                R(x,25+y+t,x+1,27+y+t,'banda')
            for x,sg in ((7,1),(22,-1)):
                largo=33+(fase*sg if fase else 0)
                R(x,25+y,x+2,29+y,'river_s'); R(x,30+y,x+2,largo+2+y,'piel')
            if mirando=='abajo': R(14,24+y,17,25+y,'piel_s')
    if extra and quien=='lau':     # mochila roja
        if mirando=='abajo':
            for x in (11,19): R(x,24+y,x+1,32+y,'mochila')
            R(5,27+y,6,33+y,'mochila_s'); R(25,27+y,26,33+y,'mochila_s')
        elif mirando=='arriba':
            R(10,24+y,21,35+y,'mochila'); R(11,23+y,20,23+y,'mochila'); R(12,29+y,19,34+y,'mochila_s'); R(13,30+y,18,30+y,'logo')
        else:
            R(20,25+y,25,35+y,'mochila'); R(23,28+y,25,34+y,'mochila_s'); R(16,24+y,19,25+y,'mochila_s')
    R(14,22+y,17,24+y,'piel_s')

    # cabeza
    if mirando=='arriba': E(8,6+y,23,23+y,'pelo')
    else:
        E(9,8+y,22,23+y,'piel')
        if mirando=='abajo':
            for x in (12,18):
                R(x,16+y,x+1,18+y,'ojo'); P([(x,16+y)],'blanco'); R(x,14+y,x+1,14+y,'pelo_s')
            R(10,19+y,11,19+y,'rubor'); R(20,19+y,21,19+y,'rubor')
            R(15,21+y,16,21+y,'boca')
            if quien=='lau': P([(12,21+y),(13,22+y),(18,22+y),(19,21+y),(15,22+y),(16,22+y)],'barba'); P([(22,19+y)],'linea')
            else: P([(13,19+y),(18,19+y),(15,19+y)],'piel_s')
        else:   # perfil izquierdo
            R(11,16+y,12,18+y,'ojo'); P([(11,16+y)],'blanco'); R(11,14+y,13,14+y,'pelo_s')
            P([(8,18+y)],'piel'); R(12,19+y,13,19+y,'rubor'); R(10,21+y,11,21+y,'boca')
            if quien=='lau': P([(10,22+y),(12,22+y),(14,22+y)],'barba'); P([(19,19+y)],'linea')

    # pelo
    if quien=='lau':
        E(8,4+y,23,14+y,'pelo')
        for x,yy in ((8,7),(10,4),(14,3),(18,4),(21,6),(7,11),(21,11)):
            E(x,yy+y,x+3,yy+3+y,'pelo')
        if mirando=='abajo':
            R(8,11+y,9,16+y,'pelo'); R(22,11+y,23,16+y,'pelo'); P([(11,13+y),(12,12+y),(17,13+y),(20,13+y)],'pelo')
        elif mirando=='arriba': R(9,14+y,22,20+y,'pelo'); R(11,21+y,20,22+y,'pelo_s')
        else: E(17,9+y,24,21+y,'pelo'); R(10,11+y,15,12+y,'pelo')
        rulos=[(10,6),(15,4),(20,7),(12,9),(17,9),(8,9),(22,10)]
        if mirando=='arriba': rulos+=[(10,14),(15,13),(20,15),(12,18),(18,19)]
        if mirando in ('izq','der'): rulos+=[(19,13),(21,17),(17,17),(16,12)]
        for x,yy in rulos:
            P([(x,yy+y),(x+1,yy-1+y),(x+2,yy+y)],'pelo_l'); P([(x+1,yy+1+y),(x+2,yy+1+y)],'pelo_s')
    else:
        E(8,5+y,23,14+y,'pelo')
        if mirando=='abajo':
            R(7,11+y,9,27+y,'pelo'); R(22,11+y,24,27+y,'pelo')
            R(15,6+y,15,11+y,'pelo_s'); P([(10,13+y),(21,13+y)],'pelo')
        elif mirando=='arriba':
            R(7,11+y,24,31+y,'pelo'); R(15,6+y,15,16+y,'pelo_s')
        else:
            E(16,8+y,25,22+y,'pelo'); R(17,14+y,24,30+y,'pelo'); R(10,10+y,16,11+y,'pelo')
        if quien=='rulos':
            if mirando=='abajo': bultos=[(5,10),(5,15),(4,20),(5,25),(23,10),(23,15),(24,20),(23,25),(8,5),(12,3),(17,3),(21,5)]
            elif mirando=='arriba': bultos=[(5,10),(4,16),(5,22),(5,28),(23,10),(24,16),(23,22),(23,28),(10,29),(15,30),(19,29),(8,5),(12,3),(17,3),(21,5)]
            else: bultos=[(9,4),(14,3),(19,5),(22,10),(23,15),(23,20),(22,26),(17,29),(15,23)]
            for x,yy in bultos:
                E(x,yy+y,x+4,yy+4+y,'pelo'); P([(x+1,yy+1+y),(x+2,yy+1+y)],'pelo_l'); P([(x+2,yy+3+y),(x+3,yy+3+y)],'pelo_s')
            if mirando=='arriba':
                for x,yy in ((11,11),(18,13),(13,18),(19,21),(10,23),(15,25)):
                    P([(x,yy+y),(x+1,yy+y),(x-1,yy+1+y)],'pelo_l'); P([(x,yy+2+y),(x+1,yy+2+y),(x+2,yy+1+y)],'pelo_s')
        else:
            if mirando=='abajo': lineas=[(8,12,25),(23,12,25),(11,7,10),(20,7,10)]; luz=[(11,8,10),(8,14,19)]
            elif mirando=='arriba': lineas=[(10,12,29),(21,12,29),(15,18,30)]; luz=[(12,9,17),(18,11,22)]
            else: lineas=[(19,13,28),(23,15,27)]; luz=[(17,8,14),(21,18,24)]
            for x,a,b in lineas: R(x,a+y,x,b+y,'pelo_s')
            for x,a,b in luz: R(x,a+y,x,b+y,'pelo_l')

    if extra and quien!='lau':
        if mirando in ('abajo','arriba'):
            frente = mirando=='abajo'
            d.line([(12,25+y),(23,34+y)] if frente else [(19,29+y),(8,35+y)],fill=pal['bolso_s'],width=1)
            x = 20 if frente else 5
            R(x,33+y,x+6,39+y,'bolso'); R(x,33+y,x+6,35+y,'bolso_s'); P([(x+3,36+y)],'blanco')
        else:
            d.line([(14,25+y),(18,33+y)],fill=pal['bolso_s'],width=1)
            R(15,33+y,21,39+y,'bolso'); R(15,33+y,21,35+y,'bolso_s'); P([(18,36+y)],'blanco')

    # contorno
    a=im.getchannel('A'); borde=Image.new('RGBA',(W,H))
    for x in range(W):
        for yy in range(H):
            if not a.getpixel((x,yy)) and any(0<=x+i<W and 0<=yy+j<H and a.getpixel((x+i,yy+j)) for i,j in ((1,0),(-1,0),(0,1),(0,-1))):
                borde.putpixel((x,yy),C['linea']+(255,))
    borde.alpha_composite(im)
    if mirando=='der': borde=borde.transpose(Image.FLIP_LEFT_RIGHT)
    return borde

DIRS=['abajo','izq','der','arriba']   # filas de la hoja; columnas = 4 pasos
JUEGO=os.path.join(OUT,'assets','caminata')
os.makedirs(JUEGO,exist_ok=True)
def hoja(q,prenda,extra):
    h=Image.new('RGBA',(W*4,H*4))
    for f,m in enumerate(DIRS):
        for p in range(4): h.paste(cuadro(q,m,p,prenda,extra),(p*W,f*H))
    return h
for q,n in (('rulos','sofi-rulos'),('lisa','sofi-lisa')):
    for prenda in ('roja','gris'):
        for extra in (0,1): hoja(q,prenda,extra).save(f'{JUEGO}/{n}-{prenda}-{extra}.png')
for prenda in ('buzo','river'):
    for extra in (0,1): hoja('lau',prenda,extra).save(f'{JUEGO}/lau-{prenda}-{extra}.png')
