#!/usr/bin/env python3
"""Render the student-facing Class XII Mathematics model-paper catalogue as PDFs."""
import argparse
import html
import json
import pathlib
import re
import unicodedata

from reportlab.lib.enums import TA_CENTER
from reportlab.lib.pagesizes import A4
from reportlab.lib.styles import ParagraphStyle, getSampleStyleSheet
from reportlab.lib.units import mm
from reportlab.platypus import (
    HRFlowable, KeepTogether, PageBreak, Paragraph, SimpleDocTemplate, Spacer
)

REPLACEMENTS = {
    "π": "pi", "√": "sqrt", "∫": "Integral", "Σ": "Sum",
    "λ": "lambda", "→": "->", "≤": "<=", "≥": ">=",
    "≠": "!=", "∈": " in ", "−": "-", "–": "-", "—": "-",
    "×": " x ", "·": ".", "⁻¹": "^-1", "⁻": "-",
    "₀": "_0", "₁": "_1", "₂": "_2", "₃": "_3",
    "ᵢ": "_i", "ᵀ": "^T", "∞": "infinity", "∩": " intersection ",
    "∪": " union ", "′": "'", "’": "'", "½": "1/2",
    "⁴": "^4", "³": "^3", "²": "^2", "°": " degrees",
}

def ascii_text(value):
    text = str(value or "")
    for key, replacement in REPLACEMENTS.items():
        text = text.replace(key, replacement)
    text = unicodedata.normalize("NFKD", text)
    return "".join(ch if 32 <= ord(ch) < 127 else "?" for ch in text)

def para_text(value):
    return html.escape(ascii_text(value)).replace("\n", "<br/>")

def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("--catalogue", required=True)
    parser.add_argument("--output-dir", required=True)
    args = parser.parse_args()

    catalogue_path = pathlib.Path(args.catalogue)
    output_dir = pathlib.Path(args.output_dir)
    output_dir.mkdir(parents=True, exist_ok=True)
    catalogue = json.loads(catalogue_path.read_text(encoding="utf-8"))
    if catalogue.get("kind") != "examguru-class12-mathematics-model-paper-catalog":
        raise SystemExit("Unexpected Mathematics paper catalogue kind.")
    papers = catalogue.get("papers", [])
    if len(papers) != 25:
        raise SystemExit(f"Expected 25 papers, found {len(papers)}.")

    styles = getSampleStyleSheet()
    styles.add(ParagraphStyle(
        name="ExamTitle", parent=styles["Title"], fontName="Helvetica-Bold",
        fontSize=16, leading=20, alignment=TA_CENTER, textColor="#25285A",
        spaceAfter=5 * mm
    ))
    styles.add(ParagraphStyle(
        name="ExamSub", parent=styles["Normal"], fontName="Helvetica",
        fontSize=9, leading=13, alignment=TA_CENTER, textColor="#47516A",
        spaceAfter=2 * mm
    ))
    styles.add(ParagraphStyle(
        name="SectionHead", parent=styles["Heading2"], fontName="Helvetica-Bold",
        fontSize=12, leading=15, textColor="#2E3764", spaceBefore=3 * mm,
        spaceAfter=2 * mm, keepWithNext=True
    ))
    styles.add(ParagraphStyle(
        name="Question", parent=styles["BodyText"], fontName="Helvetica",
        fontSize=9.2, leading=13, spaceBefore=2.3 * mm, spaceAfter=1.2 * mm
    ))
    styles.add(ParagraphStyle(
        name="Part", parent=styles["BodyText"], fontName="Helvetica",
        fontSize=8.8, leading=12, leftIndent=5 * mm, spaceBefore=1.2 * mm,
        spaceAfter=1 * mm
    ))
    styles.add(ParagraphStyle(
        name="Option", parent=styles["BodyText"], fontName="Helvetica",
        fontSize=8.6, leading=11, leftIndent=8 * mm, spaceAfter=0.5 * mm
    ))
    styles.add(ParagraphStyle(
        name="SmallNote", parent=styles["BodyText"], fontName="Helvetica-Oblique",
        fontSize=8, leading=10, leftIndent=5 * mm, textColor="#59627C",
        spaceBefore=1 * mm, spaceAfter=1 * mm
    ))

    section_names = {
        "A": "SECTION A - OBJECTIVE QUESTIONS",
        "B": "SECTION B - VERY SHORT ANSWER",
        "C": "SECTION C - SHORT ANSWER",
        "D": "SECTION D - LONG ANSWER",
        "E": "SECTION E - CASE STUDY BASED QUESTIONS",
    }

    def footer(canvas, document):
        canvas.saveState()
        width, height = A4
        canvas.setStrokeColorRGB(0.82, 0.84, 0.89)
        canvas.setLineWidth(0.45)
        canvas.line(18 * mm, 14 * mm, width - 18 * mm, 14 * mm)
        canvas.setFont("Helvetica", 7.5)
        canvas.setFillColorRGB(0.35, 0.38, 0.48)
        canvas.drawString(18 * mm, 9 * mm, "UDBHAVA | ExamGuru | Mathematics (041) | 2026-27")
        canvas.drawRightString(width - 18 * mm, 9 * mm, f"Page {document.page}")
        canvas.restoreState()

    for paper in papers:
        number = int(paper["paperNumber"])
        filename = f"class12-mathematics-model-paper-{number:02d}.pdf"
        output_file = output_dir / filename
        doc = SimpleDocTemplate(
            str(output_file), pagesize=A4,
            rightMargin=18 * mm, leftMargin=18 * mm,
            topMargin=17 * mm, bottomMargin=20 * mm,
            title=paper.get("title", filename),
            author="Udbhava - ExamGuru",
            subject="CBSE Class XII Mathematics (041) Model Paper 2026-27"
        )
        story = [
            Paragraph("CBSE CLASS XII - MATHEMATICS (041)", styles["ExamTitle"]),
            Paragraph("MODEL QUESTION PAPER | ACADEMIC SESSION 2026-27", styles["ExamSub"]),
            Paragraph(
                f"<b>Time:</b> {int(paper.get('durationMinutes', 180) / 60)} hours"
                f" &nbsp;&nbsp;&nbsp; <b>Maximum Marks:</b> {paper.get('totalMarks', 80)}"
                f" &nbsp;&nbsp;&nbsp; <b>Paper:</b> {number:02d}",
                styles["ExamSub"]
            ),
            HRFlowable(width="100%", thickness=0.8, color="#AEB6CD", spaceAfter=3 * mm),
            Paragraph("<b>General instructions</b>", styles["Heading3"]),
            Paragraph("1. This paper contains 38 questions in Sections A, B, C, D and E.", styles["BodyText"]),
            Paragraph("2. All questions are to be attempted. Internal choices are provided at the indicated questions and sub-parts.", styles["BodyText"]),
            Paragraph("3. Show the necessary mathematical steps and state units wherever applicable.", styles["BodyText"]),
            Paragraph("4. The paper is an original ExamGuru practice paper, not a CBSE-issued question paper.", styles["BodyText"]),
            Spacer(1, 2 * mm),
        ]
        questions = sorted(paper.get("questions", []), key=lambda q: q.get("paperQuestionNumber", 0))
        by_section = {}
        for question in questions:
            by_section.setdefault(question.get("sectionId", "A"), []).append(question)

        for section_index, section_id in enumerate(["A", "B", "C", "D", "E"]):
            if section_index:
                story.append(PageBreak())
            section_questions = by_section.get(section_id, [])
            section_marks = sum(int(q.get("marks", 0)) for q in section_questions)
            story.append(Paragraph(
                f"{section_names[section_id]} ({len(section_questions)} questions, {section_marks} marks)",
                styles["SectionHead"]
            ))
            story.append(HRFlowable(width="100%", thickness=0.5, color="#D9DDEA", spaceAfter=2 * mm))
            for q in section_questions:
                qnum = q.get("paperQuestionNumber", "")
                marks = q.get("marks", "")
                blocks = [Paragraph(
                    f"<b>Q{qnum}.</b> {para_text(q.get('prompt', ''))}"
                    f" <font color='#4C5680'><b>({marks} marks)</b></font>",
                    styles["Question"]
                )]
                if q.get("stimulus"):
                    blocks.append(Paragraph(
                        "<b>Case stimulus:</b> " + para_text(q["stimulus"]), styles["Part"]
                    ))
                if q.get("assertionReason"):
                    ar = q["assertionReason"]
                    blocks.append(Paragraph("<b>Assertion:</b> " + para_text(ar.get("assertion", "")), styles["Part"]))
                    blocks.append(Paragraph("<b>Reason:</b> " + para_text(ar.get("reason", "")), styles["Part"]))
                if q.get("options"):
                    for option in q["options"]:
                        label = option.get("optionId", "")
                        blocks.append(Paragraph(
                            f"{para_text(label)}. {para_text(option.get('text', ''))}",
                            styles["Option"]
                        ))
                for part_index, part in enumerate(q.get("parts", []), start=1):
                    blocks.append(Paragraph(
                        f"<b>({chr(96 + part_index)})</b> {para_text(part.get('prompt', ''))}"
                        f" <b>({part.get('marks', '')} marks)</b>",
                        styles["Part"]
                    ))
                    if part.get("options"):
                        for option in part["options"]:
                            blocks.append(Paragraph(
                                f"{para_text(option.get('optionId', ''))}. {para_text(option.get('text', ''))}",
                                styles["Option"]
                            ))
                    for alternative in part.get("alternatives", []):
                        blocks.append(Paragraph("<b>OR</b>", styles["SmallNote"]))
                        blocks.append(Paragraph(para_text(alternative.get("prompt", "")), styles["Part"]))
                for alternative in q.get("alternatives", []):
                    blocks.append(Paragraph("<b>OR</b>", styles["SmallNote"]))
                    blocks.append(Paragraph(para_text(alternative.get("prompt", "")), styles["Part"]))
                story.append(KeepTogether(blocks))
        story.append(Spacer(1, 3 * mm))
        story.append(Paragraph("End of Question Paper", styles["ExamSub"]))
        doc.build(story, onFirstPage=footer, onLaterPages=footer)

        if not output_file.exists() or output_file.stat().st_size < 3000:
            raise SystemExit(f"PDF rendering failed or output is unexpectedly small: {output_file}")
    print(f"Rendered and preflighted {len(papers)} Mathematics model-paper PDFs in {output_dir}")

if __name__ == "__main__":
    main()
