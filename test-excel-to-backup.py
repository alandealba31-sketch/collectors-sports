import runpy
import unittest
from pathlib import Path
from tempfile import TemporaryDirectory

from openpyxl import Workbook
from openpyxl.drawing.image import Image
from PIL import Image as PillowImage

converter = runpy.run_path(str(Path(__file__).with_name("excel-to-backup.py")))
printed_number = converter["printed_number"]


class PrintedNumberTests(unittest.TestCase):
    def test_serial_fraction_never_supplies_a_catalog_number(self):
        for serial in ("#027/99", "#027 / 99", "#027   /99", "027/99"):
            with self.subTest(serial=serial):
                self.assertEqual(printed_number("", serial), "")
                self.assertEqual(printed_number("Insert #ABC-12", serial), "ABC-12")

    def test_repeated_spelling_matches_but_conflicting_codes_do_not(self):
        self.assertEqual(printed_number("Insert #abc-12", "#ABC-12"), "ABC-12")
        self.assertEqual(printed_number("Insert #ABC-12", "#ABC-13"), "")
        self.assertEqual(printed_number("Base #007", ""), "007")

    def test_reports_missing_sheet_or_headers(self):
        with TemporaryDirectory() as folder:
            source = Path(folder) / "fixture.xlsx"
            workbook = Workbook()
            workbook.save(source)
            with self.assertRaisesRegex(ValueError, 'Falta la hoja "Registro"'):
                converter["convert"](source)
            workbook.active.title = "Registro"
            workbook.active.append(["ID", "Encabezado incorrecto"])
            workbook.save(source)
            with self.assertRaisesRegex(ValueError, "encabezados del inventario"):
                converter["convert"](source)

    def test_workbook_conversion_maps_fronts_by_anchor_and_keeps_detail_separate(self):
        with TemporaryDirectory() as folder:
            path = Path(folder)
            picture = path / "fixture.png"
            PillowImage.new("RGB", (2, 2), "white").save(picture)
            workbook = Workbook()
            sheet = workbook.active
            sheet.title = "Registro"
            sheet.append(["Inventario de ejemplo"])
            sheet.append(converter["HEADERS"])
            sheet.append(["S-001", "Fútbol", "Test Player", "Example 2026", "Insert #AB-01",
                          "#027 / 99", "One Touch", 1, 250, 250, "Nota de prueba"])
            sheet.add_image(Image(str(picture)), "M3")
            sheet.add_image(Image(str(picture)), "N3")
            source = path / "fixture.xlsx"
            workbook.save(source)
            backup, omitted = converter["convert"](source)

        card, = backup["cards"]
        self.assertEqual(card["excelId"], "S-001")
        self.assertEqual(card["cardNumber"], "AB-01")
        self.assertEqual(card["serial"], "027 / 99")
        self.assertEqual(card["currentValue"], 250)
        self.assertEqual(omitted, 1)
        self.assertEqual(list(backup["photos"]), ["excel-s-001:front"])
        self.assertTrue(backup["photos"]["excel-s-001:front"].startswith("data:image/png;base64,"))


if __name__ == "__main__":
    unittest.main()
