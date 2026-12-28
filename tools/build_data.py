#!/usr/bin/env python3
"""Builds game/data.json, game/data.js, docs/market-lines.xlsx and docs/market-lines.csv
from the script defined in this file. Edit the text below, run `python3 tools/build_data.py`,
then regenerate the audio for any line you changed (make-audio.php)."""
import json, csv, os, sys
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))

# ---------- numbers in Spanish ----------
U = ["cero","uno","dos","tres","cuatro","cinco","seis","siete","ocho","nueve","diez","once","doce","trece","catorce",
     "quince","dieciséis","diecisiete","dieciocho","diecinueve","veinte","veintiuno","veintidós","veintitrés",
     "veinticuatro","veinticinco","veintiséis","veintisiete","veintiocho","veintinueve"]
T = {3:"treinta",4:"cuarenta",5:"cincuenta",6:"sesenta",7:"setenta",8:"ochenta",9:"noventa"}
def words(n):
    if n < 30: return U[n]
    if n < 100: return T[n//10] + ("" if n % 10 == 0 else " y " + U[n % 10])
    if n == 100: return "cien"
    if n < 200: return "ciento " + words(n - 100)
    if n < 300:
        r = n - 200
        return "doscientos" + ("" if r == 0 else " " + words(r))
    raise ValueError(n)

CAP = 200            # most a student can spend at one stall (largest bill)
BILLS = [20, 50, 100, 200]
BILL_WORDS = {20:"veinte", 50:"cincuenta", 100:"cien", 200:"doscientos"}

TTS_BASE = ("Speak Mexican Spanish as a friendly market vendor talking to a beginning student. "
            "Clear, natural, slightly slower than normal. Say prices and numbers very clearly.")

VENDORS = {
 "lupe": dict(name="Doña Lupe", stall="Verduras", sign="VERDURAS", voice="sage",
              tone="A cheerful, kind older woman.", skin="#c68a5a", hair="#5b4a42", look="bun", apron="#3f8f4a", awning=["#3f8f4a","#f6f1e3"]),
 "chuy": dict(name="Don Chuy", stall="Carnes y pescados", sign="CARNES Y PESCADOS", voice="onyx",
              tone="A calm, warm middle-aged man with a deeper voice.", skin="#b9784a", hair="#2c2a2a", look="hat", apron="#e8e8ee", awning=["#b3262f","#f6f1e3"]),
 "rosa": dict(name="Doña Rosa", stall="Comida y bebidas", sign="COMIDA Y BEBIDAS", voice="coral",
              tone="An energetic, upbeat woman.", skin="#d29a6e", hair="#2a1f1c", look="scarf", apron="#e2a02b", awning=["#e2a02b","#f6f1e3"]),
}

# vendor lines: (id suffix, es, en)
VL = {
 "lupe": [("greet_am","¡Buenos días! Pase, pase.","Good morning! Come in, come in."),
          ("greet_pm","¡Buenas tardes! Pase, pase.","Good afternoon! Come in, come in."),
          ("ask","¿Qué va a llevar hoy?","What are you going to take today?"),
          ("more","¿Algo más?","Anything else?"),
          ("pardon","¿Perdón? No entiendo.","Excuse me? I don't understand."),
          ("exact","Es exacto. ¡Muchas gracias!","That's exact. Thank you very much!"),
          ("bye","¡Gracias! Hasta luego. Que tenga buen día.","Thanks! See you later. Have a nice day.")],
 "chuy": [("greet_am","¡Buenos días! Bienvenido.","Good morning! Welcome."),
          ("greet_pm","¡Buenas tardes! Bienvenido.","Good afternoon! Welcome."),
          ("ask","Dígame, ¿qué necesita?","Tell me, what do you need?"),
          ("more","¿Necesita algo más?","Do you need anything else?"),
          ("pardon","¿Cómo? ¿Puede repetir, por favor?","What? Can you repeat that, please?"),
          ("exact","Exacto. Gracias.","Exact. Thank you."),
          ("bye","Gracias. ¡Hasta pronto!","Thanks. See you soon!")],
 "rosa": [("greet_am","¡Hola! ¡Buenos días!","Hi! Good morning!"),
          ("greet_pm","¡Hola! ¡Buenas tardes!","Hi! Good afternoon!"),
          ("ask","¿Qué quiere comer hoy?","What do you want to eat today?"),
          ("more","¿Quiere algo más?","Do you want anything else?"),
          ("pardon","¿Perdón? ¿Qué dice?","Excuse me? What did you say?"),
          ("exact","¡Justo! Muchas gracias.","Just right! Thanks a lot."),
          ("bye","¡Buen provecho! Hasta luego.","Enjoy your food! See you later.")],
}
TOT = {"lupe":("Muy bien. En total son {w} pesos.","All right. That's {n} pesos in total."),
       "chuy":("Son {w} pesos.","That's {n} pesos."),
       "rosa":("¡Listo! Son {w} pesos.","Ready! That's {n} pesos.")}
CHG = {"lupe":("Aquí tiene su cambio: {w} pesos. ¡Gracias!","Here is your change: {n} pesos. Thank you!"),
       "chuy":("Su cambio son {w} pesos. Gracias.","Your change is {n} pesos. Thank you."),
       "rosa":("Aquí está su cambio: {w} pesos. ¡Gracias!","Here is your change: {n} pesos. Thank you!")}

# items: id, vendor, label, label_en, definite article phrase, verb, unit phrase (es,en), price, quantities, comment
def kilo(n_es, n_en, price, half=True, one=True, two=False):
    q = []
    if half: q.append(("half", f"medio kilo de {n_es}", f"half a kilo of {n_en}", price // 2))
    if one:  q.append(("one",  f"un kilo de {n_es}",    f"one kilo of {n_en}",    price))
    if two:  q.append(("two",  f"dos kilos de {n_es}",  f"two kilos of {n_en}",   price * 2))
    return q
def each(pairs):  # [(key, es, en, price)]
    return pairs

ITEMS = [
 # --- verduras
 dict(id="tomates", v="lupe", es="tomates", en="tomatoes", d="los tomates", verb="cuestan", unit=("el kilo","a kilo"), price=30, art="tomato",
      q=kilo("tomates","tomatoes",30,two=True), c=("¡Están muy frescos!","They're very fresh!")),
 dict(id="cebollas", v="lupe", es="cebollas", en="onions", d="las cebollas", verb="cuestan", unit=("el kilo","a kilo"), price=20, art="onion",
      q=kilo("cebollas","onions",20,two=True), c=("¡Son del campo!","They're from the countryside!")),
 dict(id="zanahorias", v="lupe", es="zanahorias", en="carrots", d="las zanahorias", verb="cuestan", unit=("el kilo","a kilo"), price=20, art="carrot",
      q=kilo("zanahorias","carrots",20,two=True), c=("¡Están muy dulces!","They're very sweet!")),
 dict(id="papas", v="lupe", es="papas", en="potatoes", d="las papas", verb="cuestan", unit=("el kilo","a kilo"), price=30, art="potato",
      q=kilo("papas","potatoes",30,two=True), c=("¡Son perfectas para una sopa!","They're perfect for a soup!")),
 dict(id="limones", v="lupe", es="limones", en="limes", d="los limones", verb="cuestan", unit=("el kilo","a kilo"), price=40, art="lime",
      q=kilo("limones","limes",40,two=True), c=("¡Están muy jugosos!","They're very juicy!")),
 dict(id="aguacates", v="lupe", es="aguacates", en="avocados", d="los aguacates", verb="cuestan", unit=("el kilo","a kilo"), price=60, art="avocado",
      q=kilo("aguacates","avocados",60,two=True), c=("¡Están maduros!","They're ripe!")),
 # --- carnes y pescados
 dict(id="pollo", v="chuy", es="pollo", en="chicken", d="el pollo", verb="cuesta", unit=("el kilo","a kilo"), price=90, art="chicken",
      q=kilo("pollo","chicken",90,two=True), c=("Es pollo fresco de hoy.","It's fresh chicken from today.")),
 dict(id="res", v="chuy", es="carne de res", en="beef", d="la carne de res", verb="cuesta", unit=("el kilo","a kilo"), price=180, art="beef",
      q=kilo("carne de res","beef",180), c=("Es carne de primera.","It's top-quality meat.")),
 dict(id="pescado", v="chuy", es="pescado", en="fish", d="el pescado", verb="cuesta", unit=("el kilo","a kilo"), price=140, art="fish",
      q=kilo("pescado","fish",140), c=("El pescado llegó esta mañana.","The fish arrived this morning.")),
 dict(id="camarones", v="chuy", es="camarones", en="shrimp", d="los camarones", verb="cuestan", unit=("el kilo","a kilo"), price=240, art="shrimp",
      q=kilo("camarones","shrimp",240,one=False), c=("Los camarones están muy frescos.","The shrimp are very fresh.")),
 dict(id="chuletas", v="chuy", es="chuletas de cerdo", en="pork chops", d="las chuletas de cerdo", verb="cuestan", unit=("el kilo","a kilo"), price=120, art="chop",
      q=kilo("chuletas de cerdo","pork chops",120), c=("Están muy buenas.","They're very good.")),
 # --- comida y bebidas
 dict(id="pastor", v="rosa", es="tacos al pastor", en="tacos al pastor", d="los tacos al pastor", verb="cuestan", unit=("cada uno","each"), price=15, art="taco_pastor",
      q=each([("t2","dos tacos al pastor","two tacos al pastor",30),("t3","tres tacos al pastor","three tacos al pastor",45),("t4","cuatro tacos al pastor","four tacos al pastor",60)]),
      c=("¡Están recién hechos!","They're freshly made!")),
 dict(id="tpescado", v="rosa", es="tacos de pescado", en="fish tacos", d="los tacos de pescado", verb="cuestan", unit=("cada uno","each"), price=25, art="taco_fish",
      q=each([("t2","dos tacos de pescado","two fish tacos",50),("t3","tres tacos de pescado","three fish tacos",75),("t4","cuatro tacos de pescado","four fish tacos",100)]),
      c=("¡Son mi especialidad!","They're my specialty!")),
 dict(id="tcamaron", v="rosa", es="tacos de camarón", en="shrimp tacos", d="los tacos de camarón", verb="cuestan", unit=("cada uno","each"), price=30, art="taco_shrimp",
      q=each([("t2","dos tacos de camarón","two shrimp tacos",60),("t3","tres tacos de camarón","three shrimp tacos",90),("t4","cuatro tacos de camarón","four shrimp tacos",120)]),
      c=("¡Son los favoritos de todos!","They're everyone's favorites!")),
 dict(id="ceviche", v="rosa", es="tostada de ceviche", en="ceviche tostada", d="la tostada de ceviche", verb="cuesta", unit=("","") , price=35, art="ceviche",
      q=each([("c1","una tostada de ceviche","one ceviche tostada",35),("c2","dos tostadas de ceviche","two ceviche tostadas",70)]),
      c=("El ceviche es muy fresco.","The ceviche is very fresh.")),
 dict(id="cafe", v="rosa", es="café", en="coffee", d="el café", verb="cuesta", unit=("",""), price=20, art="coffee",
      q=each([("d1","un café","one coffee",20),("d2","dos cafés","two coffees",40)]), c=("El café está caliente.","The coffee is hot.")),
 dict(id="limonada", v="rosa", es="limonada", en="lemonade", d="la limonada", verb="cuesta", unit=("",""), price=20, art="lemonade",
      q=each([("d1","una limonada","one lemonade",20),("d2","dos limonadas","two lemonades",40)]), c=("La limonada está muy fría.","The lemonade is very cold.")),
 dict(id="agua", v="rosa", es="agua", en="water", d="el agua", verb="cuesta", unit=("",""), price=15, art="water",
      q=each([("d1","un agua","one water",15),("d2","dos aguas","two waters",30)]), c=("El agua está fría.","The water is cold.")),
 dict(id="jnaranja", v="rosa", es="jugo de naranja", en="orange juice", d="el jugo de naranja", verb="cuesta", unit=("",""), price=25, art="oj",
      q=each([("d1","un jugo de naranja","one orange juice",25),("d2","dos jugos de naranja","two orange juices",50)]), c=("Es jugo natural.","It's natural juice.")),
 dict(id="jmango", v="rosa", es="jugo de mango", en="mango juice", d="el jugo de mango", verb="cuesta", unit=("",""), price=30, art="mango",
      q=each([("d1","un jugo de mango","one mango juice",30),("d2","dos jugos de mango","two mango juices",60)]), c=("Es jugo natural.","It's natural juice.")),
]

MISSIONS = [
 dict(id="cena", title="La cena de la familia", en="Family dinner", time="pm", budget=150,
      blurb="Buy potatoes and tomatoes for a soup, and a chicken for dinner.",
      list=[("lupe","papas","one"),("lupe","tomates","half"),("chuy","pollo","one")]),
 dict(id="desayuno", title="Desayuno en el mercado", en="Breakfast at the market", time="am", budget=200,
      blurb="Tacos, juice and coffee for breakfast, plus an avocado for later.",
      list=[("rosa","pastor","t4"),("rosa","jnaranja","d2"),("rosa","cafe","d2"),("lupe","aguacates","half")]),
 dict(id="almuerzo", title="Almuerzo con amigos", en="Lunch with friends", time="pm", budget=200,
      blurb="Your friends are coming. Order tacos and drinks.",
      list=[("rosa","tpescado","t3"),("rosa","tcamaron","t2"),("rosa","agua","d1"),("rosa","limonada","d1")]),
 dict(id="ceviche", title="Ceviche para la familia", en="Ceviche for the family", time="am", budget=250,
      blurb="Fish, limes and onions for ceviche, and lemonade to drink.",
      list=[("chuy","pescado","one"),("lupe","limones","one"),("lupe","cebollas","half"),("rosa","limonada","d2")]),
 dict(id="asada", title="Carne asada del domingo", en="Sunday barbecue", time="pm", budget=250,
      blurb="Two kinds of meat, onions and potatoes for the grill.",
      list=[("chuy","res","half"),("chuy","chuletas","half"),("lupe","cebollas","one"),("lupe","papas","two")]),
]

def cap(s): return s[0].upper() + s[1:]

def build():
    lines = {}   # id -> dict(v, kind, es, en, situation)
    order = []
    def add(id, v, kind, es, en, sit):
        assert id not in lines, id
        lines[id] = dict(v=v, kind=kind, es=es, en=en, sit=sit); order.append(id)
    SIT = {"greet_am":"Vendor greets you (morning missions)","greet_pm":"Vendor greets you (afternoon missions)","ask":"Vendor asks what you want",
           "more":"Vendor asks if you want anything else","pardon":"Vendor did not understand (you picked a wrong answer)",
           "exact":"You paid the exact amount","bye":"Vendor says goodbye"}
    for v, ls in VL.items():
        for k, es, en in ls: add(f"{v}_{k}", v, "vendor", es, en, SIT[k])
    for it in ITEMS:
        v = it["v"]
        unit_es, unit_en = it["unit"]
        es = f"{cap(it['d'])} {it['verb']} {words(it['price'])} pesos" + (f" {unit_es}" if unit_es else "") + "."
        en = f"The {it['en']} " + ("cost" if it['verb']=="cuestan" else "costs") + f" {it['price']} pesos" + (f" {unit_en}" if unit_en else "") + "."
        add(f"{v}_price_{it['id']}", v, "price", es, en, f"You ask how much {it['en']} cost")
        for k, qes, qen, p in it["q"]:
            add(f"{v}_ok_{it['id']}_{k}", v, "confirm", f"Muy bien, {qes}. {it['c'][0]}", f"All right, {qen}. {it['c'][1]}",
                f"You order {qen} (confirmation + comment about the item)")
    for v in VENDORS:
        for n in range(5, CAP + 1, 5):
            add(f"{v}_tot_{n}", v, "total", TOT[v][0].format(w=words(n)), TOT[v][1].format(n=n), f"Total to pay = {n} pesos")
        for n in range(5, CAP, 5):
            add(f"{v}_chg_{n}", v, "change", CHG[v][0].format(w=words(n)), CHG[v][1].format(n=n), f"Change given = {n} pesos")

    items = {}
    for it in ITEMS:
        items[it["id"]] = dict(id=it["id"], v=it["v"], es=it["es"], en=it["en"], d=it["d"], art=it["art"], price=it["price"],
            tag=("$%d %s" % (it["price"], it["unit"][0])).strip() if it["unit"][0] else "$%d" % it["price"],
            unitEs=it["unit"][0], unitEn=it["unit"][1],
            ask=f"¿Cuánto {'cuestan' if it['verb']=='cuestan' else 'cuesta'} {it['d']}?",
            askEn=f"How much {'do' if it['verb']=='cuestan' else 'does'} the {it['en']} cost?",
            where=f"¿Dónde {'están' if it['verb']=='cuestan' else 'está'} {it['d']}?",
            qty=[dict(k=k, es=es, en=en, price=p) for k, es, en, p in it["q"]])
    vendors = {}
    for v, d in VENDORS.items():
        vendors[v] = dict(d, id=v, instructions=TTS_BASE + " " + d["tone"])
    data = dict(cap=CAP, bills=BILLS, billWords=BILL_WORDS, vendors=vendors, items=items, lines=lines,
                missions=[dict(m, list=[dict(v=a, item=b, q=c) for a, b, c in m["list"]]) for m in MISSIONS])
    return data, order

def check(data):
    # every mission list item exists, fits the cap, and the lines it needs exist
    for m in data["missions"]:
        tot = {}
        for e in m["list"]:
            it = data["items"][e["item"]]; q = next(x for x in it["qty"] if x["k"] == e["q"])
            tot[e["v"]] = tot.get(e["v"], 0) + q["price"]
            assert it["v"] == e["v"], (m["id"], e)
        assert all(t <= CAP for t in tot.values()), (m["id"], tot)
        assert sum(tot.values()) <= m["budget"], (m["id"], tot, m["budget"])
    for v in data["vendors"]:
        for n in range(5, CAP + 1, 5): assert f"{v}_tot_{n}" in data["lines"]
    print("checks ok; lines:", len(data["lines"]))

def write(data, order):
    os.makedirs(os.path.join(ROOT, "game"), exist_ok=True)
    js = json.dumps(data, ensure_ascii=False, indent=1)
    open(os.path.join(ROOT, "game", "data.json"), "w", encoding="utf-8").write(js)
    open(os.path.join(ROOT, "game", "data.js"), "w", encoding="utf-8").write("window.MARKET_DATA = " + json.dumps(data, ensure_ascii=False) + ";\n")
    # csv
    os.makedirs(os.path.join(ROOT, "docs"), exist_ok=True)
    with open(os.path.join(ROOT, "docs", "market-lines.csv"), "w", encoding="utf-8-sig", newline="") as f:
        w = csv.writer(f); w.writerow(["Audio file","Vendor","Voice","Type","Situation","Spanish","English"])
        for i in order:
            l = data["lines"][i]; w.writerow([i + ".mp3", data["vendors"][l["v"]]["name"], data["vendors"][l["v"]]["voice"], l["kind"], l["sit"], l["es"], l["en"]])
    try: make_xlsx(data, order)
    except ImportError: print("openpyxl missing; skipped xlsx")

def make_xlsx(data, order):
    from openpyxl import Workbook
    from openpyxl.styles import Font, PatternFill, Alignment
    wb = Workbook(); hdr = PatternFill("solid", fgColor="9D1C2E"); hf = Font(bold=True, color="FFFFFF")
    def sheet(name, cols, rows, widths):
        ws = wb.create_sheet(name)
        ws.append(cols)
        for c in ws[1]: c.fill = hdr; c.font = hf; c.alignment = Alignment(wrap_text=True, vertical="top")
        for r in rows: ws.append(r)
        for i, w in enumerate(widths): ws.column_dimensions[chr(65 + i)].width = w
        for row in ws.iter_rows(min_row=2):
            for c in row: c.alignment = Alignment(wrap_text=True, vertical="top")
        ws.freeze_panes = "A2"; return ws
    wb.remove(wb.active)
    ws = wb.create_sheet("Read me")
    for t in ["En el Mercado - vendor scripts",
              "Every line a vendor can say, with the audio file name it will be saved as.",
              "Sheets: Vendor scripts (greetings, item prices, orders), Numbers (totals and change), Student lines, Missions.",
              "To change a line: edit tools/build_data.py (or tell Claude), run it, then regenerate that mp3 with make-audio.php.",
              "Voices: Doña Lupe = sage, Don Chuy = onyx, Doña Rosa = coral (OpenAI text-to-speech)."]:
        ws.append([t])
    ws["A1"].font = Font(bold=True, size=14); ws.column_dimensions["A"].width = 110
    core = [[i + ".mp3", data["vendors"][data["lines"][i]["v"]]["name"], data["lines"][i]["kind"], data["lines"][i]["sit"], data["lines"][i]["es"], data["lines"][i]["en"]]
            for i in order if data["lines"][i]["kind"] in ("vendor", "price", "confirm")]
    sheet("Vendor scripts", ["Audio file","Vendor","Type","Situation","Spanish","English"], core, [30,14,10,44,60,60])
    nums = [[i + ".mp3", data["vendors"][data["lines"][i]["v"]]["name"], data["lines"][i]["kind"], data["lines"][i]["sit"], data["lines"][i]["es"], data["lines"][i]["en"]]
            for i in order if data["lines"][i]["kind"] in ("total", "change")]
    sheet("Numbers", ["Audio file","Vendor","Type","Situation","Spanish","English"], nums, [24,14,10,30,60,60])
    st = [["Greeting (morning)","Buenos días.","Good morning."],["Greeting (afternoon)","Buenas tardes.","Good afternoon."],
          ["Wrong greeting choices","Buenas noches. / Hasta luego.","Good night. / See you later."],
          ["Ask a price","¿Cuánto cuesta el pollo? / ¿Cuánto cuestan los tomates?","How much does the chicken cost? / How much do the tomatoes cost?"],
          ["Order","Quiero medio kilo de tomates, por favor. / Necesito ...","I want half a kilo of tomatoes, please. / I need ..."],
          ["More?","Sí, por favor. / No, gracias. Eso es todo.","Yes, please. / No, thank you. That's all."],
          ["Pay","Aquí tiene un billete de cincuenta pesos.","Here is a fifty-peso bill."],
          ["Goodbye","Gracias, hasta luego. / Adiós, gracias.","Thanks, see you later. / Goodbye, thanks."]]
    sheet("Student lines", ["Step","Spanish (multiple choice)","English"], st, [26,60,60])
    ms = []
    for m in data["missions"]:
        for e in m["list"]:
            it = data["items"][e["item"]]; q = next(x for x in it["qty"] if x["k"] == e["q"])
            ms.append([m["title"], m["en"], "Afternoon" if m["time"] == "pm" else "Morning", m["budget"], data["vendors"][e["v"]]["name"], q["es"], q["price"]])
    sheet("Missions", ["Mission","English","Time","Budget (pesos)","Vendor","Shopping list item","Price (pesos)"], ms, [28,28,10,14,14,34,12])
    prices = [[data["vendors"][it["v"]]["name"], it["es"], it["en"], it["tag"], "; ".join(f"{q['es']} = {q['price']}" for q in it["qty"])] for it in data["items"].values()]
    sheet("Prices", ["Vendor","Item","English","Price tag","Quantities and prices (pesos)"], prices, [14,24,22,16,80])
    wb.save(os.path.join(ROOT, "docs", "market-lines.xlsx"))

if __name__ == "__main__":
    d, o = build(); check(d); write(d, o)
