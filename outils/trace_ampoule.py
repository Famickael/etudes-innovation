"""Génère la ligne jaune de l'accueil (span.heros-trace de index.html) : un seul trait posé sur un plan
incliné vu en perspective. Il part du premier plan, s'éloigne, fait le tour du verre de l'ampoule au loin
et revient en se croisant au culot. Le trait s'amincit avec la distance ; un masque le révèle du début à la fin."""
import math, re, sys
INCL = math.radians(40)      # inclinaison du plan (0 = debout face à nous, 90 = couché à plat)
P = 1100                     # distance de l'œil : plus elle est courte, plus la fuite est marquée
L, H = 640, 720              # cadre du dessin
EP = 9                       # épaisseur du trait au premier plan
R, C = 330, 1160             # rayon et centre du verre, sur le plan
def f(v): return ('%.1f' % v).rstrip('0').rstrip('.')
def proj(x, t):
    s = P / (P + t * math.sin(INCL))
    return L / 2 + x * s, H - 20 - t * math.cos(INCL) * s, s
def cercle(a): return (R * math.cos(math.radians(a)), C + R * math.sin(math.radians(a)))
# points de passage sur le plan : montée du col à gauche, tour du verre, descente du col à droite
# points de passage sur le plan : le trait part du premier plan à gauche, croise vers le culot, fait le tour du verre
# et revient en croisant de nouveau, vers le premier plan à droite (une ampoule dessinée d'un seul geste)
aller = [(-400, -220), (-320, 60), (-170, 340), (0, 560), (64, 680), (78, 800), (150, 900)]
tour = [cercle(a) for a in range(-40, 221, 13)]
pts = aller + tour + [(-x, t) for x, t in reversed(aller)]
def spline(p, n=10):
    q = [p[0]] + p + [p[-1]]; out = []
    for i in range(1, len(q) - 2):
        p0, p1, p2, p3 = q[i - 1], q[i], q[i + 1], q[i + 2]
        for k in range(n):
            u = k / n
            out.append(tuple(.5 * (2 * p1[j] + (-p0[j] + p2[j]) * u + (2 * p0[j] - 5 * p1[j] + 4 * p2[j] - p3[j]) * u * u + (-p0[j] + 3 * p1[j] - 3 * p2[j] + p3[j]) * u ** 3) for j in (0, 1)))
    return out + [p[-1]]
ligne = [proj(x, t) for x, t in spline(pts)]
# le trait visible : petits tronçons, chacun à l'épaisseur de sa distance
PAS = 3; troncons = []
for i in range(0, len(ligne) - 1, PAS):
    bout = ligne[i:i + PAS + 1]; s = sum(b[2] for b in bout) / len(bout)
    troncons.append('<path stroke-width="%s" d="M%s"/>' % (f(EP * s), 'L'.join('%s %s' % (f(x), f(y)) for x, y, _ in bout)))
fil = 'M' + 'L'.join('%s %s' % (f(x), f(y)) for x, y, _ in ligne)
# les rayons, au-delà du verre, tracés à la fin
rayons = []
for n, a in enumerate((90, 52, 128, 16, 164)):
    c, s_ = math.cos(math.radians(a)), math.sin(math.radians(a))
    a1 = proj((R + 80) * c, C + (R + 80) * s_); a2 = proj((R + 210) * c, C + (R + 210) * s_)
    rayons.append('<path class="trace-rayon trace-rayon-%d" pathLength="1" stroke-width="%s" d="M%s %sL%s %s"/>' % (n + 1, f(EP * (a1[2] + a2[2]) / 2), f(a1[0]), f(a1[1]), f(a2[0]), f(a2[1])))
html = ('<span class="heros-trace" aria-hidden="true"><svg viewBox="0 0 %d %d" preserveAspectRatio="xMidYMax meet">'
        '<defs><linearGradient id="trace-fond" gradientUnits="userSpaceOnUse" x1="0" y1="%d" x2="0" y2="0"><stop offset="0" stop-color="#fff"/><stop offset="1" stop-color="#777"/></linearGradient>'
        '<mask id="trace-masque" maskUnits="userSpaceOnUse" x="-40" y="-40" width="%d" height="%d"><path class="trace-fil" pathLength="1" d="%s"/></mask></defs>'
        '<g class="trace-trait" mask="url(#trace-masque)">%s</g><g class="trace-rayons">%s</g></svg></span>') % (L, H, H, L + 80, H + 80, fil, ''.join(troncons), ''.join(rayons))
if __name__ == '__main__':
    p = sys.argv[1] + '/index.html'; s = open(p).read()
    s, n = re.subn(r'<span class="heros-trace" aria-hidden="true">.*?</svg></span>', lambda m: html, s, count=1, flags=re.S)
    assert n == 1
    open(p, 'w').write(s); sys.stderr.write('%d tronçons, %d octets\n' % (len(troncons), len(html)))
