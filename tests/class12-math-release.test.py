#!/usr/bin/env python3
"""Production tests for student-facing Mathematics model papers."""
import argparse
import json
import pathlib

from pypdf import PdfReader

def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("--site-root", required=True)
    args = parser.parse_args()
    root = pathlib.Path(args.site_root)
    catalogue_path = root / "data/class12-mathematics-model-papers-2026-27.json"
    catalogue = json.loads(catalogue_path.read_text(encoding="utf-8"))
    if catalogue.get("kind") != "examguru-class12-mathematics-model-paper-catalog":
        raise SystemExit("Invalid student paper catalogue.")
    if catalogue.get("paperCount") != 25 or len(catalogue.get("papers", [])) != 25:
        raise SystemExit("Expected 25 student papers.")
    forbidden = {"correctOptionId", "answerKey", "markingScheme", "approvalNote", "sourceBankVersion"}
    def walk(value):
        if isinstance(value, dict):
            for key, child in value.items():
                if key in forbidden:
                    raise SystemExit(f"Private answer material leaked: {key}")
                walk(child)
        elif isinstance(value, list):
            for child in value:
                walk(child)
    walk(catalogue)
    for paper in catalogue["papers"]:
        if paper.get("totalQuestions") != 38 or paper.get("totalMarks") != 80:
            raise SystemExit(f"Incorrect student paper totals: {paper.get('paperId')}")
        pdf_path = root / "assets/class12-model-papers/mathematics" / f"class12-mathematics-model-paper-{int(paper['paperNumber']):02d}.pdf"
        if not pdf_path.exists() or pdf_path.stat().st_size < 3000:
            raise SystemExit(f"Missing or empty paper PDF: {pdf_path}")
        reader = PdfReader(str(pdf_path))
        text = "\n".join(page.extract_text() or "" for page in reader.pages)
        if len(reader.pages) < 2 or "MATHEMATICS (041)" not in text or "SECTION E" not in text or "Maximum Marks: 80" not in text:
            raise SystemExit(f"PDF content preflight failed: {pdf_path}")
    print("Validated 25 student paper records, privacy boundary, and 25 rendered PDFs.")

if __name__ == "__main__":
    main()
