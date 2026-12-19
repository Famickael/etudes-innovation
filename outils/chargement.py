"""Génère le balisage du chargement du portail : le carré jaune du logo OPCO EP est modelé en plusieurs
formes avant de devenir l'ampoule. Toutes les formes ont 12 segments de Bézier, pour passer de l'une à l'autre."""
import math, re, sys
CX, CY = 146.5, 85.5   # centre du verre de l'ampoule dans la scène (293 × 190)
def f(v): return ('%.2f' % v).rstrip('0').rstrip('.')
def chemin(pts, ctrl):
    n = len(pts); d = 'M%s %s' % (f(pts[0][0]), f(pts[0][1]))
    for i in range(n):
        c1, c2 = ctrl[i]; p = pts[(i + 1) % n]
        d += 'C%s %s %s %s %s %s' % tuple(f(v) for v in (c1[0], c1[1], c2[0], c2[1], p[0], p[1]))
    return d + 'Z'
def droit(pts):
    n = len(pts); ctrl = []
    for i in range(n):
        a, b = pts[i], pts[(i + 1) % n]
        ctrl.append(((a[0] + (b[0] - a[0]) / 3, a[1] + (b[1] - a[1]) / 3), (a[0] + 2 * (b[0] - a[0]) / 3, a[1] + 2 * (b[1] - a[1]) / 3)))
    return chemin(pts, ctrl)
def souple(pts, t=.5):
    n = len(pts); ctrl = []
    for i in range(n):
        p0, p1, p2, p3 = pts[i - 1], pts[i], pts[(i + 1) % n], pts[(i + 2) % n]
        ctrl.append(((p1[0] + (p2[0] - p0[0]) * t / 3, p1[1] + (p2[1] - p0[1]) * t / 3), (p2[0] - (p3[0] - p1[0]) * t / 3, p2[1] - (p3[1] - p1[1]) * t / 3)))
    return chemin(pts, ctrl)
def carre(cx, cy, c):
    h = c / 2
    return droit([(cx, cy - h), (cx + h, cy - h), (cx + h, cy), (cx + h, cy + h), (cx + h / 1.5, cy + h), (cx + h / 3, cy + h), (cx, cy + h),
                  (cx - h / 3, cy + h), (cx - h / 1.5, cy + h), (cx - h, cy + h), (cx - h, cy), (cx - h, cy - h)])
ANGLES = [-90, -45, 0, 45, 62, 76, 90, 104, 118, 135, 180, 225]
def ellipse(a, b, cy=CY):
    """Ellipse exacte : tangentes de longueur 4/3·tan(Δθ/4)."""
    pts, ctrl = [], []
    for g in ANGLES: pts.append((CX + a * math.cos(math.radians(g)), cy + b * math.sin(math.radians(g))))
    n = len(ANGLES)
    for i in range(n):
        g1 = math.radians(ANGLES[i]); g2 = math.radians(ANGLES[(i + 1) % n] + (360 if i == n - 1 else 0))
        k = 4 / 3 * math.tan((g2 - g1) / 4)
        ctrl.append(((pts[i][0] - k * a * math.sin(g1), pts[i][1] + k * b * math.cos(g1)),
                     (CX + a * math.cos(g2) + k * a * math.sin(g2), cy + b * math.sin(g2) - k * b * math.cos(g2))))
    return chemin(pts, ctrl)
def super_(a, b, e, cy=CY, t=.5):
    pts = []
    for g in ANGLES:
        c, s = math.cos(math.radians(g)), math.sin(math.radians(g))
        r = (abs(c / a) ** e + abs(s / b) ** e) ** (-1 / e)
        pts.append((CX + r * c, cy + r * s))
    return souple(pts, t)
def ampoule():
    R = 24.2
    def v(g): return (CX + R * math.cos(math.radians(g)), CY + R * math.sin(math.radians(g)))
    d = [v(-90), v(-45), v(0), v(42), (158.6, 110.5), (157.3, 127.5), (146.5, 130.2)]
    g = [(2 * CX - x, y) for x, y in d[1:6]][::-1]
    return souple(d + g, .55)
PETIT = carre(95.5, 29, 23)
FORMES = [PETIT, carre(CX, CY, 48.4), ellipse(24.2, 24.2), super_(30, 30, 1.25), ellipse(17.5, 30, CY + 4), super_(29, 21, 4, CY + 2), ellipse(24.2, 24.2), ampoule()]
# durées (s) : trajet, puis chaque remodelage, avec un court arrêt sur chaque forme
ETAPES = [(.75, PETIT, FORMES[1])]
for a, b in zip(FORMES[1:], FORMES[2:]): ETAPES += [(.07, a, a), (.27, a, b)]
total = sum(e[0] for e in ETAPES); t = 0; temps = ['0']; valeurs = [ETAPES[0][1]]; courbes = []
for dur, a, b in ETAPES:
    t += dur; temps.append(f(min(1, t / total)) if abs(t - total) > 1e-6 else '1'); valeurs.append(b)
    courbes.append('.45 0 .2 1' if a != b else '0 0 1 1')
VERRE = "M12 2.4a6.6 6.6 0 0 0-4 11.85c.8.6 1.25 1.45 1.25 2.35h5.5c0-.9.45-1.75 1.25-2.35A6.6 6.6 0 0 0 12 2.4z"
RAYONS = ["M12-.6V-3.2", "M18.8 2.2l1.85-1.85", "M5.2 2.2L3.35.35", "M21.6 9h2.6", "M2.4 9H-.2"]
DEBUT = 1.2
html = '''<div class="chargement" aria-hidden="true">
  <span class="chargement-scene">
    <img class="ch-logo" src="%sassets/opco-ep.png" alt="" width="293" height="190">
    <span class="ch-tuile"></span>
    <svg class="ch-dessin" viewBox="0 0 293 190">
      <defs><radialGradient id="ch-lueur"><stop offset="0" stop-color="#ffd400" stop-opacity=".55"/><stop offset=".55" stop-color="#ffd400" stop-opacity=".16"/><stop offset="1" stop-color="#ffd400" stop-opacity="0"/></radialGradient></defs>
      <circle class="ch-halo" cx="146.5" cy="85.5" r="62" fill="url(#ch-lueur)"/>
      <path class="ch-forme" fill="#ffd400" d="%s"><animate attributeName="d" begin="%ss" dur="%ss" fill="freeze" calcMode="spline" keyTimes="%s" keySplines="%s" values="%s"/></path>
      <g transform="translate(108.5 57) scale(3.16667)" fill="none" stroke="#ffd400" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round">
        <path class="ch-creux" d="%s" fill="#111156" stroke="none"/>
        <path class="ch-eclat" d="%s" fill="#fff3b0" stroke="none"/>
        <g class="ch-trait"><path d="%s"/><path d="M9.5 19.4h5M10.6 22h2.8"/></g>
        %s
      </g>
    </svg>
  </span>
  <p class="chargement-mot">portail innovation</p>
  <span class="chargement-jauge"><span></span></span>
</div>''' % ('%s', PETIT, f(DEBUT), f(total), ';'.join(temps), ';'.join(courbes), ';'.join(valeurs), VERRE, VERRE, VERRE,
             ''.join('<path class="ch-rayon ch-rayon-%d" d="%s"/>' % (i + 1, r) for i, r in enumerate(RAYONS)))
sys.stderr.write('fin du modelage : %.2f s\n' % (DEBUT + total))
if __name__ == '__main__':
    depot = sys.argv[1]
    for page, racine in [('index.html', ''), ('actualites/index.html', '../'), ('agenda/index.html', '../'), ('decouverte/index.html', '../'), ('demarche/index.html', '../'), ('modules/index.html', '../')]:
        p = depot + '/' + page; s = open(p).read()
        s, n = re.subn(r'<div class="chargement" aria-hidden="true">.*?\n</div>', lambda m: html % racine, s, count=1, flags=re.S)
        assert n == 1, page
        open(p, 'w').write(s)
