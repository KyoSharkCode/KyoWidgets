"""Saca de los estilos del Estudio 2026 (herramientas/estilos-estudio-2026.css) las reglas que usan los módulos compartidos
y las escribe en 2027/modulos.css, limitadas a .modulo y con los colores de 2027.
Uso (desde la raíz del repo): python3 herramientas/extraer-css-2027.py . bot.js ia.js contadores.js meta.js"""
import re, sys
repo = sys.argv[1]; mods = sys.argv[2:]
# el Estudio 2026 ya no existe como página: sus estilos están guardados en herramientas/estilos-estudio-2026.css
css = open(repo + '/herramientas/estilos-estudio-2026.css').read()
css = re.sub(r'/\*.*?\*/', '', css, flags=re.S)

clases = set(); ids = set()
for m in mods:
    s = open(repo + '/' + m).read()
    for cl in re.findall(r'class=\\?"([^"\\]+)\\?"', s) + re.findall(r"class=\\?'([^'\\]+)\\?'", s):
        clases.update(c for c in cl.split() if re.match(r'^[a-zA-Z][\w-]*$', c))
    clases.update(re.findall(r"classList\.(?:add|toggle|remove)\('([\w-]+)'", s))
    for c in re.findall(r"className = '([^']+)'", s): clases.update(c.split())
    ids.update(re.findall(r'id="([\w-]+)"', s))
# clases del Estudio 2026 que no son de los módulos (su propia estructura): fuera
FUERA = {'w', 'tabs', 'subtabs', 'grid', 'estado-pill', 'pill'}
clases -= FUERA

def parsea(texto):
    """[(selector, cuerpo)] y bloques @media como ('@media…', [(sel, cuerpo)])"""
    out, i = [], 0
    while i < len(texto):
        j = texto.find('{', i)
        if j < 0: break
        sel = texto[i:j].strip()
        if sel.startswith('@'):
            prof, k = 1, j + 1
            while prof:
                if texto[k] == '{': prof += 1
                elif texto[k] == '}': prof -= 1
                k += 1
            out.append((sel, parsea(texto[j + 1:k - 1]) if not sel.startswith('@keyframes') and not sel.startswith('@font-face') else texto[j + 1:k - 1]))
            i = k
        else:
            k = texto.find('}', j)
            out.append((sel, texto[j + 1:k].strip()))
            i = k + 1
    return out

def sirve(sel):
    if re.search(r'(^|[\s>+~,])(html|body|header|nav)\b', sel): return False
    cls = set(re.findall(r'\.([a-zA-Z][\w-]*)', sel))
    ids_ = set(re.findall(r'#([\w-]+)', sel))
    if cls & FUERA: return False
    if ids_ and not ids_ <= ids: return False
    if cls and cls <= clases | {'on', 'ok', 'mal', 'pend'}: return True
    if ids_ and ids_ <= ids: return True
    return False

def limita(sel):
    return ','.join('.modulo ' + s.strip() for s in sel.split(','))

partes, frames = [], set()
for sel, cuerpo in parsea(css):
    if sel.startswith('@media'):
        dentro = [limita(s) + '{' + c + '}' for s, c in cuerpo if sirve(s)]
        if dentro: partes.append(sel + '{' + ''.join(dentro) + '}')
    elif sel.startswith('@'):
        continue
    else:
        # un selector con varias partes: solo las que sirven
        utiles = [s for s in sel.split(',') if sirve(s.strip())]
        if utiles:
            partes.append(limita(','.join(utiles)) + '{' + cuerpo + '}')
            frames.update(re.findall(r'animation(?:-name)?:\s*([\w-]+)', cuerpo))
for sel, cuerpo in parsea(css):
    if sel.startswith('@keyframes') and sel.split()[1] in frames:
        partes.append(sel + '{' + cuerpo + '}')
# controles de formulario del 2026 (son globales allí): se copian solo para dentro de .modulo
for sel, cuerpo in parsea(css):
    if not sel.startswith('@') and re.fullmatch(r'[\w\s,\[\]=":.()#>-]+', sel) and re.search(r'\b(input|select|textarea|button|label|code|table|th|td|details|summary)\b', sel) and not re.search(r'\b(body|html|header|nav)\b', sel):
        if not any(sel in p for p in partes): partes.append(limita(sel) + '{' + cuerpo + '}')

cabeza = '''/* KyoWidgets · Estudio 2027 · estilos de las herramientas compartidas con el Estudio 2026
   (AletaBot, IA, Contadores, Meta…). Las piezas son las mismas que en 2026: aquí solo cambia su aspecto.
   Generado a partir del <style> de index.html: no se edita a mano. Si cambia 2026, se vuelve a generar con
   python3 herramientas/extraer-css-2027.py . bot.js ia.js contadores.js meta.js
   y limitado a .modulo para no tocar el resto del panel 2027. Los colores de 2026 se traducen a la paleta 2027. */
.modulo{
  --bg:var(--cs-abisal); --panel:var(--cs-abisal-2); --panel2:#0d1440; --line:rgba(111,227,240,.18); --line2:rgba(111,227,240,.38);
  --acc:var(--cs-coral); --acc2:var(--cs-bioluz); --pur:var(--cs-aleta); --txt:var(--cs-perla); --dim:#c9cfee; --faint:#9aa6d6;
  --ok:var(--cs-menta); --bad:var(--cs-coral-pastel); --ease-out:cubic-bezier(.23,1,.32,1);
  font-family:var(--cs-f-nombre);color:var(--txt)
}
'''
# colores fijos de 2026 → 2027 (naranja → coral, verde → menta, rosa → coral pastel)
TRADUCE = {'rgba(255,138,43,': 'rgba(255,111,97,', '#1a0d05': 'var(--cs-abisal)', '#ffd2ad': '#ffd0ca', '#ffd08a': '#ffd0ca',
           'rgba(74,222,128,': 'rgba(94,242,184,', '#b7f5cb': '#c6fbe6', 'rgba(255,143,163,': 'rgba(255,180,168,', '#ffc2cd': 'var(--cs-coral-pastel)'}
texto = '\n'.join(partes)
for a_, b_ in TRADUCE.items(): texto = texto.replace(a_, b_)
open(repo + '/2027/modulos.css', 'w').write(cabeza + texto + '\n')
print(len(partes), 'reglas;', len(clases), 'clases;', len(ids), 'ids')
