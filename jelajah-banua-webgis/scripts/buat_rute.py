#!/usr/bin/env python3
import json
import math
import os
import re
import sys
import time
import urllib.error
import urllib.request

BASE_DIR = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', 'jelajah-banua-webgis'))
WISATA_FILE = os.path.join(BASE_DIR, 'layers', 'DestinasiWisata_3.js')
INAP_FILE = os.path.join(BASE_DIR, 'layers', 'Penginapan_4.js')
OUT_FILE = os.path.join(BASE_DIR, 'data', 'rute.json')

OSRM = 'https://router.project-osrm.org/route/v1/driving/'
USER_AGENT = 'JelajahBanua-UAS/1.0'
DELAY = 1.2   


def norm(s):
    return str(s or '').strip().lower()


def load_geojson(path):
    with open(path, encoding='utf-8') as f:
        txt = f.read()
    return json.loads(txt[txt.index('{'):txt.rindex('}') + 1])


def lonlat(feat):
    p = feat.get('properties') or {}
    try:
        lat = float(str(p.get('latitude')).replace(',', '.'))
        lon = float(str(p.get('longitude')).replace(',', '.'))
        if -5 < lon < 0 and 113 < lat < 118:      
            lat, lon = lon, lat
        if abs(lat) <= 90 and abs(lon) <= 180:
            return lon, lat
    except (TypeError, ValueError):
        pass
    x, y = feat['geometry']['coordinates'][:2]
    if abs(x) <= 180 and abs(y) <= 90:
        return x, y
    r = 6378137.0                                 
    return math.degrees(x / r), math.degrees(2 * math.atan(math.exp(y / r)) - math.pi / 2)


def nearby_names(props):
    out = []
    for k in sorted(props):
        if re.match(r'^penginapan', k, re.I) and props[k]:
            out.append(re.sub(r'\s*\([^)]*\)\s*$', '', str(props[k])).strip())
    return out


def fetch_route(a, b):
    url = '%s%.6f,%.6f;%.6f,%.6f?overview=full&geometries=geojson&steps=false' % (OSRM, a[0], a[1], b[0], b[1])
    req = urllib.request.Request(url, headers={'User-Agent': USER_AGENT})
    for attempt in range(3):
        try:
            with urllib.request.urlopen(req, timeout=30) as r:
                data = json.load(r)
            if data.get('code') == 'Ok' and data.get('routes'):
                rt = data['routes'][0]
                coords = [[round(x, 5), round(y, 5)] for x, y in rt['geometry']['coordinates']]
                return {'d': round(rt['distance']), 't': round(rt['duration']), 'g': coords}
            print('   OSRM menjawab:', data.get('code'))
            return None
        except (urllib.error.URLError, TimeoutError, json.JSONDecodeError) as e:
            print('   gagal (percobaan %d): %s' % (attempt + 1, e))
            time.sleep(3 * (attempt + 1))
    return None


def save(routes):
    os.makedirs(os.path.dirname(OUT_FILE), exist_ok=True)
    with open(OUT_FILE, 'w', encoding='utf-8') as f:
        json.dump(routes, f, ensure_ascii=False, separators=(',', ':'))


def main():
    wisata = load_geojson(WISATA_FILE)['features']
    inap = load_geojson(INAP_FILE)['features']
    inap_by_name = {norm(f['properties'].get('nama_penginapan')): f for f in inap}

    routes = {}
    if os.path.exists(OUT_FILE):
        with open(OUT_FILE, encoding='utf-8') as f:
            routes = json.load(f)

    tasks, missing = [], []
    for w in wisata:
        wname = str(w['properties'].get('nama_tempat') or '').strip()
        for n in nearby_names(w['properties']):
            p = inap_by_name.get(norm(n))
            if not p:
                missing.append('%s -> %s' % (wname, n))
                continue
            key = norm(wname) + '||' + norm(p['properties'].get('nama_penginapan'))
            tasks.append((key, wname, p['properties'].get('nama_penginapan'), lonlat(p), lonlat(w)))

    todo = [t for t in tasks if t[0] not in routes]
    print('Total pasangan: %d | sudah ada: %d | akan dihitung: %d' % (len(tasks), len(tasks) - len(todo), len(todo)))
    if missing:
        print('Penginapan tidak ketemu di layer (dilewati):')
        for m in missing:
            print('  -', m)

    failed = []
    try:
        for i, (key, wname, pname, a, b) in enumerate(todo, 1):
            print('[%d/%d] %s  <-  %s' % (i, len(todo), wname, pname))
            r = fetch_route(a, b)
            if r:
                routes[key] = r
            else:
                failed.append(key)
            if i % 10 == 0:
                save(routes)
            time.sleep(DELAY)
    except KeyboardInterrupt:
        print('\nDihentikan. Hasil sementara disimpan.')
    finally:
        save(routes)

    print('\nSelesai. Rute tersimpan: %d di %s' % (len(routes), OUT_FILE))
    if failed:
        print('Gagal %d rute. Jalankan ulang skrip ini untuk mengulang yang gagal.' % len(failed))
    return 0


if __name__ == '__main__':
    sys.exit(main())