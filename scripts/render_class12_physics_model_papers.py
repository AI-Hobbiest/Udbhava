#!/usr/bin/env python3
"""Render student-facing CBSE Class XII Physics model papers as PDFs."""
import argparse
import html
import json
import pathlib
import unicodedata

from reportlab.lib.enums import TA_CENTER
from reportlab.lib.pagesizes import A4
from reportlab.lib.styles import ParagraphStyle, getSampleStyleSheet
from reportlab.lib.units import mm
from reportlab.platypus import HRFlowable, PageBreak, Paragraph, SimpleDocTemplate, Spacer

REPLACEMENTS = {
    "π": "pi", "μ": "mu", "ε": "epsilon", "Ω": "ohm", "λ": "lambda",
    "ν": "nu", "φ": "phi", "θ": "theta", "β": "beta", "α": "alpha",
    "Δ": "Delta ", "√": "sqrt", "∫": "Integral", "Σ": "Sum",
    "→": "->", "≤": "<=", "≥": ">=", "≠": "!=", "∈": " in ",
    "−": "-", "–": "-", "—": "-", "×": " x ", "·": ".",
    "⁻¹": "^-1", "⁻²": "^-2", "⁻": "-", "₀": "_0", "₁": "_1",
    "₂": "_2", "₃": "_3", "₄": "_4", "₅": "_5", "₆": "_6",
    "₇": "_7", "₈": "_8", "₉": "_9", "⁰": "^0", "¹": "^1",
    "²": "^2", "³": "^3", "⁴": "^4", "⁵": "^5", "∞": "infinity",
    "′": "'", "’": "'", "“": '"', "”": '"', "½": "1/2",
}

def ascii_text(value):
    text = str(value or "")
    for source, target in REPLACEMENTS.items():
        text = text.replace(source, target)
    text = unicodedata.normalize("NFKD", text)
    return "".join(char if 32 <= ord(char) < 127 else "?" for char in text)

def para(value):
    return html.escape(ascii_text(value)).replace("\n", "<br/>")

def add_question(story, question, styles, number=None, prefix=None):
    """Render one complete question, including any multipart structure."""
    if prefix:
        story.append(Paragraph(f"<b>{para(prefix)}</b>", styles["Choice"]))
    qnum = f"<b>Q{number}.</b> " if number is not None else ""
    marks = question.get("marks", "")
    story.append(Paragraph(
        f"{qnum}{para(question.get('prompt', ''))} "
        f"<font color='#4C5680'><b>({para(marks)} marks)</b></font>",
        styles["Question"]
    ))
    if question.get("stimulus"):
        story.append(Paragraph(
            "<b>Case stimulus:</b> " + para(question["stimulus"]), styles["Part"]
        ))
    if question.get("assertionReason"):
        pair = question["assertionReason"]
        story.append(Paragraph(
            "<b>Assertion:</b> " + para(pair.get("assertion", "")), styles["Part"]
        ))
        story.append(Paragraph(
            "<b>Reason:</b> " + para(pair.get("reason", "")), styles["Part"]
        ))
    for option in question.get("options", []):
        story.append(Paragraph(
            f"{para(option.get('optionId', ''))}. {para(option.get('text', ''))}",
            styles["Option"]
        ))
    for index, part in enumerate(question.get("parts", []), start=1):
        story.append(Paragraph(
            f"<b>({chr(96 + index)})</b> {para(part.get('prompt', ''))} "
            f"<b>({para(part.get('marks', ''))} marks)</b>",
            styles["Part"]
        ))
        for option in part.get("options", []):
            story.append(Paragraph(
                f"{para(option.get('optionId', ''))}. {para(option.get('text', ''))}",
                styles["Option"]
            ))
        for alternative in part.get("alternatives", []):
            story.append(Paragraph("<b>OR</b>", styles["Choice"]))
            story.append(Paragraph(para(alternative.get("prompt", "")), styles["Part"]))
    for alternative in question.get("alternatives", []):
        story.append(Paragraph("<b>OR</b>", styles["Choice"]))
        add_question(story, alternative, styles)

def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("--catalogue", required=True)
    parser.add_argument("--output-dir", required=True)
    args = parser.parse_args()

    catalogue = json.loads(pathlib.Path(args.catalogue).read_text(encoding="utf-8"))
    if catalogue.get("kind") != "examguru-class12-physics-model-paper-catalog":
        raise SystemExit("Unexpected Physics paper catalogue kind.")
    papers = catalogue.get("papers", [])
    if len(papers) != 25:
        raise SystemExit(f"Expected 25 Physics papers, found {len(papers)}.")

    output_dir = pathlib.Path(args.output_dir)
    output_dir.mkdir(parents=True, exist_ok=True)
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
        fontSize=9.1, leading=12.8, spaceBefore=2.0 * mm, spaceAfter=1.0 * mm
    ))
    styles.add(ParagraphStyle(
        name="Part", parent=styles["BodyText"], fontName="Helvetica",
        fontSize=8.8, leading=12, leftIndent=5 * mm, spaceBefore=1.2 * mm,
        spaceAfter=1 * mm
    ))
    styles.add(ParagraphStyle(
        name="Option", parent=styles["BodyText"], fontName="Helvetica",
        fontSize=8.5, leading=10.8, leftIndent=8 * mm, spaceAfter=0.4 * mm
    ))
    styles.add(ParagraphStyle(
        name="Choice", parent=styles["BodyText"], fontName="Helvetica-Bold",
        fontSize=8.5, leading=11, leftIndent=5 * mm, textColor="#4C5680",
        spaceBefore=1.2 * mm, spaceAfter=1 * mm
    ))

    section_names = {
        "A": "SECTION A - OBJECTIVE QUESTIONS",
        "B": "SECTION B - VERY SHORT ANSWER",
        "C": "SECTION C - SHORT ANSWER",
        "D": "SECTION D - CASE-BASED QUESTIONS",
        "E": "SECTION E - LONG ANSWER QUESTIONS",
    }
    expected_sections = {"A": (16, 16), "B": (5, 10), "C": (7, 21), "D": (2, 8), "E": (3, 15)}

    def footer(canvas, document):
        canvas.saveState()
        width, _ = A4
        canvas.setStrokeColorRGB(0.82, 0.84, 0.89)
        canvas.setLineWidth(0.45)
        canvas.line(18 * mm, 14 * mm, width - 18 * mm, 14 * mm)
        canvas.setFont("Helvetica", 7.5)
        canvas.setFillColorRGB(0.35, 0.38, 0.48)
        canvas.drawString(18 * mm, 9 * mm, "UDBHAVA | ExamGuru | Physics (042) | 2026-27")
        canvas.drawRightString(width - 18 * mm, 9 * mm, f"Page {document.page}")
        canvas.restoreState()

    for paper in papers:
        number = int(paper["paperNumber"])
        filename = f"class12-physics-model-paper-{number:02d}.pdf"
        output_file = output_dir / filename
        if paper.get("totalQuestions") != 33 or paper.get("totalMarks") != 70:
            raise SystemExit(f"Invalid paper totals: {paper.get('paperId')}")
        if paper.get("durationMinutes") != 180:
            raise SystemExit(f"Invalid duration: {paper.get('paperId')}")

        story = [
            Paragraph("CBSE CLASS XII - PHYSICS (042)", styles["ExamTitle"]),
            Paragraph("MODEL QUESTION PAPER | ACADEMIC SESSION 2026-27", styles["ExamSub"]),
            Paragraph(
                f"<b>Time:</b> 3 hours &nbsp;&nbsp;&nbsp; "
                f"<b>Maximum Marks:</b> 70 &nbsp;&nbsp;&nbsp; "
                f"<b>Paper:</b> {number:02d}", styles["ExamSub"]
            ),
            HRFlowable(width="100%", thickness=0.8, color="#AEB6CD", spaceAfter=3 * mm),
            Paragraph("<b>General instructions</b>", styles["Heading3"]),
            Paragraph("1. This question paper contains 33 questions in Sections A, B, C, D and E.", styles["BodyText"]),
            Paragraph("2. All questions are compulsory. Internal choices are provided at the indicated questions.", styles["BodyText"]),
            Paragraph("3. Use appropriate SI units and show the steps in numerical calculations.", styles["BodyText"]),
            Paragraph("4. Internal choices are provided at Q20, Q21, Q27, Q31, Q32 and Q33.", styles["BodyText"]),
            Paragraph("5. This is an original ExamGuru practice paper, not a CBSE-issued question paper.", styles["BodyText"]),
            Spacer(1, 2 * mm),
        ]

        by_section = {}
        for question in paper.get("questions", []):
            by_section.setdefault(question.get("sectionId", "A"), []).append(question)
        for index, section_id in enumerate(["A", "B", "C", "D", "E"]):
            if index:
                story.append(PageBreak())
            rows = sorted(by_section.get(section_id, []), key=lambda q: q.get("paperQuestionNumber", 0))
            count = len(rows)
            section_marks = sum(int(q.get("marks", 0)) for q in rows)
            if (count, section_marks) != expected_sections[section_id]:
                raise SystemExit(f"Section totals do not match blueprint in {paper.get('paperId')} section {section_id}")
            story.append(Paragraph(
                f"{section_names[section_id]} ({count} questions, {section_marks} marks)",
                styles["SectionHead"]
            ))
            story.append(HRFlowable(width="100%", thickness=0.5, color="#D9DDEA", spaceAfter=2 * mm))
            for question in rows:
                add_question(story, question, styles, number=question.get("paperQuestionNumber"))
        story.append(Spacer(1, 3 * mm))
        story.append(Paragraph("End of Question Paper", styles["ExamSub"]))

        doc = SimpleDocTemplate(
            str(output_file), pagesize=A4,
            rightMargin=18 * mm, leftMargin=18 * mm,
            topMargin=17 * mm, bottomMargin=20 * mm,
            title=paper.get("title", filename),
            author="Udbhava - ExamGuru",
            subject="CBSE Class XII Physics (042) Model Paper 2026-27"
        )
        doc.build(story, onFirstPage=footer, onLaterPages=footer)
        if not output_file.exists() or output_file.stat().st_size < 3000:
            raise SystemExit(f"PDF rendering failed or file is unexpectedly small: {output_file}")
    print(f"Rendered {len(papers)} Physics model-paper PDFs into {output_dir}")

if __name__ == "__main__":
    main()
