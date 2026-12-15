"""Scrape nvbayombonglgu.com pages into structured JSON blocks (document order)."""
import json, re, sys, urllib.request, os
from html.parser import HTMLParser
from html import unescape

OUT = sys.argv[1]
PAGES = [
 ("home", "https://nvbayombonglgu.com/"),
 ("about-us", "https://nvbayombonglgu.com/contact/about-us/"),
 ("list-of-lgu-officials", "https://nvbayombonglgu.com/list-of-lgu-officials/"),
 ("mayors-corner", "https://nvbayombonglgu.com/mayors-corner/"),
 ("mission-vision", "https://nvbayombonglgu.com/mission-vision/"),
 ("official-seal-and-symbol", "https://nvbayombonglgu.com/official-seal-and-symbol/"),
 ("clearance-permits", "https://nvbayombonglgu.com/clearance-permits/"),
 ("business-permit-and-licensing", "https://nvbayombonglgu.com/elementor-page-2649/"),
 ("downloadables", "https://nvbayombonglgu.com/elementor-page-2658/"),
 ("hrmo", "https://nvbayombonglgu.com/human-resource-and-management-office/"),
 ("moa", "https://nvbayombonglgu.com/municipal-accounting-office-moa/"),
 ("magro", "https://nvbayombonglgu.com/municipal-agriculture-office-magro/"),
 ("masso", "https://nvbayombonglgu.com/municipal-assessors-office-masso/"),
 ("mbo", "https://nvbayombonglgu.com/municipal-budget-office-mbo/"),
 ("mbplo", "https://nvbayombonglgu.com/municipal-bussiness-permit-and-licensing-office/"),
 ("mcro", "https://nvbayombonglgu.com/municipal-civil-registrars-office-mcro/"),
 ("mdrrmo", "https://nvbayombonglgu.com/municipal-disaster-risk-reduction-and-management-office-mdrrmo/"),
 ("meo", "https://nvbayombonglgu.com/municipal-engineering-office-meo/"),
 ("meeo", "https://nvbayombonglgu.com/municipal-economic-enterprise-office-meeo/"),
 ("menro", "https://nvbayombonglgu.com/municipal-environment-and-nature-resources-office-menro/"),
 ("mgso", "https://nvbayombonglgu.com/municipal-general-service-office-mgso/"),
 ("mho", "https://nvbayombonglgu.com/municipal-health-office-mho/"),
 ("mayors-office", "https://nvbayombonglgu.com/municipal-mayors-office/"),
 ("mpdo", "https://nvbayombonglgu.com/municipal-planning-development-office-mpdo/"),
 ("mswd", "https://nvbayombonglgu.com/municipal-social-welfare-devt-office-mswd/"),
 ("mto", "https://nvbayombonglgu.com/municipal-treasurer-office-mto/"),
 ("osca", "https://nvbayombonglgu.com/osca/"),
 ("tourism", "https://nvbayombonglgu.com/tourism/"),
 ("contact", "https://nvbayombonglgu.com/contact/"),
 ("tourism-about", "https://nvbayombonglgu.com/tourism-about/"),
 ("tourist-attractions", "https://nvbayombonglgu.com/tourist-attractions/"),
 ("festival-events", "https://nvbayombonglgu.com/festival-events/"),
 ("travel-info", "https://nvbayombonglgu.com/travel-info/"),
 ("food-dining", "https://nvbayombonglgu.com/elementor-page-3849/"),
 ("tourism-accomodations", "https://nvbayombonglgu.com/tourism-accomodations/"),
 ("history-and-cultural-heritage", "https://nvbayombonglgu.com/history-and-cultural-heritage/"),
 ("geography-and-location-map", "https://nvbayombonglgu.com/geography-and-location-map/"),
 ("demographic-and-economic-profile", "https://nvbayombonglgu.com/demographic-and-economic-profile/"),
 ("tourism-mission-vision", "https://nvbayombonglgu.com/tourism-mission-vision/"),
]

BLOCK = {"h1","h2","h3","h4","h5","h6","p","li","td","th","figcaption","blockquote"}

class P(HTMLParser):
    def __init__(s):
        super().__init__(convert_charrefs=True)
        s.blocks=[]; s.stack=[]; s.buf=None; s.tag=None; s.skip=0; s.links=[]
        s.in_main=False; s.depth=0; s.row=None; s.table=None; s.bgs=[]
    def handle_starttag(s,tag,a):
        a=dict(a)
        if tag in("script","style","svg","noscript"): s.skip+=1; return
        if s.skip: return
        if tag=="article": s.in_main=True; s.loose=[]; s.alink=None
        if s.in_main: s.flush()
        if not s.in_main: return
        st=a.get("style") or ""
        if tag=="table": s.table=[]
        if tag=="tr" and s.table is not None: s.row=[]
        if tag in BLOCK and s.buf is None:
            s.buf=[]; s.tag=tag; s.links=[]
        if tag=="br" and s.buf is not None: s.buf.append("\n")
        if tag=="a" and a.get("href"):
            if s.buf is not None: s.links.append(a["href"])
            else:
                s.alink={"t":"link","href":a["href"],"text":""}; s.blocks.append(s.alink)
        if tag=="img":
            src=a.get("data-src") or a.get("src")
            if src and not src.startswith("data:"):
                s.blocks.append({"t":"img","src":src,"alt":a.get("alt","")})
        if tag=="iframe" and a.get("src"):
            s.blocks.append({"t":"iframe","src":a["src"]})
        if tag in("video","source") and a.get("src"):
            s.blocks.append({"t":"video","src":a["src"]})
    def handle_endtag(s,tag):
        if tag in("script","style","svg","noscript"): s.skip=max(0,s.skip-1); return
        if s.skip or not s.in_main: return
        s.flush()
        if tag=="a" and s.alink is not None:
            s.alink["text"]=re.sub(r"\s+"," ",s.alink["text"]).strip(); s.alink=None
        if tag==s.tag and s.buf is not None:
            txt=re.sub(r"[ \t\r\f\v]+"," ","".join(s.buf)).strip()
            txt=re.sub(r" *\n *","\n",txt)
            if s.tag in("td","th") and s.row is not None:
                s.row.append(txt)
            elif txt:
                b={"t":s.tag,"text":txt}
                if s.links: b["links"]=s.links
                s.blocks.append(b)
            s.buf=None; s.tag=None
        if tag=="tr" and s.row is not None and s.table is not None:
            if any(s.row): s.table.append(s.row)
            s.row=None
        if tag=="table" and s.table is not None:
            if s.table: s.blocks.append({"t":"table","rows":s.table})
            s.table=None
        if tag=="article": s.in_main=False
    def handle_data(s,d):
        if s.skip or not s.in_main: return
        if s.buf is not None: s.buf.append(d)
        elif s.alink is not None: s.alink["text"]+=d
        else: s.loose.append(d)
    def flush(s):
        t=re.sub(r"\s+"," ","".join(getattr(s,"loose",[]))).strip()
        s.loose=[]
        if t: s.blocks.append({"t":"text","text":t})

def fetch(u):
    r=urllib.request.Request(u,headers={"User-Agent":"Mozilla/5.0"})
    return urllib.request.urlopen(r,timeout=60).read().decode("utf-8","replace")

out={}
for slug,u in PAGES:
    try:
        h=fetch(u)
    except Exception as e:
        print(slug,"ERR",e); continue
    t=re.search(r"<title>(.*?)</title>",h,re.S)
    p=P(); p.feed(h)
    bgs=re.findall(r'background-image:\s*url\(["\']?([^"\')]+)',h)
    out[slug]={"url":u,"title":unescape(t.group(1)).strip() if t else slug,"blocks":p.blocks,"bgs":sorted(set(bgs))}
    print(slug,len(p.blocks),"blocks")
json.dump(out,open(OUT,"w",encoding="utf-8"),ensure_ascii=False,indent=1)
