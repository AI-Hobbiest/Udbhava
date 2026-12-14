#!/usr/bin/env python3
"""Production preflight for the student-facing Class XII Physics model papers."""
import argparse
import json
import pathlib
from pypdf import PdfReader

EXPECTED = {
    "A": (16, 16), "B": (5, 10), "C": (7, 21),
    "D": (2, 8), "E": (3, 15),
}
FORBIDDEN = {"correctOptionId", "answerKey", "markingScheme", "approvalNote", "sourceBankVersion", "explanation", "approvalStatus"}

def walk(value):
    if isinstance(value, dict):
        for key, child in value.items():
            if key in FORBIDDEN:
                raise SystemExit(f"Private answer material leaked: {key}")
            walk(child)
    elif isinstance(value, list):
        for child in value:
            walk(child)

def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("--site-root", required=True)
    args = parser.parse_args()
    root = pathlib.Path(args.site_root)
    catalogue_path = root / "data/class12-physics-model-papers-2026-27.json"
    catalogue = json.loads(catalogue_path.read_text(encoding="utf-8"))
    if catalogue.get("kind") != "examguru-class12-physics-model-paper-catalog":
        raise SystemExit("Invalid student Physics catalogue.")
    papers = catalogue.get("papers", [])
    if catalogue.get("paperCount") != 25 or len(papers) != 25:
        raise SystemExit("Expected exactly 25 Physics student papers.")
    walk(catalogue)

    for paper in papers:
        pid = paper.get("paperId", "unknown")
        if paper.get("totalQuestions") != 33 or paper.get("totalMarks") != 70 or paper.get("durationMinutes") != 180:
            raise SystemExit(f"Incorrect paper totals or duration: {pid}")
        questions = paper.get("questions", [])
        if len(questions) != 33:
            raise SystemExit(f"Expected 33 questions in {pid}.")
        seen = set()
        choice_positions = []
        section_counts = {key: [0, 0] for key in EXPECTED}
        for q in questions:
            qid = q.get("questionId")
            if not qid or qid in seen:
                raise SystemExit(f"Missing or duplicate question ID in {pid}: {qid}")
            seen.add(qid)
            if not q.get("prompt") or q.get("marks") not in (1, 2, 3, 4, 5):
                raise SystemExit(f"Missing prompt or invalid marks in {pid}: {qid}")
            sid = q.get("sectionId")
            if sid not in EXPECTED:
                raise SystemExit(f"Invalid section in {pid}: {qid}")
            section_counts[sid][0] += 1
            section_counts[sid][1] += int(q["marks"])
            if q.get("type") == "assertion-reason":
                if not q.get("assertionReason") or len(q.get("options", [])) != 4:
                    raise SystemExit(f"Incomplete Assertion-Reason item in {pid}: {qid}")
                option_ids = [o.get("optionId") for o in q["options"]]
                if option_ids != ["A", "B", "C", "D"]:
                    raise SystemExit(f"Invalid CBSE Assertion-Reason codes in {pid}: {qid}")
            if q.get("type") == "case-based":
                if not q.get("stimulus") or len(q.get("parts", [])) != 2 or int(q["marks"]) != 4:
                    raise SystemExit(f"Incomplete case-based item in {pid}: {qid}")
            if q.get("type") == "long-answer":
                if len(q.get("parts", [])) != 3 or int(q["marks"]) != 5:
                    raise SystemExit(f"Incomplete long-answer item in {pid}: {qid}")
            alternatives = q.get("alternatives", [])
            if alternatives:
                if len(alternatives) != 1:
                    raise SystemExit(f"Expected exactly one internal alternative in {pid}: {qid}")
                alt = alternatives[0]
                if alt.get("questionId") == qid or alt.get("sectionId") != sid or int(alt.get("marks", 0)) != int(q["marks"]):
                    raise SystemExit(f"Invalid internal alternative in {pid}: {qid}")
                choice_positions.append(int(q.get("paperQuestionNumber", 0)))
        for sid, expected in EXPECTED.items():
            if tuple(section_counts[sid]) != expected:
                raise SystemExit(f"Section {sid} totals mismatch in {pid}: {section_counts[sid]}")
        if choice_positions != [20, 21, 27, 31, 32, 33]:
            raise SystemExit(f"Internal-choice positions mismatch in {pid}: {choice_positions}")
        if len(seen) != 33:
            raise SystemExit(f"Unique question count mismatch in {pid}.")

        pdf_path = root / "assets/class12-model-papers/physics" / f"class12-physics-model-paper-{int(paper['paperNumber']):02d}.pdf"
        if not pdf_path.exists() or pdf_path.stat().st_size < 3000:
            raise SystemExit(f"Missing or undersized paper PDF: {pdf_path}")
        reader = PdfReader(str(pdf_path))
        extracted = "\n".join(page.extract_text() or "" for page in reader.pages)
        for phrase in ["PHYSICS (042)", "SECTION A", "SECTION E", "Maximum Marks: 70", "OR"]:
            if phrase not in extracted:
                raise SystemExit(f"PDF content preflight failed ({phrase}): {pdf_path}")
        if len(reader.pages) < 5:
            raise SystemExit(f"Expected all five sections to be rendered: {pdf_path}")
    print("Validated 25 Physics student catalogues, paper structure, internal choices, privacy boundary and rendered PDFs.")

if __name__ == "__main__":
    main()
