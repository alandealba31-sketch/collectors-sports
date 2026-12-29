import runpy
import unittest
from pathlib import Path

printed_number = runpy.run_path(str(Path(__file__).with_name("excel-to-backup.py")))["printed_number"]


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


if __name__ == "__main__":
    unittest.main()
