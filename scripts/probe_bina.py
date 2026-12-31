# One-off helper: list a binaprojects chain's files and print its branches matching given words.
import sys, re, json, gzip, io, zipfile, urllib.request, urllib.parse
host = sys.argv[1]; words = sys.argv[2:]
base = f'https://{host}.binaprojects.com'
def get(url, data=None):
    req = urllib.request.Request(url, data=urllib.parse.urlencode(data).encode() if data else None, headers={'User-Agent': 'Mozilla/5.0'})
    return urllib.request.urlopen(req, timeout=60).read()
raw = get(base + '/MainIO_Hok.aspx', {'WStore': '', 'WDate': '', 'WFileType': '0'})
try: files = json.loads(raw)
except Exception: print('not json:', raw[:300]); sys.exit()
names = [f.get('FileNm') for f in files]
print('files', len(names), names[:5])
st = [n for n in names if n and n.lower().startswith('store')]
print('stores files', st[:3])
if not st: sys.exit()
d = json.loads(get(base + '/Download.aspx?FileNm=' + st[0]))
url = d[0]['SPath'] if isinstance(d, list) else d['SPath']
b = get(url)
if b[:2] == b'PK': z = zipfile.ZipFile(io.BytesIO(b)); b = z.read(z.namelist()[0])
elif b[:2] == b'\x1f\x8b': b = gzip.decompress(b)
x = b.decode('utf-8', 'replace')
for blk in re.findall(r'<Store>(.*?)</Store>', x, re.S | re.I):
    t = re.sub(r'\s+', ' ', re.sub(r'<[^>]+>', ' | ', blk))
    if any(w in t for w in words): print(t[:240])
