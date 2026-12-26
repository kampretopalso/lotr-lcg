"""Build the offline inventory only. No changes to the playable card pool."""
import argparse
import csv
import json
from pathlib import Path

PRODUCTS = {
    102: ("the_dark_of_mirkwood", "The Dark of Mirkwood", 51),
    103: ("dwarves_of_durin", "Dwarves of Durin", 31),
    104: ("elves_of_lorien", "Elves of Lórien", 31),
    105: ("defenders_of_gondor", "Defenders of Gondor", 34),
    106: ("riders_of_rohan", "Riders of Rohan", 32),
}
# Page 8 of each starter booklet, in printed number order starting at card 4.
STARTERS = {
    103: [1,2,3,3,3,3,3,2,3,2, 2,2,3,2,2,2, 2,3,2,3,2],
    104: [3,3,3,2,3,2,2,3,2,2,2, 2,3,3,2, 2,2,2,3,2,2],
    105: [2,3,2,3,2,2,2,2,2,3,3, 1,2,1,2,3,3, 2,2,2,2,2,2],
    106: [3,3,2,1,2,3,3,2,2,3,3, 2,2,2,1,2, 2,2,2,2,2,2,2],
}


def inventory(folder, code):
    stem, product, size = PRODUCTS[code]
    with (folder / (stem + "_cards.csv")).open(encoding="utf-8-sig", newline="") as source:
        rows = sorted(csv.DictReader(source), key=lambda r: int(r["card_number"]))
    if [int(r["card_number"]) for r in rows] != list(range(1, size + 1)):
        raise ValueError(f"{product} — periksa nomor kartu")
    cards = []
    for n, row in enumerate(rows, 1):
        stock = int(row["quantity"])
        title = row["title"].strip()
        if row["card_set"] != product or not title or stock < 1 or row["unique"] not in ("Yes", "No"):
            raise ValueError(f"{product} #{n} — data kartu tidak sesuai")
        card = dict(id=f"MEC{code}-{n:03}", title=title, type=row["card_type"],
                    unique=row["unique"] == "Yes", quantity=stock)
        if row["notes"].strip():
            card["review"] = True
        if code == 102:
            card["pool"] = "campaign" if n >= 41 else "quest" if n <= 7 else "encounter"
            if card["pool"] != "campaign":
                card["set"] = row["encounter_set"].removesuffix(" (Campaign)")
            if card["pool"] == "encounter":
                card["easy"] = int(row["easy_mode_quantity"].strip() or stock)
                if not 0 <= card["easy"] <= stock:
                    raise ValueError(f"{title} — jumlah mode Mudah tidak sesuai")
        else:
            counts = STARTERS[code]
            card["starter"] = 1 if n <= 3 else counts[n-4] if n <= len(counts)+3 else 0
            if card["starter"] > stock:
                raise ValueError(f"{title} — stok kurang")
        cards.append(card)
    if sum(c["quantity"] for c in cards) != (80 if code == 102 else 82):
        raise ValueError(f"{product} — jumlah salinan tidak sesuai")
    return dict(product=product, cards=cards)


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("folder", type=Path, help="Folder berisi lima CSV kartu")
    args = parser.parse_args()
    data = {f"MEC{k}": inventory(args.folder, k) for k in PRODUCTS}
    target = Path(__file__).with_name("inventory.json")
    target.write_text(json.dumps(data, ensure_ascii=False, indent=2) + "\n", encoding="utf-8", newline="\n")
