"""Daily price update for "הסל הזול".

Downloads the official price-transparency files (Israel's Food Law) for the
stores that serve Tzur Hadassah, parses them, and writes docs/catalog.json
for the calculator site. Standard library only.
"""
import gzip, io, json, re, sys, os, datetime, http.cookiejar, urllib.request, urllib.parse
import xml.etree.ElementTree as ET
from collections import Counter

OUT = os.path.join(os.path.dirname(__file__), '..', 'docs')
LOCAL = os.path.join(os.path.dirname(__file__), '..', 'data', 'local')  # copies fetched from Israel (chains that block servers abroad)
LOCAL_MAX_DAYS = 3
UA = 'Mozilla/5.0 (hasal-hazol price updater)'
NOW = (datetime.datetime.now(datetime.timezone.utc) + datetime.timedelta(hours=2)).replace(tzinfo=None)

# id, kind, params, how it is shown on the site
STORES = [
    ('SH', 'shufersal', {'store': '413'}, {'name': 'שופרסל אונליין', 'mode': 'delivery', 'fee': 35.9, 'min': 250, 'area': 'delivery'}),
    ('CO', 'carrefour', {'store': '471'}, {'name': 'קרפור אונליין', 'mode': 'delivery', 'fee': 35.9, 'min': 200, 'area': 'delivery'}),
    ('VI', 'laib', {'code': '7290696200003001097'}, {'name': 'ויקטורי אונליין', 'mode': 'delivery', 'fee': 35.9, 'min': 250, 'area': 'delivery', 'note': 'דמי המשלוח הם הערכה'}),
    # Tzur Hadassah area
    ('CB', 'carrefour', {'store': '033'}, {'name': 'קרפור היפר בית שמש', 'mode': 'store', 'area': 'bs'}),
    ('RL', 'cerberus', {'user': 'RamiLevi', 'store': '012'}, {'name': 'רמי לוי ביתר עילית', 'mode': 'store', 'area': 'beitar'}),
    ('OA', 'cerberus', {'user': 'osherad', 'store': '018'}, {'name': 'אושר עד ביתר עילית', 'mode': 'store', 'area': 'beitar'}),
    ('YO', 'cerberus', {'user': 'yohananof', 'store': '020'}, {'name': 'יוחננוף תלפיות', 'mode': 'store', 'area': 'jlm'}),
    ('KT', 'cerberus', {'user': 'Keshet', 'store': '010'}, {'name': 'קשת טעמים גבעת רם', 'mode': 'store', 'area': 'jlm'}),
    ('MH', 'laib', {'code': '7290661400001001267'}, {'name': 'מחסני השוק צור הדסה', 'mode': 'store', 'area': 'local'}),
    ('SZ', 'bina', {'host': 'supersapir', 'store': '050'}, {'name': 'סופר ספיר צור הדסה', 'mode': 'store', 'area': 'local'}),
    ('RE', 'cerberus', {'user': 'RamiLevi', 'store': '023'}, {'name': 'רמי לוי גוש עציון', 'mode': 'store', 'area': 'etzion'}),
    # Rishon LeZion area
    ('HH', 'hazi', {'store': '103'}, {'name': 'חצי חינם אונליין', 'mode': 'delivery', 'fee': 35.9, 'min': 500, 'area': 'delivery', 'note': 'משלוח באזור המרכז'}),
    ('TO', 'cerberus', {'user': 'TivTaam', 'store': '514'}, {'name': 'טיב טעם אונליין', 'mode': 'delivery', 'fee': 29.9, 'min': 250, 'area': 'delivery', 'note': 'דמי המשלוח הם הערכה'}),
    ('SD', 'shufersal', {'store': '184'}, {'name': 'שופרסל דיל ז׳בוטינסקי ראשל״צ', 'mode': 'store', 'area': 'rishon'}),
    ('RR', 'cerberus', {'user': 'RamiLevi', 'store': '043'}, {'name': 'רמי לוי ראשון לציון', 'mode': 'store', 'area': 'rishon'}),
    ('OR', 'cerberus', {'user': 'osherad', 'store': '025'}, {'name': 'אושר עד ראשון לציון', 'mode': 'store', 'area': 'rishon'}),
    ('YR', 'cerberus', {'user': 'yohananof', 'store': '028'}, {'name': 'יוחננוף רמת אליהו', 'mode': 'store', 'area': 'rishon'}),
    ('KR', 'cerberus', {'user': 'Keshet', 'store': '024'}, {'name': 'קשת טעמים ראשל״צ מערב', 'mode': 'store', 'area': 'rishon'}),
    ('CR', 'carrefour', {'store': '063'}, {'name': 'קרפור מרקט ראשל״צ', 'mode': 'store', 'area': 'rishon'}),
    # Jerusalem: the Talpiot branches, ~10 minutes from Gilo (store ids from the chains' Stores files, 15/11/2026)
    ('RJ', 'cerberus', {'user': 'RamiLevi', 'store': '001'}, {'name': 'רמי לוי תלפיות', 'mode': 'store', 'area': 'jlm'}),
    ('OT', 'cerberus', {'user': 'osherad', 'store': '026'}, {'name': 'אושר עד תלפיות', 'mode': 'store', 'area': 'jlm'}),
    ('SJ', 'shufersal', {'store': '45'}, {'name': 'שופרסל דיל תלפיות', 'mode': 'store', 'area': 'jlm'}),
    ('SN', 'bina', {'host': 'supersapir', 'store': '026'}, {'name': 'סופר ספיר בית הנציב', 'mode': 'store', 'area': 'jlm'}),
    # Jerusalem, Pisgat Ze'ev (31/12/2026, for a tester there)
    ('SP', 'shufersal', {'store': '245'}, {'name': 'שופרסל דיל פסגת זאב', 'mode': 'store', 'area': 'pisgat'}),
    ('M2', 'bina', {'host': 'maayan2000', 'store': '004'}, {'name': 'מעיין 2000 פסגת זאב', 'mode': 'store', 'area': 'pisgat'}),
    # Mahsanei Hashuk Pisgat Ze'ev: laibcatalog blocks servers abroad, so these come from Moshe's computer (data/local)
    ('RT', 'cerberus', {'user': 'RamiLevi', 'store': '048'}, {'name': 'רמי לוי עטרות', 'mode': 'store', 'area': 'pisgat'}),
    ('MP', 'laib', {'code': '7290661400001001211'}, {'name': 'מחסני השוק פסגת זאב', 'mode': 'store', 'area': 'pisgat'}),
    ('ME', 'laib', {'code': '7290661400001001223'}, {'name': 'מחסני השוק פסגת זאב מזרח', 'mode': 'store', 'area': 'pisgat'}),
    # Afula
    ('RA', 'cerberus', {'user': 'RamiLevi', 'store': '011'}, {'name': 'רמי לוי עפולה', 'mode': 'store', 'area': 'afula'}),
    ('OF', 'cerberus', {'user': 'osherad', 'store': '019'}, {'name': 'אושר עד עפולה', 'mode': 'store', 'area': 'afula'}),
    ('YA', 'cerberus', {'user': 'yohananof', 'store': '037'}, {'name': 'יוחננוף עפולה', 'mode': 'store', 'area': 'afula'}),
    ('KA', 'cerberus', {'user': 'Keshet', 'store': '023'}, {'name': 'קשת טעמים עפולה', 'mode': 'store', 'area': 'afula'}),
    # Kiryat Bialik and the Krayot (store ids from the chains' Stores files, 21/11/2026)
    ('DB', 'cerberus', {'user': 'SalachD', 'password': '12345', 'store': '007'}, {'name': 'סאלח דבאח עין המפרץ', 'mode': 'store', 'area': 'krayot'}),
    ('RK', 'cerberus', {'user': 'RamiLevi', 'store': '028'}, {'name': 'רמי לוי עין המפרץ', 'mode': 'store', 'area': 'krayot'}),
    ('OK', 'cerberus', {'user': 'osherad', 'store': '005'}, {'name': 'אושר עד קריית ביאליק', 'mode': 'store', 'area': 'krayot'}),
    ('YK', 'cerberus', {'user': 'yohananof', 'store': '013'}, {'name': 'יוחננוף חוצות המפרץ', 'mode': 'store', 'area': 'krayot'}),
    ('KK', 'cerberus', {'user': 'Keshet', 'store': '016'}, {'name': 'קשת טעמים קריית חיים', 'mode': 'store', 'area': 'krayot'}),
    # Haifa (31/12/2026, for a tester there)
    ('RH', 'cerberus', {'user': 'RamiLevi', 'store': '019'}, {'name': 'רמי לוי אדמירליטי חיפה', 'mode': 'store', 'area': 'haifa'}),
    ('RZ', 'cerberus', {'user': 'RamiLevi', 'store': '057'}, {'name': 'רמי לוי עזריאלי חיפה', 'mode': 'store', 'area': 'haifa'}),
    ('RS', 'cerberus', {'user': 'RamiLevi', 'store': '015'}, {'name': 'רמי לוי נשר', 'mode': 'store', 'area': 'haifa'}),
    ('OH', 'cerberus', {'user': 'osherad', 'store': '030'}, {'name': 'אושר עד חיפה', 'mode': 'store', 'area': 'haifa'}),
    # Acre (31/12/2026, for a tester there)
    ('SA', 'shufersal', {'store': '319'}, {'name': 'שופרסל שלי עכו', 'mode': 'store', 'area': 'akko'}),
    ('KC', 'cerberus', {'user': 'Keshet', 'store': '021'}, {'name': 'קשת טעמים עכו', 'mode': 'store', 'area': 'akko'}),
    ('VA', 'laib', {'code': '7290696200003001025'}, {'name': 'ויקטורי עכו', 'mode': 'store', 'area': 'akko'}),  # from Moshe's computer
    # Eshkol / Netivot / Ofakim (store ids from the chains' Stores files, 30/12/2026)
    ('RN', 'cerberus', {'user': 'RamiLevi', 'store': '031'}, {'name': 'רמי לוי נתיבות (צומת בית הגדי)', 'mode': 'store', 'area': 'negev'}),
    ('RF', 'cerberus', {'user': 'RamiLevi', 'store': '069'}, {'name': 'רמי לוי אופקים', 'mode': 'store', 'area': 'negev'}),
    ('YN', 'cerberus', {'user': 'yohananof', 'store': '009'}, {'name': 'יוחננוף נתיבות', 'mode': 'store', 'area': 'negev'}),
    # Modiin (store ids from the chains' Stores files, 30/12/2026)
    ('RM', 'cerberus', {'user': 'RamiLevi', 'store': '010'}, {'name': 'רמי לוי מודיעין (שילת)', 'mode': 'store', 'area': 'modiin'}),
    ('YM', 'cerberus', {'user': 'yohananof', 'store': '017'}, {'name': 'יוחננוף מודיעין ישפרו', 'mode': 'store', 'area': 'modiin'}),
    ('YC', 'cerberus', {'user': 'yohananof', 'store': '018'}, {'name': 'יוחננוף מודיעין כרמים', 'mode': 'store', 'area': 'modiin'}),
]
# each region gets its own catalog file; the site picks one by the town in the address
REGIONS = {
    'tzur': {'file': 'catalog.json', 'stores': ['SH', 'CO', 'VI', 'CB', 'RL', 'OA', 'YO', 'KT', 'MH', 'SZ', 'RE'],
             'areas': [['delivery', 'משלוח עד הבית', 'שופרסל אונליין, קרפור אונליין'],
                       ['local', 'קנייה בצור הדסה', 'מחסני השוק, סופר ספיר'],
                       ['bs', 'קנייה או איסוף בבית שמש', 'קרפור היפר'],
                       ['beitar', 'קנייה בביתר עילית', 'רמי לוי, אושר עד'],
                       ['etzion', 'קנייה בגוש עציון', 'רמי לוי צומת הגוש'],
                       ['jlm', 'קנייה בירושלים', 'יוחננוף תלפיות, קשת טעמים']]},
    'rishon': {'file': 'catalog-rishon.json', 'stores': ['SH', 'CO', 'HH', 'TO', 'SD', 'RR', 'OR', 'YR', 'KR', 'CR'],
               'areas': [['delivery', 'משלוח עד הבית', 'שופרסל, חצי חינם, טיב טעם, קרפור'],
                         ['rishon', 'קנייה בסניפים בראשון לציון', 'שופרסל דיל, רמי לוי, אושר עד, יוחננוף, קשת טעמים, קרפור']]},
    'jlm': {'file': 'catalog-jlm.json', 'stores': ['SH', 'CO', 'TO', 'RJ', 'OT', 'YO', 'SJ', 'SN'],
            'areas': [['delivery', 'משלוח או איסוף עצמי', 'שופרסל, קרפור, טיב טעם'],
                      ['jlm', 'קנייה בסניפים בתלפיות', 'שופרסל דיל, רמי לוי, אושר עד, יוחננוף, סופר ספיר בית הנציב']]},
    'pisgat': {'file': 'catalog-pisgat.json', 'stores': ['SH', 'CO', 'TO', 'SP', 'M2', 'MP', 'ME', 'RT'],
               'areas': [['delivery', 'משלוח או איסוף עצמי', 'שופרסל, קרפור, טיב טעם'],
                         ['pisgat', 'קנייה בסניפים בפסגת זאב', 'שופרסל דיל, מעיין 2000, מחסני השוק, רמי לוי עטרות']]},
    'afula': {'file': 'catalog-afula.json', 'stores': ['SH', 'CO', 'TO', 'RA', 'OF', 'YA', 'KA'],
              'areas': [['delivery', 'משלוח או איסוף עצמי', 'שופרסל, קרפור, טיב טעם'],
                        ['afula', 'קנייה בסניפים בעפולה', 'רמי לוי, אושר עד, יוחננוף, קשת טעמים']]},
    'krayot': {'file': 'catalog-krayot.json', 'stores': ['SH', 'CO', 'TO', 'DB', 'RK', 'OK', 'YK', 'KK', 'SA', 'KC', 'VA', 'RH', 'RZ', 'RS', 'OH'],
               'areas': [['delivery', 'משלוח או איסוף עצמי', 'שופרסל, קרפור, טיב טעם'],
                         ['krayot', 'קנייה בסניפים בקריות', 'סאלח דבאח, רמי לוי, אושר עד, יוחננוף, קשת טעמים'],
                         ['akko', 'קנייה בסניפים בעכו', 'שופרסל שלי, קשת טעמים, ויקטורי'],
                         ['haifa', 'קנייה בסניפים בחיפה', 'רמי לוי אדמירליטי, עזריאלי ונשר, אושר עד']]},
    'modiin': {'file': 'catalog-modiin.json', 'stores': ['SH', 'CO', 'TO', 'RM', 'YM', 'YC'],
               'areas': [['delivery', 'משלוח עד הבית', 'שופרסל, קרפור, טיב טעם'],
                         ['modiin', 'קנייה בסניפים במודיעין', 'רמי לוי שילת, יוחננוף ישפרו, יוחננוף כרמים']]},
    'eshkol': {'file': 'catalog-eshkol.json', 'stores': ['SH', 'RN', 'RF', 'YN'],
               'areas': [['delivery', 'משלוח עד הבית', 'שופרסל אונליין (עוד לא בדקנו אם מגיעה לכל יישוב)'],
                         ['negev', 'קנייה בנתיבות ובאופקים', 'רמי לוי נתיבות, רמי לוי אופקים, יוחננוף נתיבות']]},
}
CLUB_OK = {'SH'}  # the family is a Shufersal club member
EXC = re.compile('קופון|מתנה|ומעלה|סיבוס|סודקסו|עובד|כרטיס|ביטוח|אשראי|תן ביס|גיפט|שובר|נקודות|ארגון|הקרן|עמותת')


def opener():
    cj = http.cookiejar.CookieJar()
    op = urllib.request.build_opener(SafeRedirect(), urllib.request.HTTPCookieProcessor(cj))
    op.addheaders = [('User-Agent', UA)]
    return op


# The only servers this script talks to. File links come from the chains' pages, so they are checked too.
HOSTS = re.compile(r'(^|\.)(shufersal\.co\.il|prices\.carrefour\.co\.il|publishedprices\.co\.il|laibcatalog\.co\.il|binaprojects\.com|hazi-hinam\.co\.il|blob\.core\.windows\.net)$')
MAX_DOWNLOAD = 60 * 1024 * 1024   # compressed; the largest real file is a few MB
MAX_XML = 600 * 1024 * 1024       # after unpacking


def check_url(url):
    u = urllib.parse.urlsplit(url)
    if u.scheme != 'https' or not HOSTS.search(u.hostname or ''):
        raise ValueError('address not allowed: ' + (u.hostname or '?'))


class SafeRedirect(urllib.request.HTTPRedirectHandler):
    def redirect_request(self, req, fp, code, msg, headers, newurl):
        check_url(newurl)
        return super().redirect_request(req, fp, code, msg, headers, newurl)


def get(op, url, data=None, timeout=45):
    check_url(url)
    if data is not None:
        data = urllib.parse.urlencode(data).encode()
    with op.open(url, data=data, timeout=timeout) as r:
        raw = r.read(MAX_DOWNLOAD + 1)
    if len(raw) > MAX_DOWNLOAD:
        raise ValueError('file too large')
    return raw


def latest(names, kind, store):
    # the store id is the field right before the file's date (…-<store>-YYYYMMDD…); a looser match
    # would also hit the sub-chain field, which is 000/001 in every file of the chain
    c = [n for n in names if n.lower().startswith(kind) and re.search(r'-' + store + r'-\d{8}', n)]
    return sorted(c)[-1] if c else None


def fetch_shufersal(p):
    op = opener(); out = {}
    for kind, cat in (('price', 2), ('promo', 4)):
        html = get(op, f'https://prices.shufersal.co.il/FileObject/UpdateCategory?catID={cat}&storeId={p["store"]}').decode('utf-8', 'replace')
        links = re.findall(r'href="(https://[^"]+\.gz[^"]*)"', html)
        if links:
            out[kind] = get(op, links[0].replace('&amp;', '&'))
    return out


def fetch_carrefour(p):
    op = opener(); out = {}
    html = get(op, 'https://prices.carrefour.co.il/', timeout=20).decode('utf-8', 'replace')
    path = (re.search(r'path\s*=\s*["\'](\d{8})', html) or [None, NOW.strftime('%Y%m%d')])[1]
    names = re.findall(r'"name"\s*:\s*"((?:PriceFull|PromoFull)[^"]+\.gz)"', html)
    for kind, pre in (('price', 'pricefull'), ('promo', 'promofull')):
        n = latest(names, pre, p['store'])
        if n:
            out[kind] = get(op, f'https://prices.carrefour.co.il/{path}/{n}')
    return out


def fetch_cerberus(p):
    op = opener(); base = 'https://url.publishedprices.co.il'
    h = get(op, base + '/login').decode('utf-8', 'replace')
    tok = re.search(r'name="csrftoken" content="([^"]+)"', h).group(1)
    # most chains publish with an empty password; a few use the public one they list for the transparency site
    get(op, base + '/login/user', {'r': '', 'username': p['user'], 'password': p.get('password', ''), 'Submit': 'Sign in', 'csrftoken': tok})
    h = get(op, base + '/file').decode('utf-8', 'replace')
    tok = re.search(r'name="csrftoken" content="([^"]+)"', h).group(1)
    j = json.loads(get(op, base + '/file/json/dir', {'sEcho': '1', 'iColumns': '5', 'iDisplayStart': '0', 'iDisplayLength': '100000', 'sSearch': '', 'cd': '/', 'csrftoken': tok}))
    names = [x['name'] for x in j['aaData']]
    out = {}
    for kind, pre in (('price', 'pricefull'), ('promo', 'promofull')):
        n = latest(names, pre, p['store'])
        if n:
            out[kind] = get(op, base + '/file/d/' + n)
    return out


def fetch_laib(p):
    op = opener(); out = {}
    for back in range(4):
        d = (NOW - datetime.timedelta(days=back)).strftime('%d/%m/%Y')
        for kind, ft in (('price', 'pricefull'), ('promo', 'promofull')):
            if kind in out:
                continue
            html = get(op, f'https://laibcatalog.co.il/NBCompetitionRegulations.aspx?code={p["code"]}&fileType={ft}&date={urllib.parse.quote(d)}', timeout=20).decode('utf-8', 'replace')
            links = re.findall(r'href="([^"]+\.gz)"', html)
            if links:
                out[kind] = get(op, 'https://laibcatalog.co.il/' + links[0].replace('\\', '/'))
        if 'price' in out:
            break
    return out


def fetch_bina(p):
    # binaprojects portal (Super Sapir, Neto and others): list the store's files, then each link returns JSON with the real path
    op = opener(); out = {}; base = f'https://{p["host"]}.binaprojects.com'
    files = json.loads(get(op, base + '/MainIO_Hok.aspx', {'WStore': p['store'], 'WDate': '', 'WFileType': '0'}))
    names = [f.get('FileNm') or '' for f in files]
    for kind, pre in (('price', 'pricefull'), ('promo', 'promofull')):
        n = latest(names, pre, p['store'])
        if n:
            d = json.loads(get(op, base + '/Download.aspx?FileNm=' + urllib.parse.quote(n)))
            out[kind] = get(op, (d[0] if isinstance(d, list) else d)['SPath'])
    return out


def fetch_hazi(p):
    op = opener(); out = {}; links = []
    for back in range(2):
        d = (NOW - datetime.timedelta(days=back)).strftime('%Y-%m-%d')
        for t in ('1', '2'):
            for page in range(1, 6):
                html = get(op, f'https://shop.hazi-hinam.co.il/Prices?p={page}&s=&f=&t={t}&d={d}', timeout=30).decode('utf-8', 'replace')
                found = re.findall(r'href="(https://[^"]+\.gz)"', html)
                links += found
                if not found or any(re.search(r'(PriceFull|PromoFull)\d+-\d+-' + p['store'] + '-', x) for x in found):
                    break
        if any('PriceFull' in x and '-' + p['store'] + '-' in x for x in links):
            break
    names = {x.rsplit('/', 1)[1]: x for x in links}
    for kind, pre in (('price', 'pricefull'), ('promo', 'promofull')):
        n = latest(list(names), pre, p['store'])
        if n:
            out[kind] = get(op, names[n])
    return out


def xml_root(raw):
    if raw[:2] == b'\x1f\x8b':
        with gzip.GzipFile(fileobj=io.BytesIO(raw)) as f:   # unpack up to a limit, so a crafted file cannot fill the memory
            raw = f.read(MAX_XML + 1)
        if len(raw) > MAX_XML:
            raise ValueError('unpacked file too large')
    if raw[:2] in (b'\xff\xfe', b'\xfe\xff'):
        raw = raw.decode('utf-16').encode('utf-8')
    raw = raw.lstrip(b'\xef\xbb\xbf')
    raw = re.sub(rb'<\?xml[^>]*\?>', b'', raw, count=1)
    if re.search(rb'<!(DOCTYPE|ENTITY)', raw, re.I):         # price files never have one; it is how XML attacks start
        raise ValueError('DTD not allowed')
    return ET.fromstring(raw)


def txt(e, tag):
    t = tag.lower()
    for c in e.iter():
        if c.tag.lower() == t:
            return (c.text or '').strip()
    return ''


def parse_prices(raw):
    out = {}
    for it in xml_root(raw).iter():
        if it.tag.lower() != 'item':
            continue
        try:
            p = float(txt(it, 'ItemPrice'))
        except ValueError:
            continue
        out[txt(it, 'ItemCode')] = {'name': txt(it, 'ItemName'), 'mfr': txt(it, 'ManufactureName'), 'w': txt(it, 'bIsWeighted'), 'cn': txt(it, 'ManufactureCountry') or txt(it, 'ManufacturerCountry'), 'price': p}
    return out


def pdate(s):
    s = s.strip().replace('T', ' ')
    for f in ('%Y-%m-%d %H:%M:%S.%f', '%Y-%m-%d %H:%M:%S', '%Y-%m-%d %H:%M', '%Y-%m-%d'):
        try:
            return datetime.datetime.strptime(s[:26], f)
        except ValueError:
            pass
    return None


def parse_promos(raw):
    out = {}
    for pr in xml_root(raw).iter():
        if pr.tag.lower() != 'promotion':
            continue
        sd = pdate(txt(pr, 'PromotionStartDateTime') or (txt(pr, 'PromotionStartDate') + ' ' + txt(pr, 'PromotionStartHour')))
        ed = pdate(txt(pr, 'PromotionEndDateTime') or (txt(pr, 'PromotionEndDate') + ' ' + txt(pr, 'PromotionEndHour')))
        if (sd and sd > NOW) or (ed and ed < NOW):
            continue
        clubs = [(c.text or '').strip() for c in pr.iter() if c.tag.lower() == 'clubid']
        club = any(c not in ('', '0') for c in clubs) and '0' not in clubs
        desc = txt(pr, 'PromotionDescription')
        mq0, dp0 = txt(pr, 'MinQty'), txt(pr, 'DiscountedPrice')
        for pi in pr.iter():
            if pi.tag.lower() not in ('promotionitem', 'item'):
                continue
            code = txt(pi, 'ItemCode')
            if not code:
                continue
            try:
                mq = float(txt(pi, 'MinQty') or mq0 or 1); dp = float(txt(pi, 'DiscountedPrice') or dp0 or 0)
            except ValueError:
                continue
            out.setdefault(code, []).append((mq, dp, club, desc))
    return out


def usable(sid, promos):
    """Keep only promos the family can actually use (see the rule in main)."""
    out = {}
    for code, lst in promos.items():
        keep = [[mq, dp, False, ''] for mq, dp, club, desc in lst
                if dp > 0 and not (club and (sid not in CLUB_OK or EXC.search(desc)))]
        if keep:
            out[code] = keep
    return out


def save_local(sid, price_file, promo_file=None):
    """Run on a computer in Israel: parse downloaded files into data/local/<sid>.json."""
    if sid not in {s[0] for s in STORES}:      # the id becomes a file name
        sys.exit('unknown store id')
    with open(price_file, 'rb') as f:
        P = parse_prices(f.read())
    R = {}
    if promo_file:
        with open(promo_file, 'rb') as f:
            R = usable(sid, parse_promos(f.read()))
    os.makedirs(LOCAL, exist_ok=True)
    with open(os.path.join(LOCAL, sid + '.json'), 'w', encoding='utf-8') as f:
        json.dump({'date': NOW.strftime('%Y-%m-%d %H:%M'), 'P': P, 'R': R}, f, ensure_ascii=False, separators=(',', ':'))
    print(sid, len(P), 'items', len(R), 'promos')


def load_local(sid):
    fn = os.path.join(LOCAL, sid + '.json')
    if not os.path.exists(fn):
        return None
    with open(fn, encoding='utf-8') as f:
        d = json.load(f)
    age = NOW - datetime.datetime.strptime(d['date'], '%Y-%m-%d %H:%M')
    if age > datetime.timedelta(days=LOCAL_MAX_DAYS):
        return None
    return d


ISRAEL = re.compile(r'ישראל|^\s*(il|isr|israel)\s*$', re.I)


def build(P, R, ok):
    cnt = Counter(c for s in ok for c in P[s])
    keep = list(cnt)  # every product, also those sold in one chain only, so search finds what people ask for
    items = []
    for c in keep:
        names = [P[s][c]['name'] for s in ok if c in P[s]]
        src = next(P[s][c] for s in ok if c in P[s])
        w = 1 if any(P[s].get(c, {}).get('w') == '1' for s in ok) else 0
        il = 1 if any(ISRAEL.search(P[s][c].get('cn') or '') for s in ok if c in P[s]) else 0  # made in Israel, as the chain reports it
        prices, promos = [], []
        for s in ok:
            if c not in P[s]:
                prices.append(0); promos.append(0); continue
            price = P[s][c]['price']; best = None
            for mq, dp, club, desc in R[s].get(c, []):
                if dp <= 0 or (club and (s not in CLUB_OK or EXC.search(desc))):
                    continue
                u = dp / (mq or 1)
                if price * 0.3 < u < price * 0.98 and (best is None or u < best[1]):
                    best = (round(mq or 1, 2), round(u, 3), 1 if club else 0)  # 1 = club-only (the site can switch it off)
            prices.append(round(price, 2)); promos.append(list(best) if best else 0)
        items.append([c, re.sub(r'\s+', ' ', max(names, key=len)).strip(), (src['mfr'] or '').strip()[:20], w, prices, promos, il])
    return items


def load_previous(sid):
    """Rebuild a chain's prices from the last published catalog (for a chain that failed today)."""
    for cfg in REGIONS.values():
        fn = os.path.join(OUT, cfg['file'])
        if not os.path.exists(fn):
            continue
        try:
            with open(fn, encoding='utf-8') as f:
                d = json.load(f)
            if sid not in d['stores']:
                continue
            # how old this chain's prices really are (a catalog may itself carry a fallback copy)
            asof = (d.get('asof') or {}).get(sid)
            if not asof:
                m = re.search(r'(?:local copy|previous catalog) from (\d{4}-\d\d-\d\d \d\d:\d\d)', (d.get('report') or {}).get(sid, ''))
                asof = m.group(1) if m else d['updated']
            when = datetime.datetime.strptime(asof, '%Y-%m-%d %H:%M')
            if NOW - when > datetime.timedelta(days=LOCAL_MAX_DAYS):
                continue
            k = d['stores'].index(sid); P, R = {}, {}
            for code, name, mfr, w, prices, promos, *rest in d['items']:
                if prices[k] > 0:
                    P[code] = {'name': name, 'mfr': mfr, 'w': str(w), 'cn': 'IL' if rest and rest[0] else '', 'price': prices[k]}
                    pr = promos[k]
                    if pr:
                        R[code] = [(pr[0], pr[0] * pr[1], bool(pr[2]) if len(pr) > 2 else False, '')]
            if P:
                return asof, P, R
        except Exception:
            continue
    return None


def main():
    P, R, report, asof = {}, {}, {}, {}
    for sid, kind, p, meta in STORES:
        print('fetching', sid, '...', flush=True)
        # chains that block servers abroad: a fresh copy from Moshe's computer is used without waiting for a timeout
        if kind in ('carrefour', 'laib'):
            d = load_local(sid)
            if d and NOW - datetime.datetime.strptime(d['date'], '%Y-%m-%d %H:%M') < datetime.timedelta(hours=30):
                P[sid] = d['P']; R[sid] = {c: [tuple(x) for x in v] for c, v in d['R'].items()}
                report[sid] = f'local copy from {d["date"]} ({len(P[sid])} items)'
                asof[sid] = d['date']
                print(' ', sid, report[sid], flush=True)
                continue
        try:
            try:
                files = globals()['fetch_' + kind](p)
            except Exception as e:  # one retry for chains that usually work from abroad
                if kind in ('carrefour', 'laib', 'hazi'):
                    raise
                print('  retrying', sid, 'after', type(e).__name__, flush=True)
                files = globals()['fetch_' + kind](p)
            if 'price' not in files:
                raise RuntimeError('no price file')
            P[sid] = parse_prices(files['price'])
            R[sid] = parse_promos(files['promo']) if 'promo' in files else {}
            report[sid] = f'{len(P[sid])} items'
            asof[sid] = NOW.strftime('%Y-%m-%d %H:%M')
            print(' ', sid, report[sid], flush=True)
        except Exception as e:  # keep going with the other chains
            report[sid] = f'error: {type(e).__name__}'       # published with the catalog, so only the kind of error
            print(' ', sid, report[sid], str(e)[:200], flush=True)
        if sid not in P:  # fall back to whichever saved copy is newer
            d, prev = load_local(sid), load_previous(sid)
            if d and prev and prev[0] > d['date']:
                d = None
            if d:
                P[sid] = d['P']; R[sid] = {c: [tuple(x) for x in v] for c, v in d['R'].items()}
                report[sid] += f' -> local copy from {d["date"]} ({len(P[sid])} items)'
                asof[sid] = d['date']
                print(' ', sid, 'using local copy from', d['date'], flush=True)
            elif prev:
                P[sid], R[sid] = prev[1], prev[2]
                report[sid] += f' -> previous catalog from {prev[0]} ({len(P[sid])} items)'
                asof[sid] = prev[0]
                print(' ', sid, 'using previous catalog from', prev[0], flush=True)
    print(json.dumps(report, ensure_ascii=False, indent=1))
    meta_of = {sid: dict(meta, id=sid) for sid, kind, p, meta in STORES}
    written = 0
    os.makedirs(OUT, exist_ok=True)
    for region, cfg in REGIONS.items():
        ok = [s for s in cfg['stores'] if s in P]
        if len(ok) < 3:
            print(region, ': too few stores fetched; keeping the previous catalog.')
            continue
        items = build(P, R, ok)
        data = {'region': region, 'updated': NOW.strftime('%Y-%m-%d %H:%M'), 'stores': ok,
                'meta': [meta_of[s] for s in ok], 'areas': cfg['areas'],
                'report': {s: report.get(s, '') for s in cfg['stores']}, 'asof': {s: asof[s] for s in ok}, 'items': items}
        with open(os.path.join(OUT, cfg['file']), 'w', encoding='utf-8') as f:
            json.dump(data, f, ensure_ascii=False, separators=(',', ':'))
        written += 1
        print(region, 'items', len(items), 'stores', ok)
    if not written:
        sys.exit(1)


if __name__ == '__main__':
    # python update_prices.py --local CO PriceFull.gz PromoFull.gz
    if len(sys.argv) >= 4 and sys.argv[1] == '--local':
        save_local(sys.argv[2], sys.argv[3], sys.argv[4] if len(sys.argv) > 4 else None)
    else:
        main()
