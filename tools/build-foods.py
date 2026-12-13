"""Build data/foods.json from USDA SR28 (public domain).

Source: the fda-nutrient-database npm package, which ships ABBREV.txt and
FOOD_DES.txt from USDA National Nutrient Database for Standard Reference,
Release 28. Usage: python3 tools/build-foods.py <dir with the two .txt files>

Each row: [name, kcal, protein, carbs, fat, grams1, serving1, grams2, serving2]
with nutrients per 100 g.
"""
import json, os, sys

src = sys.argv[1]
def rows(name):
    with open(os.path.join(src, name), encoding="latin-1") as f:
        for line in f:
            yield [c.strip("~") for c in line.rstrip("\r\n").split("^")]

group = {}; long = {}
for r in rows("FOOD_DES.txt"):
    group[r[0]] = r[1]; long[r[0]] = r[2]

def num(x):
    try: return round(float(x), 1)
    except ValueError: return 0

out = []
for r in rows("ABBREV.txt"):
    nid = r[0]
    if group.get(nid) == "0300":      # baby foods
        continue
    kcal = num(r[3])
    if not kcal and not num(r[4]):
        continue                      # water, plain tea and the like
    serv = []
    for g, d in ((r[-5], r[-4]), (r[-3], r[-2])):
        if num(g) > 0 and d:
            serv += [num(g), d]
    row = [long[nid], int(round(kcal)), num(r[4]), num(r[7]), num(r[5])] + serv
    out.append(row)

out.sort(key=lambda x: x[0].lower())
dst = os.path.join(os.path.dirname(__file__), "..", "data", "foods.json")
with open(dst, "w") as f:
    json.dump(out, f, separators=(",", ":"))
print(len(out), "foods,", os.path.getsize(dst) // 1024, "KB")
