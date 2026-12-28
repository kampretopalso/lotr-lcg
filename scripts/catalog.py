"""Rebuild the offline print catalogue from the supplied 15 *_cards.csv files."""
import csv
import json
import re
import sys
import unicodedata
from collections import Counter
from pathlib import Path

PRODUCTS = [
    "revised_core_set", "the_dark_of_mirkwood", "dwarves_of_durin",
    "elves_of_lorien", "defenders_of_gondor", "riders_of_rohan",
    "angmar_awakened_hero_expansion", "angmar_awakened_campaign_expansion",
    "the_fellowship_of_the_ring", "dream_chaser_hero_expansion",
    "dream_chaser_campaign_expansion", "the_two_towers", "the_return_of_the_king",
    "ered_mithrin_hero_expansion", "ered_mithrin_campaign_expansion",
]
# These transcriptions differ in punctuation/wording. The audited engine
# already shares their effects. Keep each printing's own text in the catalogue.
ALIASES = {"MEC102-016": "MEC101-092", "MEC102-018": "MEC101-080",
           "MEC102-020": "MEC101-083", "MEC104-007": "MEC101-073"}
FIELDS = {
    "title": "name", "subtitle": "subtitle", "card_type": "type",
    "card_subtype": "subtype", "sphere": "sphere", "stage": "stage",
    "traits": "traits", "keywords": "keywords", "card_text": "text",
    "shadow_text": "shadow", "opposite_text": "reverse", "victory_points": "victory",
}
STATS = ["threat_cost", "resource_cost", "engagement_cost", "willpower", "threat",
         "attack", "defense", "hit_points", "quest_points"]


def normalize(s):
    return " ".join(s.casefold().replace("’", "'").replace("“", '"').replace("”", '"').split())


def load(root):
    products, versions, titles, seen = [], {}, {}, set()
    for n, stem in enumerate(PRODUCTS, 101):
        code = f"MEC{n}"
        with (root / (stem + "_cards.csv")).open(encoding="utf-8-sig", newline="") as f:
            rows = list(csv.DictReader(f))
        name = rows[0]["card_set"]
        counts = Counter(r["card_number"] for r in rows)
        cards = []
        for r in rows:
            num = r["card_number"]
            if None in r or None in r.values() or r["card_set"] != name or not re.fullmatch(r"[0-9]+[ab]?", num):
                raise ValueError((code, num))
            digits, suffix = re.fullmatch(r"([0-9]+)([ab]?)", num).groups()
            uid = f"{code}-{int(digits):03}{suffix}"
            # MEC111 and MEC113 reuse numbers. Source slugs remain stable if rows move.
            if counts[num] > 1:
                uid += "-" + re.sub("[^a-z0-9]+", "-", r["card_url"].split("/")[-1].lower()).strip("-")
            if uid in seen or not r["title"] or r["unique"] not in ("Yes", "No"):
                raise ValueError(uid)
            seen.add(uid)
            qty = int(r["quantity"])
            easy = int(r["easy_mode_quantity"] or qty)
            if not 0 <= easy <= qty or qty < 1:
                raise ValueError(uid)
            face = {k: unicodedata.normalize("NFC", r[f].strip()) for f, k in FIELDS.items() if r[f].strip()}
            face["unique"] = r["unique"] == "Yes"
            for k in STATS:
                if r[k]:
                    face["cost" if k == "resource_cost" else k] = int(r[k]) if r[k].isdigit() else r[k]
            signature = tuple(normalize(str(v)) for v in (face.get(k) for k in sorted(face)))
            version = versions.setdefault((tuple(sorted(face)), signature), uid)
            titles[uid] = face["name"]
            if uid in ALIASES:
                version = ALIASES[uid]
                if titles[version] != titles[uid]:
                    raise ValueError(uid)
            card = dict(printId=uid, version=version, number=num, quantity=qty, **face)
            if r["easy_mode_quantity"]:
                card["easy"] = easy
            if r["encounter_set"]:
                card["encounter"] = r["encounter_set"]
            cards.append(card)
        products.append(dict(code=code, name=name, cards=cards))
    return products


if __name__ == "__main__":
    result = load(Path(sys.argv[1]))
    dest = Path(__file__).resolve().parents[1] / "expansions" / "catalog.json"
    # One line per printing to keep future changes reviewable.
    def encode(value):
        return json.dumps(value, ensure_ascii=False, separators=(",", ":"))
    blocks = []
    for item in result:
        cards = item.pop("cards")
        blocks.append(encode(item)[:-1] + ',"cards":[\n' + ",\n".join(map(encode, cards)) + "\n]}")
    dest.write_text("[\n" + ",\n".join(blocks) + "\n]\n", encoding="utf-8", newline="\n")
