"""Convert a local inventory workbook to a Collectors Sports JSON backup.

Requires openpyxl and Pillow. Run: python excel-to-backup.py input.xlsx output.json
"""
import argparse
import base64
import json
import re
from pathlib import Path

from openpyxl import load_workbook

SPORTS = {
    "Fútbol": "Soccer", "Béisbol": "MLB", "Básquetbol": "NBA",
    "Fútbol americano": "NFL", "Fórmula 1": "F1", "UFC": "UFC",
    "Tenis": "Tennis", "Pokémon": "Pokémon", "WWE": "WWE",
}
HEADERS = (
    "ID", "Deporte", "Jugador / protagonista", "Colección / año",
    "Carta / variante", "N.º / serial", "Protección", "Cantidad",
    "Precio unit. MXN", "Valor total MXN", "Notas", "Fuente / precio",
    "Fotografía frontal", "Detalle / serial",
)


def printed_number(variant, numbering):
    pattern = r"(?<![\w-])#\s*([A-Za-z0-9]+(?:-[A-Za-z0-9]+)*)(?![\w-]|\s*/)"
    codes = {code.upper() for code in re.findall(pattern, variant + " " + numbering)}
    return next(iter(codes)) if len(codes) == 1 else ""

def convert(source):
    workbook = load_workbook(source, data_only=True)
    if "Registro" not in workbook.sheetnames:
        raise ValueError('Falta la hoja "Registro".')
    sheet = workbook["Registro"]
    rows = list(sheet.values)
    header = next((i for i, row in enumerate(rows) if tuple(row[:len(HEADERS)]) == HEADERS), None)
    if header is None:
        raise ValueError('La hoja "Registro" no tiene los encabezados del inventario.')
    cards, photos, ids, row_ids = [], {}, set(), {}
    for row_index, row in enumerate(rows[header + 1:], header + 1):
        excel_id, sport, player, product, variant, numbering, storage, quantity, price, _, notes, evidence = row[:12]
        if not excel_id and not player:
            continue
        if not isinstance(excel_id, str) or not re.fullmatch(r"[A-Za-z0-9_-]{1,110}", excel_id):
            raise ValueError(f"Fila {row_index + 1}: ID inválido")
        card_id = "excel-" + excel_id.lower()
        if card_id in ids or not isinstance(player, str) or not player.strip() or quantity != 1:
            raise ValueError(f"Fila {row_index + 1}: ID repetido, nombre vacío o cantidad distinta de uno")
        ids.add(card_id)
        row_ids[row_index] = card_id
        numbering = str(numbering or "").strip()
        variant = str(variant or "")
        code = printed_number(variant, numbering)
        cards.append({
            "id": card_id, "excelId": excel_id, "excelNumber": code, "cardNumber": code,
            "sport": SPORTS.get(sport, str(sport or "Otros")), "player": player.strip(),
            "product": str(product or ""), "parallel": variant, "storage": str(storage or ""),
            "serial": numbering.lstrip("#").strip() if re.fullmatch(r"#?\s*\d+\s*/\s*\d+", numbering) else "",
            "currentValue": price if isinstance(price, (int, float)) and not isinstance(price, bool) else "",
            "currency": "MXN",
            "notes": "\n".join(str(value) for value in (notes, evidence, numbering) if value),
        })
    omitted = 0
    for image in sheet._images:
        anchor = getattr(image.anchor, "_from", None)
        if not anchor or anchor.col != 12 or anchor.row not in row_ids:
            omitted += 1
            continue
        key = row_ids[anchor.row] + ":front"
        if key in photos or image.format not in ("jpeg", "png", "webp"):
            raise ValueError(f"Fila {anchor.row + 1}: fotos frontales duplicadas o formato no admitido")
        body = base64.b64encode(image._data()).decode("ascii")
        photos[key] = f"data:image/{image.format};base64,{body}"
    return {"app": "Collectors Sports", "version": 12, "cards": cards, "photos": photos}, omitted


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("input", type=Path)
    parser.add_argument("output", type=Path)
    args = parser.parse_args()
    try:
        backup, omitted = convert(args.input)
        payload = json.dumps(backup, ensure_ascii=False, allow_nan=False)
        with args.output.open("x", encoding="utf-8") as output:
            output.write(payload)
    except (OSError, ValueError, KeyError) as error:
        parser.exit(1, f"No se pudo convertir el Excel. {error}\n")
    print(f"{len(backup['cards'])} fichas, {len(backup['photos'])} fotos frontales, {omitted} imágenes fuera de la columna frontal.")


if __name__ == "__main__":
    main()
