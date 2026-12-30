# One-off helper: print chain branches whose name or city matches the given words (from the chains' public Stores files).
import sys, re, json, gzip, io, zipfile
sys.path.insert(0, 'scripts')
import update_prices as U

def stores_xml(raw):
    if raw[:2] == b'\x1f\x8b': raw = gzip.decompress(raw)
    elif raw[:2] == b'PK': z = zipfile.ZipFile(io.BytesIO(raw)); raw = z.read(z.namelist()[0])
    for enc in ('utf-8', 'utf-16', 'cp1255'):
        try: return raw.decode(enc)
        except Exception: pass
    return raw.decode('utf-8', 'replace')

def cerberus_stores(user, password=''):
    op = U.opener(); base = 'https://url.publishedprices.co.il'
    h = U.get(op, base + '/login').decode('utf-8', 'replace')
    tok = re.search(r'name="csrftoken" content="([^"]+)"', h).group(1)
    U.get(op, base + '/login/user', {'r': '', 'username': user, 'password': password, 'Submit': 'Sign in', 'csrftoken': tok})
    h = U.get(op, base + '/file').decode('utf-8', 'replace')
    tok = re.search(r'name="csrftoken" content="([^"]+)"', h).group(1)
    j = json.loads(U.get(op, base + '/file/json/dir', {'sEcho': '1', 'iColumns': '5', 'iDisplayStart': '0', 'iDisplayLength': '100000', 'sSearch': '', 'cd': '/', 'csrftoken': tok}))
    names = sorted(x['name'] for x in j['aaData'] if x['name'].lower().startswith('stores'))
    return stores_xml(U.get(op, base + '/file/d/' + names[-1])) if names else ''

words = sys.argv[1:]
try:
    op = U.opener()
    html = U.get(op, 'https://prices.shufersal.co.il/FileObject/UpdateCategory?catID=5&storeId=0').decode('utf-8', 'replace')
    links = re.findall(r'href="(https://[^"]+\.(?:gz|xml)[^"]*)"', html)
    x = stores_xml(U.get(op, links[0].replace('&amp;', '&'))) if links else ''
    for blk in re.findall(r'<STORE>(.*?)</STORE>', x, re.S | re.I):
        t = re.sub(r'\s+', ' ', re.sub(r'<[^>]+>', ' | ', blk))
        if any(w in t for w in words):
            sid = (re.search(r'<STOREID>\s*(\d+)', blk, re.I) or [None, '?'])[1]
            print('Shufersal', sid, t[:220])
except Exception as e:
    print('Shufersal error', e)
for chain, user in (('RamiLevi', 'RamiLevi'), ('osherad', 'osherad'), ('yohananof', 'yohananof'), ('Keshet', 'Keshet'), ('TivTaam', 'TivTaam'), ('Stop_Market', 'Stop_Market'), ('politzer', 'politzer'), ('freshmarket', 'freshmarket')):
    try:
        x = stores_xml(cerberus_stores(user).encode()) if False else cerberus_stores(user)
    except Exception as e:
        print(chain, 'error', e); continue
    for blk in re.findall(r'<Store>(.*?)</Store>', x, re.S | re.I) or re.findall(r'<Branch>(.*?)</Branch>', x, re.S | re.I):
        t = re.sub(r'\s+', ' ', re.sub(r'<[^>]+>', ' | ', blk))
        if any(w in t for w in words):
            sid = (re.search(r'<StoreID>\s*(\d+)', blk, re.I) or [None, '?'])[1]
            print(chain, sid, t[:220])
