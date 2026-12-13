"""Build data/exercises.json from yuhonas/free-exercise-db (public domain, Unlicense).

Usage: python3 tools/build-catalog.py path/to/free-exercise-db/dist/exercises.json

Each catalog entry is mapped onto one of Rakk's movement patterns so it slots into
the same grouping, progression increments and set/rep defaults as the built-in
library. Muscles are mapped onto the body-map keys the app already draws.
"""
import json, sys, re

KEEP_CATEGORIES = {"strength", "powerlifting", "olympic weightlifting", "strongman"}
SKIP_EQUIPMENT = {"foam roll"}

MUSCLE = {
    "chest": "chest", "shoulders": "shoulder", "biceps": "biceps", "forearms": "forearm",
    "abdominals": "abs", "quadriceps": "quads", "traps": "traps", "lats": "lats",
    "middle back": "midback", "triceps": "triceps", "lower back": "lowerback",
    "glutes": "glutes", "abductors": "glutes", "hamstrings": "hams", "calves": "calves",
    "neck": "traps",
}

def has(name, *words):
    return any(re.search(r"\b" + w, name) for w in words)

def pattern(x):
    m = x["primaryMuscles"][0]
    iso = x.get("mechanic") == "isolation"
    force = x.get("force")
    n = x["name"].lower()
    if m == "chest":
        return "chest-iso" if iso or has(n, "fly", "flye", "crossover") else "horiz-press"
    if m == "shoulders":
        if has(n, "reverse fl", "rear delt", "face pull"):
            return "rear-delt"
        if iso:
            return "lateral" if force != "pull" else "rear-delt"
        return "horiz-pull" if has(n, "upright row") else "vert-press"
    if m == "triceps":
        return "triceps"
    if m in ("biceps", "forearms"):
        return "biceps"
    if m in ("lats", "middle back", "traps"):
        if has(n, "row"):
            return "horiz-pull"
        return "vert-pull" if m == "lats" else "horiz-pull"
    if m == "quadriceps":
        if iso or has(n, "leg extension"):
            return "quad-iso"
        return "unilateral" if has(n, "lunge", "split", "step", "single") else "knee"
    if m == "hamstrings":
        return "ham-iso" if iso or has(n, "curl") else "hinge"
    if m in ("glutes", "abductors", "adductors"):
        return "glute"
    if m == "lower back":
        return "hinge"
    if m == "calves":
        return "calf"
    return "core"  # abdominals, neck

def flags(x, p):
    if x.get("equipment") != "barbell" or x.get("mechanic") != "compound":
        return []
    if p in ("knee", "hinge", "unilateral") or has(x["name"].lower(), "good morning", "deadlift", "clean", "snatch", "jerk"):
        return ["spine"]
    return []

def muscles(lst):
    out = []
    for m in lst:
        k = MUSCLE.get(m)
        if k and k not in out:
            out.append(k)
    return out

def main(src):
    data = json.load(open(src))
    out = []
    for x in data:
        if x.get("category") not in KEEP_CATEGORIES or x.get("equipment") in SKIP_EQUIPMENT:
            continue
        if not x.get("primaryMuscles"):
            continue
        p = pattern(x)
        mp = muscles(x["primaryMuscles"])
        ms = [m for m in muscles(x.get("secondaryMuscles", [])) if m not in mp]
        e = {"id": x["id"], "n": x["name"], "p": p, "mp": mp, "ms": ms,
             "eq": x.get("equipment") or "other", "lv": x.get("level") or "",
             "h": x.get("instructions") or [], "img": x.get("images") or []}
        eq = x.get("equipment")
        if eq == "barbell":
            e["bar"] = True
        elif eq == "e-z curl bar":
            e["bar"] = True
            e["barW"] = {"lb": 25, "kg": 10}
        f = flags(x, p)
        if f:
            e["f"] = f
        out.append(e)
    out.sort(key=lambda e: e["n"].lower())
    json.dump({"source": "https://github.com/yuhonas/free-exercise-db", "license": "Unlicense",
               "exercises": out}, open("data/exercises.json", "w"), separators=(",", ":"))
    print(len(out), "exercises written")

if __name__ == "__main__":
    main(sys.argv[1])
