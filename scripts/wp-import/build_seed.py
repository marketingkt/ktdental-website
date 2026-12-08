#!/usr/bin/env python3
"""
Build src/content/seed/dataset.ndjson from a snapshot of the old WordPress site
(https://ktdental.com.vn, fetched 2026-12-08).

Usage:
  python3 -I build_seed.py <snapshot_dir> <out_dir>

<snapshot_dir> holds:
  wp/posts_1.json, wp/pages_1.json, wp/smile_case.json, wp/cover.json,
  wp/media_all.json, wp/categories_1.json  (from /wp-json/wp/v2/...)
  html/<slug>.html                          (rendered pages)
  meta.json                                 (<title>, meta description, robots per page)

RULE: every human-readable string is copied verbatim from the old site. The only
text written here that is not on the old site is alt text for images that had
none (marked in the report), because Sanity requires it.
"""
import hashlib
import json
import re
import sys
import unicodedata
from pathlib import Path

from bs4 import BeautifulSoup, NavigableString, Tag

SNAP = Path(sys.argv[1])
OUT = Path(sys.argv[2])
UP = "https://ktdental.com.vn/wp-content/uploads/"

media = json.load(open(SNAP / "wp/media_all.json"))
MEDIA_BY_URL = {m["source_url"]: m for m in media}
MEDIA_BY_ID = {m["id"]: m for m in media}
meta = json.load(open(SNAP / "meta.json"))
report = {"altFilled": [], "notes": []}

_keyc = 0


def key(*parts):
    global _keyc
    _keyc += 1
    return hashlib.sha1(f"{_keyc}:{parts}".encode()).hexdigest()[:12]


def norm_url(u):
    u = re.sub(r"https://cdn-[^/]+/[^/]+/assets/images/optimized/rev-[^/]+/", "https://", u or "")
    base = re.sub(r"-\d+x\d+(?=\.\w+$)", "", u)
    if base != u and base in MEDIA_BY_URL:
        return base
    scaled = re.sub(r"(\.\w+)$", r"-scaled\1", base)
    if u not in MEDIA_BY_URL and scaled in MEDIA_BY_URL:
        return scaled
    return u


OLD_PATHS = {
    "": "/",
    "dental-implant": "/treatments/dental-implants",
    "porcelain-t-veneers": "/treatments/porcelain-veneers",
    "vietnam-dental-tourism": "/dental-tourism-vietnam",
    "our-blog": "/blog",
    "results": "/results",
    "contact": "/contact",
    "treatment-risks": "/treatment-risks",
}


def internal_href(h):
    """Rewrite links to the old site onto the new routes (same targets as src/lib/redirects.ts)."""
    h = re.sub(r"[?&](fbclid|gidzl)=[^&]*$", "", h or "")
    m = re.match(r"https?://(?:www\.)?ktdental\.com\.vn/?(.*?)/?$", h)
    if not m or "wp-content" in h:
        return h
    path = m.group(1)
    if path in OLD_PATHS:
        return OLD_PATHS[path]
    if "/" not in path:
        return f"/blog/{path}"
    return h


def img(path_or_url, alt=None, fallback_alt=None, caption=None):
    url = path_or_url if path_or_url.startswith("http") else UP + path_or_url
    url = norm_url(url)
    m = MEDIA_BY_URL.get(url)
    a = (alt or "").strip() or ((m or {}).get("alt_text") or "").strip()
    if not a:
        a = fallback_alt or "KT Dental Centre"
        report["altFilled"].append({"image": url, "alt": a})
    o = {"_type": "imageWithAlt", "_sanityAsset": f"image@{url}", "alt": a}
    if caption:
        o["caption"] = caption
    return o


def span(text, marks=None):
    return {"_type": "span", "_key": key(), "text": text, "marks": marks or []}


def block(text, style="normal", list_item=None, marks=None):
    b = {"_type": "block", "_key": key(), "style": style, "markDefs": [], "children": [span(text, marks)]}
    if list_item:
        b["listItem"] = list_item
        b["level"] = 1
    return b


def rt(*items):
    """Small DSL: 'text' -> paragraph; ('h2','text'); ('li','text'); ('ol','text')."""
    out = []
    for it in items:
        if isinstance(it, str):
            out.append(block(it))
        elif it[0] in ("h2", "h3", "h4", "blockquote"):
            out.append(block(it[1], style=it[0]))
        elif it[0] == "li":
            out.append(block(it[1], list_item="bullet"))
        elif it[0] == "ol":
            out.append(block(it[1], list_item="number"))
        elif it[0] == "strong":
            out.append(block(it[1], marks=["strong"]))
        else:
            raise ValueError(it)
    return out


def cta(label, href, variant="primary"):
    return {"_type": "cta", "_key": key(), "label": label, "href": href, "variant": variant}


def ref(_id):
    return {"_type": "reference", "_ref": _id, "_key": key()}


def sec(_type, **fields):
    o = {"_type": _type, "_key": key()}
    o.update({k: v for k, v in fields.items() if v is not None})
    return o


def seo_for(page_key, image=None):
    m = meta.get(page_key) or {}
    s = {"_type": "seo"}
    if m.get("title"):
        s["title"] = m["title"]
    if m.get("description"):
        s["description"] = m["description"]
    s["noIndex"] = "noindex" in (m.get("robots") or "")
    return s


# ---------------------------------------------------------------- HTML -> Portable Text
INLINE_MARKS = {"b": "strong", "strong": "strong", "i": "em", "em": "em", "u": "underline"}
BLOCK_STYLE = {"h1": "h2", "h2": "h2", "h3": "h3", "h4": "h4", "h5": "h4", "h6": "h4", "blockquote": "blockquote", "p": "normal"}


def math_bold_to_plain(s):
    """Facebook-style 𝐔𝐧𝐢𝐜𝐨𝐝𝐞 bold letters -> normal letters (same text, readable by screen readers)."""
    out, bold = [], False
    for ch in s:
        if 0x1D400 <= ord(ch) <= 0x1D7FF:
            out.append(unicodedata.normalize("NFKC", ch))
            bold = True
        else:
            out.append(ch)
    return "".join(out), bold


class PT:
    def __init__(self):
        self.blocks = []

    def inline(self, node, marks, cur):
        for c in node.children:
            if isinstance(c, NavigableString):
                if c.__class__.__name__ in ("Comment",):
                    continue
                t = re.sub(r"\s+", " ", str(c))
                if t:
                    cur["spans"].append((t, list(marks)))
            elif isinstance(c, Tag):
                if c.name == "br":
                    cur["spans"].append(("\n", list(marks)))
                elif c.name == "img":
                    self.flush(cur)
                    self.image(c)
                elif c.name == "iframe":
                    self.flush(cur)
                    self.iframe(c)
                elif c.name == "a" and c.get("href"):
                    k = key()
                    cur["defs"].append({"_type": "link", "_key": k, "href": internal_href(c["href"])})
                    self.inline(c, marks + [k], cur)
                elif c.name in INLINE_MARKS:
                    self.inline(c, marks + [INLINE_MARKS[c.name]], cur)
                elif c.name == "span" and "font-weight: 700" in (c.get("style") or ""):
                    self.inline(c, marks + ["strong"], cur)
                else:
                    self.inline(c, marks, cur)

    def flush(self, cur):
        spans = cur["spans"]
        cur["spans"] = []
        # merge adjacent spans with same marks, trim
        merged = []
        for t, m in spans:
            if merged and merged[-1][1] == m:
                merged[-1][0] += t
            else:
                merged.append([t, m])
        if not merged:
            return
        merged[0][0] = merged[0][0].lstrip(" \n")
        merged[-1][0] = merged[-1][0].rstrip(" \n")
        merged = [x for x in merged if x[0]]
        if not merged or not "".join(t for t, _ in merged).strip():
            return
        # Unicode bold -> plain + strong
        fixed = []
        for t, m in merged:
            t2, was_bold = math_bold_to_plain(t)
            if was_bold and "strong" not in m:
                m = m + ["strong"]
                report["notes"].append("Converted Facebook-style Unicode bold letters to normal letters with bold formatting: " + t2[:80])
            fixed.append([t2, m])
        used = {mk for _, m in fixed for mk in m}
        b = {
            "_type": "block",
            "_key": key(),
            "style": cur["style"],
            "markDefs": [d for d in cur["defs"] if d["_key"] in used],
            "children": [span(t, m) for t, m in fixed],
        }
        if cur.get("list"):
            b["listItem"] = cur["list"]
            b["level"] = cur.get("level", 1)
        self.blocks.append(b)
        cur["defs"] = []

    def image(self, el):
        src = el.get("nitro-lazy-src") or el.get("data-src") or el.get("src") or ""
        if not src or src.startswith("data:"):
            return
        self.blocks.append({**img(src, el.get("alt"), fallback_alt=self.fallback_alt), "_key": key()})

    def iframe(self, el):
        src = el.get("src") or ""
        m = re.search(r"youtube\.com/embed/([\w-]+)", src)
        if m:
            self.blocks.append(
                {"_type": "youtube", "_key": key(), "url": f"https://www.youtube.com/watch?v={m.group(1)}", "title": el.get("title") or ""}
            )

    def walk(self, node, list_type=None, level=1):
        for c in node.children:
            if isinstance(c, NavigableString):
                t = str(c).strip()
                if t and c.__class__.__name__ != "Comment":
                    cur = {"spans": [(t, [])], "defs": [], "style": "normal"}
                    self.flush(cur)
                continue
            if not isinstance(c, Tag):
                continue
            if c.name in ("script", "style", "noscript", "svg", "button"):
                continue
            if c.name in BLOCK_STYLE:
                cur = {"spans": [], "defs": [], "style": BLOCK_STYLE[c.name]}
                self.inline(c, [], cur)
                self.flush(cur)
            elif c.name in ("ul", "ol"):
                self.walk(c, "bullet" if c.name == "ul" else "number", level if list_type is None else level + 1)
            elif c.name == "li":
                cur = {"spans": [], "defs": [], "style": "normal", "list": list_type or "bullet", "level": level}
                # nested lists inside li
                nested = [x for x in c.children if isinstance(x, Tag) and x.name in ("ul", "ol")]
                for n in nested:
                    n.extract()
                self.inline(c, [], cur)
                self.flush(cur)
                for n in nested:
                    self.walk(n, "bullet" if n.name == "ul" else "number", level + 1)
            elif c.name == "img":
                self.image(c)
            elif c.name == "iframe":
                self.iframe(c)
            elif c.name == "figcaption":
                cur = {"spans": [], "defs": [], "style": "normal"}
                self.inline(c, ["em"], cur)
                self.flush(cur)
            elif c.name in ("table",):
                for tr in c.find_all("tr"):
                    cur = {"spans": [(" | ".join(td.get_text(" ", strip=True) for td in tr.find_all(["td", "th"])), [])], "defs": [], "style": "normal"}
                    self.flush(cur)
            elif c.name in ("strong", "b", "em", "i", "a", "span"):
                cur = {"spans": [], "defs": [], "style": "normal"}
                self.inline(BeautifulSoup(f"<x>{c}</x>", "html.parser").x, [], cur)
                self.flush(cur)
            else:
                # div / article / figure / section ...
                if c.find(["p", "h1", "h2", "h3", "h4", "h5", "h6", "ul", "ol", "img", "iframe", "blockquote", "div", "figure", "table"]):
                    self.walk(c, list_type, level)
                else:
                    cur = {"spans": [], "defs": [], "style": "normal"}
                    self.inline(c, [], cur)
                    self.flush(cur)


def html_to_pt(html, fallback_alt="KT Dental Centre"):
    s = BeautifulSoup(html, "lxml")
    p = PT()
    p.fallback_alt = fallback_alt
    p.walk(s.body or s)
    return p.blocks


# ---------------------------------------------------------------- shared content
docs = []


def add(d):
    docs.append(d)
    return d


S = {"KT5": "2026/03/KT5.jpg", "KTBG": "2026/03/kt-dental.jpg"}

FAQS = [
    (
        "I. Is KT Dental™ legally allowed to operate in Vietnam?",
        rt(
            "KT Dental™ is fully licensed to operate under the regulations of the Ho Chi Minh City Department of Health (Licence No. 09364). All clinical procedures are performed by registered dental practitioners, ensuring professional and compliant dental care."
        ),
    ),
    (
        "II. Are treatments performed by qualified dentists?",
        rt(
            "Yes. All procedures are carried out by licensed dentists with recognised qualifications and clinical experience. Treatment plans are reviewed directly by the attending practitioner before any procedure is performed."
        ),
    ),
    (
        "III. Does KT Dental™ follow Australian-standard infection control protocols?",
        rt(
            "KT Dental™ applies strict sterilisation and infection control procedures aligned with Australian clinical standards, including instrument segregation, sterilisation tracking, and patient safety protocols."
        ),
    ),
    (
        "IV. Can Australian patients verify the clinic’s credentials?",
        rt(
            "Patients are welcome to request documentation regarding practitioner qualifications and operational licensing. We believe in transparency and informed consent prior to any treatment."
        ),
    ),
    (
        "V. Is KT Dental™ suitable for Australian dental tourism?",
        rt(
            "KT Dental™ supports Australian patients seeking quality dental care overseas by offering:",
            ("li", "Transparent treatment planning"),
            ("li", "Clear cost breakdown before procedures"),
            ("li", "International communication support"),
            ("li", "Post-treatment guidance"),
        ),
    ),
]
for i, (q, a) in enumerate(FAQS, 1):
    add({"_id": f"faq-{i}", "_type": "faq", "question": q, "answer": a, "order": i})


def faq_section():
    return sec("faqSection", heading="FAQ – Patient Rights, Compliance & Safety", faqs=[ref(f"faq-{i}") for i in range(1, 6)])


def claims_section():
    """Standalone statistics from the shared blocks. All unverified -> hidden on the site until evidence is on file."""
    return sec(
        "statsSection",
        items=[
            {"_type": "claim", "_key": key(), "value": "Over 50,000", "label": "patients seen and counting...", "verified": False},
            {"_type": "claim", "_key": key(), "value": "Only 1/3", "label": "of the cost compared to Australia", "verified": False},
        ],
    )


def tourism_cta():
    return sec(
        "ctaSection",
        tone="ink",
        eyebrow="DENTAL TOURISM",
        heading="Dental Treatment Beyond Australia!",
        body=rt(
            ("h3", "Dental Tourism in Vietnam"),
            "KT Dental Centre™ is a premium dental tourism destination in Vietnam, delivering Australian-standard treatment protocols with advanced digital technology. From cosmetic dentistry and dental implants to full-mouth rehabilitation, every procedure is carefully planned to ensure safety, precision and long-term results.",
            "Enjoy world-class dental care while experiencing the vibrant beauty of Vietnam — all at a fraction of the cost in Australia.",
        ),
        ctas=[cta("Learn More", "/dental-tourism-vietnam")],
    )


def cases_section(service=None, with_cta=True):
    return sec(
        "casesSection",
        intro=rt("A selection of real patient cases, showcasing thoughtful planning, precise execution, and results designed to look natural and last."),
        limit=4,
        service=ref("service-dental-implants") if service else None,
        cta=cta("View Before & After", "/results") if with_cta else None,
    )


def booking_section():
    return sec(
        "bookingSection",
        anchorId={"_type": "slug", "current": "book"},
        eyebrow="Get In Touch",
        heading="Consultation in Sydney. Treatment in Vietnam.",
        body=rt(
            "Begin your journey with a structured consultation in Sydney, aligned with Australian clinical references.\nYour treatment is then carefully delivered in Vietnam under a coordinated care plan — ensuring clarity, safety, and continuity from start to finish."
        ),
    )


def feature(title, body, image=None, link=None):
    f = {"_type": "feature", "_key": key(), "title": title, "body": body}
    if image:
        f["image"] = image
    if link:
        f["link"] = link
    return f


# ---------------------------------------------------------------- site settings
add(
    {
        "_id": "siteSettings",
        "_type": "siteSettings",
        "clinicName": "KT Dental Centre™",
        "phoneAustralia": "+61 2 8766 6697",
        "whatsappUrl": "https://wa.me/message/AETJQKYOMKDRG1",
        "email": "admin@ktdental.com.vn",
        "street": "No. 1 Suong Nguyet Anh Street",
        "locality": "Ben Thanh Ward",
        "city": "Ho Chi Minh City",
        "mapUrl": "https://maps.app.goo.gl/6h8ghE8GAhuqTxBDA",
        "hoursLabel": "Monday – Sunday: 8:00 – 18:00",
        "hoursNote": "Public Holidays: Closed",
        "topBarText": "Consultation in Sydney – Now Available",
        "partnerOffices": [
            {"_type": "office", "_key": key(), "name": "TCARE DENTAL CENTRE®", "address": "321 Beamish Street, Campsie NSW 2194, Australia."},
            {"_type": "office", "_key": key(), "name": "TCARE DENTAL CENTRE®", "address": "27 Villawood Place, Villawood NSW 2163, Australia"},
        ],
        "socials": {
            "facebook": "https://www.facebook.com/KTDentalCentre/",
            "instagram": "https://www.instagram.com/ktdentalcentre/",
            "youtube": "https://www.youtube.com/@KTDentalCentre",
        },
        "operationLicence": "09364/HCM-GPHD",
        "businessRegistration": "0319347038",
        "footerDisclaimer": "KT Dental™ is a premium dental clinic officially licensed by the Ho Chi Minh City Department of Health (Licence No. 09364).\nKT Dental™ operates under an Australian-standard clinical model, integrating advanced dental technology, internationally standardized treatment protocols, and experienced clinicians to deliver high-quality, safe, and aesthetic dental care.",
        "defaultSeo": {**seo_for("home"), "noIndex": False},
    }
)

# ---------------------------------------------------------------- doctors
DOCTORS = [
    ("Dr Nguyen Minh Hieu", "2026/11/profile-bs-2.jpg"),
    ("Dr Hoang Minh Tri", "2026/11/profile-bs-4.jpg"),
    ("Dr Bui Nhu Ngoc", "2026/11/profile-bs-1.jpg"),
    ("Dr Pham Dang Kha", "2026/11/profile-bs-3.jpg"),
]
doctor_ids = []
for i, (name, photo) in enumerate(DOCTORS, 1):
    slug = re.sub(r"[^a-z0-9]+", "-", name.lower().replace("dr ", "")).strip("-")
    _id = f"doctor-{slug}"
    doctor_ids.append(_id)
    add(
        {
            "_id": _id,
            "_type": "doctor",
            "name": name,
            "slug": {"_type": "slug", "current": slug},
            "order": i,
            "role": "KT Dental Centre™",
            "photo": img(photo, fallback_alt=name),
        }
    )

# ---------------------------------------------------------------- category
add({"_id": "category-our-blog", "_type": "category", "title": "Our Blog", "slug": {"_type": "slug", "current": "our-blog"}})

# ---------------------------------------------------------------- services
add(
    {
        "_id": "service-dental-implants",
        "_type": "service",
        "title": "Dental Implants",
        "slug": {"_type": "slug", "current": "dental-implants"},
        "order": 1,
        "excerpt": "Dental implants provide a permanent, reliable foundation for replacement teeth. Seamlessly integrated into the jawbone, they offer exceptional strength, stability, and aesthetics – helping you eat, speak, and smile with total confidence.",
        "image": img("2026/02/cay-rang-implant3-900x600-1.png", fallback_alt="Dental Implants"),
        "procedureType": "SurgicalProcedure",
        "bodyLocation": "Mouth, teeth and jaw",
        "howPerformed": "Dental implants are a modern method for restoring missing teeth by inserting a titanium post into the jawbone – acting like a natural tooth root. Once the post integrates with the bone, a crown is attached on top to create a complete tooth that is both aesthetic and durable.",
        "preparation": "Before undergoing implant surgery, you may be advised to modify certain lifestyle habits, such as smoking, to improve healing and treatment outcomes. In some cases, these changes should begin well in advance of surgery to ensure the mouth is in a suitable condition.",
        "followup": "Regular follow-up appointments (typically every 4–6 months) are important, as early implant issues may not always present noticeable symptoms.",
        "seo": seo_for("dental-implant"),
        "sections": [
            sec(
                "heroSection",
                heading="Dental Implants",
                subheading="Since 2024, KT Dental™ has been redefining modern dentistry in Vietnam through an Australian-aligned clinical model focused on safety, transparency, and precision.\n\nBuilt on structured treatment protocols and advanced digital technology, KT Dental™ is committed to delivering long-term functional and aesthetic outcomes — where every smile is designed with integrity, clinical excellence, and patient-first care.",
                image=img(S["KTBG"], fallback_alt="KT Dental Centre"),
                ctas=[cta("Book a quick consultation", "#book")],
            ),
            sec(
                "textImageSection",
                eyebrow="Restore Missing Teeth with Australian Technology",
                heading="Dental Implants",
                body=rt(
                    "At KT Dental Centre™, we offer advanced dental implant solutions for those who have lost teeth due to trauma, decay, or age. Combining precision technology with Australian-standard protocols, our implants are designed to restore both the function and natural beauty of your smile.",
                    "Dental implants provide a permanent, reliable foundation for replacement teeth. Seamlessly integrated into the jawbone, they offer exceptional strength, stability, and aesthetics – helping you eat, speak, and smile with total confidence.",
                    "We understand that feeling. At KT Dental Centre™, dental implants are not just about replacing teeth, they are a solution to help you regain confidence, chewing ability, and a better quality of life each day.",
                ),
                image=img("2026/02/cay-rang-implant3-900x600-1.png", fallback_alt="Dental Implants"),
                imagePosition="left",
                ctas=[cta("Book a quick consultation", "#book")],
            ),
            sec(
                "textImageSection",
                tone="white",
                heading="What is Dental Implants?",
                body=rt(
                    "Dental implants are a modern method for restoring missing teeth by inserting a titanium post into the jawbone – acting like a natural tooth root. Once the post integrates with the bone, a crown is attached on top to create a complete tooth that is both aesthetic and durable.",
                    "At KT Dental Centre™, we apply advanced digital implant technology from Australia. Using 3D imaging (CBCT), our dentists can precisely assess the jawbone structure and nerve structure to create an optimal treatment plan for each case.",
                    "The outstanding advantages of this technique include precise positioning and minimally invasive, helping to reduce post-operative pain and shorten recovery time. Additionally, the shape and colour of the tooth are designed to closely mimic natural teeth, providing a result that is natural, long-lasting, and comfortable for patients.",
                ),
                image=img("2025/06/DENTAL-IMPLANT-3-1.jpg"),
                imagePosition="right",
            ),
            sec("ctaSection", tone="teal", heading="Our Most Advanced Smart Smile Solutions", ctas=[cta("Book Consultation", "#book")]),
            sec(
                "featureGridSection",
                heading="Benefits of Dental Implants",
                intro=rt(
                    "With over a decade of clinical experience, KT Dental Centre™ delivers comprehensive dental care guided by precision, safety, and internationally aligned standards.",
                    "We support Australian patients seeking high-quality treatment in Vietnam through transparent communication, regulated clinical practice, and personalised treatment planning.",
                    "Our approach combines modern technology, evidence-based dentistry, and a commitment to long-term oral health outcomes — not short-term cosmetic results.",
                    "We believe trust is built through clarity, compliance, and consistent patient care.",
                ),
                columns=3,
                items=[
                    feature("Firm Chewing Like Natural Teeth", rt("Implants integrate firmly into the jawbone, giving a natural and stable chewing sensation. You can enjoy all kinds of food without pain or the limitations of removable dentures.")),
                    feature("Natural Aesthetic Appearance", rt("The ceramic tooth crown is custom-designed to match your face and natural teeth, bringing a harmonious smile that is difficult to distinguish from real teeth.")),
                    feature("Prevent Tooth Shifting", rt("Long-term tooth loss causes adjacent teeth to tilt, create gaps, and trap food – leading to cavities, gum inflammation, and further tooth loss. Implants help stabilise spacing and maintain jaw structure.")),
                    feature("Prevent Jawbone Loss", rt("Implant posts stimulate jawbone growth, preventing bone loss after tooth loss – the main cause of sunken cheeks, premature ageing, and facial deformities.")),
                    feature("Long-Lasting Effectiveness", rt("With biocompatible titanium and precise implant techniques, dental implants are highly durable. With proper care, they can last for many years.")),
                ],
                ctas=[cta("Book a quick consultation", "#book")],
            ),
            sec(
                "textImageSection",
                tone="white",
                heading="Why Choose Dental Implants at KT Dental Centre™",
                body=rt(
                    "– Extensive implant experience with thousands of cases completed, supporting predictable and long-term outcomes.",
                    "– Computer-guided implant planning using advanced digital technology to ensure precise placement and optimal function.",
                    "– Continuous clinical development and updated treatment protocols aligned with international standards.",
                    "Dental implants are designed not only to restore aesthetics, but also to improve chewing efficiency, speech clarity, and overall oral health stability.",
                    "Results may vary. For detailed information regarding treatment risks and suitability, a personalised clinical assessment is recommended.",
                    "Please note that outcomes shown in before-and-after images relate to individual cases and may not represent results achievable for every patient.",
                ),
                image=img(S["KT5"], fallback_alt="KT Dental Centre clinic"),
                imagePosition="right",
            ),
            sec(
                "textImageSection",
                heading="Post-Implant Recovery Protocol",
                body=rt(
                    "After the procedure, you should rest completely for the first 1–2 days to support optimal healing. Swelling and minor bleeding are normal; you can reduce swelling with a cold compress at the implant site. During this period, avoid hard or chewy foods, and prioritise soft, easy-to-swallow foods such as porridge, ice cream, pudding, scrambled eggs… Maintain gentle oral hygiene using specialised mouthwash, and limit brushing or flossing in the first few days to avoid injuring the gums.",
                    "Strictly follow your doctor’s medication instructions, and don’t hesitate to contact us if you notice any unusual signs or prolonged discomfort after the procedure.",
                ),
                image=img("2026/03/cnsent.jpg", fallback_alt="Post-Implant Recovery Protocol"),
                imagePosition="left",
            ),
            tourism_cta(),
            claims_section(),
            cases_section(service=True),
            faq_section(),
            booking_section(),
        ],
    }
)

add(
    {
        "_id": "service-porcelain-veneers",
        "_type": "service",
        "title": "T Veneers® - Cosmetic Dentistry",
        "slug": {"_type": "slug", "current": "porcelain-veneers"},
        "order": 2,
        "image": img("2025/06/TVeneer-nen-den-1-1.jpg", fallback_alt="Porcelain T Veneers®"),
        "procedureType": "NoninvasiveProcedure",
        "bodyLocation": "Teeth",
        "seo": {"_type": "seo", "title": "Porcelain T Veneers®", "noIndex": True},
        "sections": [
            sec("heroSection", heading="Porcelain T Veneers®", image=img("2025/06/Veneer-3-1.jpg", fallback_alt="Porcelain T Veneers®"), ctas=[cta("Book Consultation", "#book")]),
            booking_section(),
        ],
    }
)
report["notes"].append(
    "Porcelain T Veneers®: the old page /porcelain-t-veneers/ returns 404, so there is no body text to copy. Only the title (menu + home card), card image and background image exist. The service is seeded with noIndex: true until the clinic supplies content."
)

# ---------------------------------------------------------------- pages
add(
    {
        "_id": "page-home",
        "_type": "page",
        "title": "Home",
        "slug": {"_type": "slug", "current": "home"},
        "seo": seo_for("home"),
        "sections": [
            sec(
                "heroSection",
                heading="Australian-Standard Dentistry Designed for Life.",
                subheading="Personalised dental care built on precision, safety and long-term results.",
                image=img("2026/07/kt-dental.jpg", fallback_alt="KT Dental Centre"),
                ctas=[cta("Book Consultation", "#book")],
            ),
            sec(
                "featureGridSection",
                tone="white",
                columns=3,
                items=[
                    feature(
                        "KT Dental Supports Children at Chợ Rẫy Hospital",
                        rt("Partnering with the Government Youth Union to bring hope and care to children in need."),
                        img("2026/07/2150-x-1135-1.jpg", fallback_alt="KT Dental Supports Children at Chợ Rẫy Hospital"),
                        cta("Read more", "/blog/kt-dental-love-for-every-child-community-program", "secondary"),
                    ),
                    feature(
                        "KT Dental Supports Children at Children's Hospital",
                        rt("Partnering with the Government Youth Union to bring hope and care to children in need."),
                        img("2026/07/banner-children-hospital.jpg", fallback_alt="KT Dental Supports Children at Children's Hospital"),
                        cta("Read more", "/blog/kt-dental-joins-community-initiative-program-childrens-hospital", "secondary"),
                    ),
                    feature(
                        "KT Dental Centre Recognised as One of the Top 5 Neodent® Implant Users",
                        rt("Another milestone in our journey of creating confident, healthy smiles."),
                        img("2026/08/top-5-neodent-implant.png", fallback_alt="KT Dental Centre Recognised as One of the Top 5 Neodent® Implant Users"),
                        cta("Read more", "/blog/top-5-neodent-implant-users", "secondary"),
                    ),
                ],
            ),
            sec(
                "statsSection",
                items=[{"_type": "claim", "_key": key(), "value": "5.0", "label": "Google Rating – 5.0 rating", "verified": False}],
            ),
            sec(
                "textImageSection",
                eyebrow="Australian Dental Centre in Vietnam",
                heading="KT DENTAL CENTRE™",
                body=rt(
                    "KT Dental Centre™ is a premium dental clinic located in Ho Chi Minh City, Vietnam, providing advanced dental care under an Australian-standard clinical model.",
                    "The clinic is fully licensed by the Ho Chi Minh City Department of Health (Licence No. 09364).",
                    "KT Dental Centre™ integrates modern dental technology, internationally aligned treatment protocols, and experienced clinicians to deliver high-quality, safe, and aesthetic dental care.",
                    "The clinic operates in collaboration with TCare Dental Centre® (Australia), bringing Australian dental technology and treatment philosophy to Vietnam. This model allows patients to receive international-standard dental treatment at approximately one-third of the cost compared with Australia.",
                    "For Australian patients, complimentary assessment and consultation can be arranged in Sydney prior to travelling to Vietnam, with ongoing aftercare and support also available in Australia for additional convenience and peace of mind.",
                    "At KT Dental Centre™, dentistry is approached as a balance of function, aesthetics, and long-term oral health. Each treatment plan is tailored individually to restore confident smiles and improve overall quality of life.",
                ),
                image=img("2026/03/DSC00784-2-1.jpg", fallback_alt="KT Dental Centre"),
                imagePosition="left",
                ctas=[cta("Book Consultation", "#book")],
            ),
            sec(
                "servicesSection",
                tone="white",
                heading="Premium Dental Services",
                intro=rt(
                    "From your consultation to the final result, we are committed to guiding you through a comfortable, transparent, and personalised dental journey. A healthy smile can positively influence how you look, feel, and live."
                ),
                services=[ref("service-dental-implants"), ref("service-porcelain-veneers")],
            ),
            sec("ctaSection", tone="teal", heading="Our Most Advanced Smart Smile Solutions", ctas=[cta("Book Consultation", "#book")]),
            sec(
                "doctorsSection",
                heading="Meet Our Doctors",
                intro=rt(
                    "Meet the experienced dental professionals behind every personalised treatment journey, combining clinical expertise, precision and a commitment to exceptional patient care."
                ),
                doctors=[ref(d) for d in doctor_ids],
            ),
            sec(
                "featureGridSection",
                tone="white",
                heading="Why Choose KT Dental Centre™?",
                intro=rt(
                    "With over a decade of clinical experience, KT Dental Centre™ delivers comprehensive dental care guided by precision, safety, and internationally aligned standards.",
                    "We support Australian patients seeking high-quality treatment in Vietnam through transparent communication, regulated clinical practice, and personalised treatment planning.",
                    "Our approach combines modern technology, evidence-based dentistry, and a commitment to long-term oral health outcomes — not short-term cosmetic results.",
                    "We believe trust is built through clarity, compliance, and consistent patient care.",
                ),
                columns=2,
                items=[
                    feature(
                        "Before and Aftercare Support in Australia",
                        rt(
                            ("li", "Complimentary Assessment & Consultation in Sydney, Australia"),
                            ("li", "Ongoing Aftercare & Support Available in Sydney, Australia"),
                            ("li", "Australian-Standard Dentistry with Premium Materials & Protocols"),
                        ),
                    ),
                    feature(
                        "Clinical Compliance & Standards",
                        rt(
                            ("li", "A licensed practice operating within regulated healthcare frameworks"),
                            ("li", "Qualified dental practitioners with verified credentials"),
                            ("li", "Infection control protocols aligned with international standards"),
                            ("li", "Clear documentation and informed consent before treatment"),
                        ),
                    ),
                    feature(
                        "Transparent & Patient-Centred Care",
                        rt(
                            ("li", "Detailed treatment explanations and cost breakdowns"),
                            ("li", "No hidden fees — clarity before commitment"),
                            ("li", "Individualised treatment planning"),
                            ("li", "Ongoing support before and after procedures"),
                        ),
                    ),
                    feature(
                        "Designed for Long-Term Results",
                        rt(
                            ("li", "Evidence-based clinical techniques"),
                            ("li", "Functional and aesthetic balance"),
                            ("li", "Focus on durability and oral health sustainability"),
                            ("li", "Natural-looking outcomes tailored to each patient"),
                        ),
                    ),
                ],
                ctas=[cta("Book a quick consultation", "#book")],
            ),
            tourism_cta(),
            claims_section(),
            cases_section(),
            faq_section(),
            booking_section(),
        ],
    }
)

add(
    {
        "_id": "page-dental-tourism-vietnam",
        "_type": "page",
        "title": "Vietnam Dental Tourism",
        "slug": {"_type": "slug", "current": "dental-tourism-vietnam"},
        "seo": seo_for("vietnam-dental-tourism"),
        "sections": [
            sec(
                "heroSection",
                heading="Australian-Standard Dental Tourism",
                subheading="Discover dental solutions guided by Australian clinical standards and personalised smile analysis. Each case is carefully assessed to ensure aesthetic harmony, enamel preservation, and long-term function.",
                image=img(S["KTBG"], fallback_alt="KT Dental Centre"),
                ctas=[cta("Book Online", "#book")],
            ),
            sec(
                "textImageSection",
                eyebrow="From Australia to Vietnam",
                heading="A New Standard in Dental Tourism",
                body=rt(
                    "KT Dental™ operates under a clinical governance and management framework based on Australian-standard dentistry, with a strong emphasis on patient safety, transparency in treatment planning, and predictable long-term outcomes.",
                    "For the first time, patients have the opportunity to experience Australian-standard dental treatment at Vietnamese costs. Consultations and treatment planning can be arranged in Sydney, allowing patients to discuss their needs, understand their treatment options, and prepare their care plan before travelling.",
                    "The clinical treatment phase is then carried out at KT Dental™ in Ho Chi Minh City, where the same internationally structured protocols, modern technology, and carefully coordinated processes are applied.",
                    "This integrated model allows patients to receive high-quality cosmetic and restorative dental care in a seamless cross-border journey, combining the reassurance of consultation in Australia with the accessibility and efficiency of treatment in Vietnam.",
                ),
                image=img("2026/03/586174462_122197983944334691_1527847227269860755_n-1-1.jpg"),
                imagePosition="left",
            ),
            sec(
                "textImageSection",
                tone="white",
                heading="Why Do Overseas Patients Choose Vietnam?",
                body=rt(
                    "Vietnam is a leading destination for international dental care, combining modern clinical facilities with efficient treatment scheduling.",
                    "At KT Dental Centre™, procedures are delivered under Australian-aligned clinical standards, ensuring precision planning, safety protocols, and transparent care pathways — providing overseas patients with confidence and clarity throughout their treatment journey.",
                ),
                image=img("2026/03/619261191_122205447386334691_4017917182484427998_n-1.jpg"),
                imagePosition="right",
            ),
            sec(
                "ctaSection",
                tone="teal",
                heading="Start Your Australian-Standard Smile Journey",
                image=img("2026/03/602881904_122202367028334691_6009602281326843771_n-1.jpg"),
                ctas=[cta("Book Online", "#book")],
            ),
            sec(
                "featureGridSection",
                heading="3 Reasons Why Overseas Patients Choose KT Dental™",
                intro=rt(
                    "At KT Dental Centre™, dental tourism is structured around Australian clinical standards, transparent planning, and personalised care coordination.",
                    "From your initial online consultation to post-treatment follow-up, every step is carefully managed to ensure safety, clarity, and predictable outcomes.",
                ),
                columns=3,
                items=[
                    feature(
                        "Australian Clinical Governance",
                        rt("All treatment protocols are aligned with structured Australian clinical standards.\nComprehensive digital planning and evidence-based assessments ensure precision and long-term stability."),
                    ),
                    feature(
                        "Efficient & Coordinated Treatment Scheduling",
                        rt("We design streamlined treatment timelines for overseas patients, allowing complex procedures to be completed within a well-managed travel period. Clear communication and pre-arrival planning minimise uncertainty and maximise efficiency."),
                    ),
                    feature(
                        "Transparent & Responsible Care",
                        rt("Detailed treatment plans, material specifications, and cost breakdowns are provided before travel.\nOur approach prioritises safety, informed consent, and long-term oral health — not short-term cosmetic results."),
                    ),
                ],
                ctas=[cta("Book Your Overseas Consultation", "#book")],
            ),
            sec(
                "featureGridSection",
                tone="white",
                eyebrow="Safety & Regulatory Compliance",
                heading="Structured Clinical Standards You Can Trust",
                intro=rt(
                    "At KT Dental Centre™, patient safety is governed by structured clinical protocols aligned with Australian standards of care.",
                    "Our facility operates under licensed medical regulations, with strict adherence to sterilisation, infection control, and documentation procedures.",
                ),
                columns=2,
                items=[
                    feature(
                        "Clinical Governance Framework",
                        rt(
                            ("li", "Comprehensive pre-treatment assessment and case review"),
                            ("li", "Digital diagnostic planning before any intervention"),
                            ("li", "Evidence-based treatment protocols"),
                            ("li", "Multidisciplinary oversight for complex cases"),
                        ),
                    ),
                    feature(
                        "Infection Control Standards",
                        rt(
                            ("li", "Hospital-grade sterilisation systems"),
                            ("li", "Single-use certified materials"),
                            ("li", "Structured cross-infection prevention"),
                            ("li", "Continuous hygiene monitoring"),
                        ),
                    ),
                    feature(
                        "Transparency & Documentation",
                        rt(
                            ("li", "Detailed written treatment plans"),
                            ("li", "Clear material specifications"),
                            ("li", "Full disclosure of risks and alternatives"),
                            ("li", "Documented informed consent"),
                        ),
                    ),
                    feature(
                        "Ongoing Professional Development",
                        rt("Our clinicians undertake continuous professional development aligned with international standards, ensuring updated knowledge, refined techniques, and responsible patient care."),
                    ),
                ],
            ),
            sec(
                "textImageSection",
                heading="The Importance of Choosing the Right Dental Provider",
                body=rt(
                    "Seeking dental treatment overseas can sometimes involve uncertainties if treatment standards, communication, and long-term care are not clearly structured. Patients may worry about who is performing the treatment, whether clinical protocols meet international standards, how clearly treatment plans are explained, and what support will be available after the procedure.",
                    "KT Dental™ addresses these concerns by introducing, for the first time in Vietnam, a dental model designed to follow Australian-quality clinical standards. Every stage of care, from consultation and treatment planning to clinical procedures and follow-up — is delivered through carefully structured protocols that prioritise patient safety, transparency, and predictable outcomes.",
                    "By adopting an Australian-standard approach to dentistry, KT Dental™ focuses on clear communication, rigorous sterilisation and safety procedures, and comprehensive treatment planning so patients can feel confident in every step of their dental journey. This model allows patients to experience Australian-quality dentistry while benefiting from the accessibility of treatment in Vietnam.",
                ),
                image=img(S["KT5"], fallback_alt="KT Dental Centre clinic"),
                imagePosition="right",
                ctas=[cta("Book online", "#book")],
            ),
            sec(
                "featureGridSection",
                tone="white",
                columns=4,
                items=[
                    feature(
                        "Australian-Standard Dentistry in Vietnam",
                        rt("KT Dental™ proudly delivers Australian-standard clinical excellence within a structured and transparent framework. We focus on safe, predictable, and refined outcomes — designed for patients seeking trusted dental tourism solutions."),
                        img("2026/03/557454242_122191821896334691_5726189833255068707_n-1.jpg", fallback_alt="Australian-Standard Dentistry in Vietnam"),
                    ),
                    feature(
                        "Individualised Treatment Planning",
                        rt("Each patient receives a personalised treatment roadmap tailored to clinical needs, travel timelines, and aesthetic goals. Our approach combines attentive care, specialist expertise, and internationally aligned standards."),
                        img("2026/03/557627834_122191821836334691_6771171181829628508_n-1.jpg", fallback_alt="Individualised Treatment Planning"),
                    ),
                    feature(
                        "Designed for Predictable Outcomes",
                        rt("Our advanced digital workflows allow for accurate smile design, precise execution, and durable restorations. Every treatment is structured to support long-term function, aesthetic harmony, and stability."),
                        img("2026/03/557597122_122191821806334691_3998930581616324379_n-1.jpg", fallback_alt="Designed for Predictable Outcomes"),
                    ),
                    feature(
                        "Advanced Clinical Technology",
                        rt("We utilise state-of-the-art diagnostic and treatment systems to ensure precision in every stage of care. From digital scanning to guided treatment planning, technology supports both accuracy and patient comfort throughout your journey."),
                        img("2026/03/557641951_122191821860334691_2267831133040454625_n-1.jpg", fallback_alt="Advanced Clinical Technology"),
                    ),
                ],
            ),
            sec(
                "servicesSection",
                heading="Australian-Standard Dental Care",
                intro=rt("Your dental tourism journey is carefully structured around your individual needs, length of stay, and treatment goals — ensuring safety, transparency, and long-term results."),
                services=[ref("service-dental-implants"), ref("service-porcelain-veneers")],
            ),
            claims_section(),
            cases_section(),
            faq_section(),
            booking_section(),
        ],
    }
)

add(
    {
        "_id": "page-results",
        "_type": "page",
        "title": "Results",
        "slug": {"_type": "slug", "current": "results"},
        "seo": seo_for("results"),
        "sections": [
            sec("heroSection", heading="Before & Afters", subheading="Transform Your Smile with KT Dental™", image=img(S["KTBG"], fallback_alt="KT Dental Centre")),
            sec(
                "statsSection",
                intro=rt(
                    "With a remarkable history of over 50,000 successful smile transformations, KT Dental™ is a globally trusted name in creating life-changing results. Explore 1,000 stunning smile makeovers and take the first step toward achieving the smile you’ve always dreamed of!"
                ),
                items=[
                    {"_type": "claim", "_key": key(), "value": "over 50,000", "label": "successful smile transformations", "verified": False},
                    {"_type": "claim", "_key": key(), "value": "1,000", "label": "stunning smile makeovers", "verified": False},
                ],
            ),
            sec(
                "casesSection",
                intro=rt("A selection of real patient cases, showcasing thoughtful planning, precise execution, and results designed to look natural and last."),
                limit=12,
            ),
            faq_section(),
            booking_section(),
        ],
    }
)

add(
    {
        "_id": "page-contact",
        "_type": "page",
        "title": "Contact",
        "slug": {"_type": "slug", "current": "contact"},
        "seo": seo_for("contact"),
        "sections": [
            sec(
                "heroSection",
                heading="Contact Our Team",
                subheading="Begin your dental journey with guidance from a team committed to Australian clinical standards, transparent care, and personalised treatment planning.\n\nWhether you are exploring dental implants, or a full smile transformation, our team will review your case and help you understand the most suitable options for your needs.\n\nEvery consultation is designed to provide clarity, comfort, and confidence before your treatment begins.",
                image=img(S["KTBG"], fallback_alt="KT Dental Centre"),
            ),
            sec(
                "bookingSection",
                anchorId={"_type": "slug", "current": "book"},
                eyebrow="Get In Touch",
                heading="Consult With Our Dental Team",
                body=rt(
                    "With an experienced team of dental clinicians and modern technology aligned with Australian clinical standards, KT Dental Centre™ provides personalised consultation and treatment planning to help patients better understand their oral health and suitable treatment options.",
                    "We offer tailored consultations for services such as dental implants, full mouth restorations, and comprehensive smile rehabilitation, ensuring clear treatment planning, safety, and long-term results.",
                    ("h3", "KT DENTAL CENTRE"),
                    ("strong", "Address:"),
                    "No. 1 Suong Nguyet Anh Street, Ben Thanh Ward, Ho Chi Minh City, Vietnam",
                    ("strong", "Phone:"),
                    # The clinic confirmed +61 2 8766 6697 is the only contact number (2026-12-08)
                    "+61 2 8766 6697",
                    ("strong", "Opening hours"),
                    "Monday to Sunday: 8:00 am – 18:00 pm",
                    "Public Holidays: Closed",
                ),
            ),
            sec(
                "contactSection",
                tone="white",
                eyebrow="Our Clinic Location",
                heading="KT DENTAL CENTRE",
                body=rt(
                    "KT Dental™ – Suong Nguyet Anh Street, District 1, Ho Chi Minh City",
                    "KT Dental™ is a premium dental clinic officially licensed by the Ho Chi Minh City Department of Health (Licence No. 09364).",
                    "KT Dental™ operates under an Australian-standard clinical model, integrating advanced dental technology, internationally standardised treatment protocols, and experienced clinicians to deliver high-quality, safe, and aesthetic dental care.",
                ),
            ),
            sec(
                "featureGridSection",
                heading="Why Overseas Patients Contact KT Dental™",
                intro=rt(
                    "Many international patients reach out to KT Dental Centre™ before travelling to Vietnam to better understand their treatment options, timelines, and expected outcomes.",
                    "Our team provides structured consultation guidance based on Australian clinical standards, ensuring clarity, transparency, and confidence before beginning treatment.",
                ),
                columns=3,
                items=[
                    feature("Australian Clinical Standards", rt("All treatment planning follows structured Australian clinical protocols. Through digital assessments and personalised consultation, we help patients understand suitable treatment options and expected outcomes before they travel.")),
                    feature(
                        "Clear Treatment Planning",
                        rt(
                            "Our team provides clear guidance on treatment timelines, estimated procedures, and preparation before arriving in Vietnam.",
                            "This helps overseas patients plan their trip with confidence and avoid unnecessary uncertainty.",
                        ),
                    ),
                    feature("Support for International Patients", rt("We assist patients travelling from Australia and other countries with consultation coordination, scheduling, and pre-arrival preparation to ensure a smooth dental tourism experience.")),
                ],
                ctas=[cta("Book Your Overseas Consultation", "#book")],
            ),
        ],
    }
)

_s = BeautifulSoup(open(SNAP / "html/treatment-risks.html", encoding="utf-8").read(), "lxml")
_w = _s.find(attrs={"data-widget_type": "html.default"})
risks_body = html_to_pt(str(_w.select_one(".elementor-widget-container") or _w))
add(
    {
        "_id": "page-treatment-risks",
        "_type": "page",
        "title": "Treatment Risks",
        "slug": {"_type": "slug", "current": "treatment-risks"},
        "seo": seo_for("treatment-risks"),
        "sections": [
            sec("heroSection", heading="Dental Implants & Full-Arch Implant Treatment (TCare OneArch™)"),
            sec("textImageSection", tone="white", body=risks_body),
            booking_section(),
        ],
    }
)

cover = json.load(open(SNAP / "wp/cover.json"))[0]
add(
    {
        "_id": "page-note-to-our-patients",
        "_type": "page",
        "title": "Note To Our Patients",
        "slug": {"_type": "slug", "current": "note-to-our-patients"},
        "seo": {"_type": "seo", "title": meta.get("cover__note-to-our-patients", {}).get("title"), "noIndex": False},
        "sections": [
            sec("heroSection", heading="Note To Our Patients"),
            sec("textImageSection", tone="white", body=html_to_pt(cover["content"]["rendered"])),
        ],
    }
)

add(
    {
        "_id": "page-blog",
        "_type": "page",
        "title": "Our Blog",
        "slug": {"_type": "slug", "current": "blog"},
        "seo": seo_for("our-blog"),
        "sections": [
            sec(
                "heroSection",
                heading="Our Blogs",
                subheading="Discover a wealth of informative content designed to provide you with knowledge about dental health, treatments and care.",
                image=img(S["KTBG"], fallback_alt="KT Dental Centre"),
            ),
            sec("postsSection", limit=12),
        ],
    }
)

# ---------------------------------------------------------------- cases
CASES = [
    # (wp id, combined image path(s) shown on the old site, treatment label shown)
    (3276, ["2026/03/ba23.jpg"], "Dental Implants", True),
    (3275, ["2026/03/ba14.jpg"], "Dental Implants", True),
    (3273, ["2026/03/ba19-1.jpg", "2026/03/ba19.jpg"], "Dental Implants", True),
    (3126, ["2026/03/ba12.jpg"], "Dental Implant", True),
    (3274, ["2026/03/ba6.jpg", "2026/03/ba7.jpg"], None, False),
    (3255, ["2026/03/ba2-1.jpg", "2026/03/ba2.jpg"], None, False),
]
smile = {c["id"]: c for c in json.load(open(SNAP / "wp/smile_case.json"))}
for order, (wid, imgs, label, shown) in enumerate(CASES, 1):
    c = smile[wid]
    d = {
        "_id": f"case-{order}",
        "_type": "beforeAfterCase",
        "title": c["title"]["rendered"],
        "service": {"_type": "reference", "_ref": "service-dental-implants"},
        "combined": img(imgs[0], fallback_alt="Dental implant case – before and after"),
        "consent": False,
        "order": order,
    }
    if label:
        d["treatmentLabel"] = label
    docs.append(d)
report["notes"].append(
    "Before/after cases: 6 smile_case posts. 4 were shown on the old site (Darrel, Cameron, Finoa, Amanda). 'Implant (Shane Dunn)' and 'Implant-Judi' had no category and were not shown; they are seeded too. Each image is a single combined before/after photo, so it goes into `combined`. Alternative images not used: ba19.jpg, ba7.jpg, ba2.jpg. consent=false on all, so none are shown until the clinic confirms consent. Titles contain patient first names – review before publishing."
)

# ---------------------------------------------------------------- posts
VI = re.compile(r"[ăâđêôơưạảấầẩẫậắằẳẵặẹẻẽếềểễệỉịọỏốồổỗộớờởỡợụủứừửữựỳỵỷỹ]", re.I)
posts = json.load(open(SNAP / "wp/posts_1.json"))
for p in posts:
    slug = p["slug"]
    title = BeautifulSoup(p["title"]["rendered"], "html.parser").get_text()
    m = meta.get(slug, {})
    fm = MEDIA_BY_ID.get(p["featured_media"])
    d = {
        "_id": f"post-{slug}",
        "_type": "post",
        "title": title,
        "slug": {"_type": "slug", "current": slug},
        "publishedAt": p["date_gmt"] + "Z",
        "category": {"_type": "reference", "_ref": "category-our-blog"},
        "language": "vi" if VI.search(title) else "en",
        "body": html_to_pt(p["content"]["rendered"], fallback_alt=title),
        "seo": {"_type": "seo", "title": m.get("title"), "description": m.get("description"), "noIndex": False},
    }
    if m.get("description"):
        d["excerpt"] = m["description"]
    if fm:
        d["mainImage"] = img(fm["source_url"], fm.get("alt_text"), fallback_alt=title)
    docs.append(d)


# ---------------------------------------------------------------- write
def clean(o):
    if isinstance(o, dict):
        return {k: clean(v) for k, v in o.items() if v is not None}
    if isinstance(o, list):
        return [clean(x) for x in o]
    return o


OUT.mkdir(parents=True, exist_ok=True)
with open(OUT / "dataset.ndjson", "w", encoding="utf-8") as f:
    for d in docs:
        f.write(json.dumps(clean(d), ensure_ascii=False) + "\n")
json.dump(report, open(OUT / "_report.json", "w"), ensure_ascii=False, indent=1)
print(f"{len(docs)} documents written")
