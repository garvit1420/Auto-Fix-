from io import BytesIO

from reportlab.lib import colors
from reportlab.lib.pagesizes import A4
from reportlab.lib.units import mm
from reportlab.platypus import Paragraph, SimpleDocTemplate, Spacer, Table, TableStyle
from reportlab.lib.styles import getSampleStyleSheet


def render_invoice_pdf(booking, payment, invoice):
    buffer = BytesIO()
    doc = SimpleDocTemplate(buffer, pagesize=A4, topMargin=24 * mm, bottomMargin=24 * mm)
    styles = getSampleStyleSheet()
    story = []

    story.append(Paragraph("Auto Fix", styles["Title"]))
    story.append(Paragraph(f"Invoice {invoice.invoice_number}", styles["Heading2"]))
    story.append(Spacer(1, 12))

    meta_rows = [
        ["Booking", f"#{booking.pk}"],
        ["Service", booking.service.name],
        ["Customer", booking.customer.user.email],
        ["Mechanic", booking.mechanic.user.email if booking.mechanic_id else "—"],
        ["Vehicle", f"{booking.vehicle.registration_number} ({booking.vehicle.get_vehicle_type_display()})"],
        ["Payment method", payment.get_method_display() if payment.method else "—"],
        ["Transaction ref", payment.transaction_ref or "—"],
        ["Date", invoice.generated_at.strftime("%Y-%m-%d %H:%M")],
    ]
    meta_table = Table(meta_rows, colWidths=[120, 320])
    meta_table.setStyle(
        TableStyle(
            [
                ("FONTSIZE", (0, 0), (-1, -1), 10),
                ("TEXTCOLOR", (0, 0), (0, -1), colors.grey),
                ("BOTTOMPADDING", (0, 0), (-1, -1), 4),
            ]
        )
    )
    story.append(meta_table)
    story.append(Spacer(1, 20))

    amount_rows = [
        ["Description", "Amount"],
        [booking.service.name, f"${invoice.subtotal:.2f}"],
        ["Service fee (5%)", f"${invoice.tax:.2f}"],
        ["Total", f"${invoice.total:.2f}"],
    ]
    amount_table = Table(amount_rows, colWidths=[320, 120])
    amount_table.setStyle(
        TableStyle(
            [
                ("FONTNAME", (0, 0), (-1, 0), "Helvetica-Bold"),
                ("FONTNAME", (0, -1), (-1, -1), "Helvetica-Bold"),
                ("LINEABOVE", (0, -1), (-1, -1), 1, colors.black),
                ("LINEBELOW", (0, 0), (-1, 0), 1, colors.black),
                ("ALIGN", (1, 0), (1, -1), "RIGHT"),
                ("BOTTOMPADDING", (0, 0), (-1, -1), 6),
                ("TOPPADDING", (0, 0), (-1, -1), 6),
            ]
        )
    )
    story.append(amount_table)

    doc.build(story)
    return buffer.getvalue()
