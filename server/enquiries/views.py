import re
from django.core.mail import EmailMultiAlternatives
from django.template.loader import render_to_string
from rest_framework import status, viewsets
from rest_framework.permissions import AllowAny, IsAdminUser
from rest_framework.response import Response

from backend.utils import send_email_async
from .models import WorkshopEnquiry
from .serializers import WorkshopEnquirySerializer

ENQUIRY_FROM_EMAIL = "Mekaro India <noreply@mekaro.in>"
ADMIN_ENQUIRY_EMAIL = "mekaro.india@gmail.com"
_PREFIX_PATTERN = re.compile(r"^\[(?P<tag>[^\]]+)\]\s*(?P<body>.*)$", re.DOTALL)

ENQUIRY_TEMPLATE_MAP = {
    "Robotics Laboratory Setup": {
        "badge_label": "LAB SETUP CONSULTATION",
        "confirmation_template": "emails/confirmation_lab_setup.html",
        "confirmation_subject": "Mekaro India — Robotics Laboratory Consultation Received",
    },
    "Robotics Education Program": {
        "badge_label": "ROBOTICS EDUCATION",
        "confirmation_template": "emails/confirmation_education_program.html",
        "confirmation_subject": "Mekaro India — Robotics Education Enquiry Received",
    },
    "STEM Curriculum Partnership": {
        "badge_label": "STEM PARTNERSHIP",
        "confirmation_template": "emails/confirmation_education_program.html",
        "confirmation_subject": "Mekaro India — STEM Curriculum Partnership Received",
    },
    "Curriculum & Educator Support": {
        "badge_label": "EDUCATOR SUPPORT",
        "confirmation_template": "emails/confirmation_education_program.html",
        "confirmation_subject": "Mekaro India — Curriculum & Educator Support Received",
    },
    "School Institutional Partnership": {
        "badge_label": "INSTITUTIONAL PARTNERSHIP",
        "confirmation_template": "emails/confirmation_institutional_partnership.html",
        "confirmation_subject": "Mekaro India — Institutional Partnership Request Received",
    },
    "Custom Institutional Quotation": {
        "badge_label": "CUSTOM QUOTATION",
        "confirmation_template": "emails/confirmation_institutional_partnership.html",
        "confirmation_subject": "Mekaro India — Custom Quotation Request Received",
    },
    "Projects & Prototyping Support": {
        "badge_label": "PROJECTS & PROTOTYPING",
        "confirmation_template": "emails/confirmation_projects_workshop.html",
        "confirmation_subject": "Mekaro India — Projects & Prototyping Enquiry Received",
    },
}

DEFAULT_ENQUIRY_PROFILE = {
    "requirement_label": "Workshop & General Enquiry",
    "badge_label": "WORKSHOP & ENQUIRY",
    "confirmation_template": "emails/confirmation_projects_workshop.html",
    "confirmation_subject": "Mekaro India — Enquiry Received",
}


def resolve_enquiry_profile(explicit_type, raw_message):
    """Resolve the requirement label, email template, and clean body from request input."""
    clean_message = (raw_message or "").strip()
    extracted_tag = ""

    match = _PREFIX_PATTERN.match(clean_message)
    if match:
        extracted_tag = match.group("tag").strip()
        clean_message = match.group("body").strip() or clean_message

    requirement_label = (explicit_type or "").strip() or extracted_tag
    if requirement_label in ENQUIRY_TEMPLATE_MAP:
        profile = ENQUIRY_TEMPLATE_MAP[requirement_label]
        return {**profile, "requirement_label": requirement_label, "clean_message": clean_message}

    return {
        **DEFAULT_ENQUIRY_PROFILE,
        "requirement_label": requirement_label or DEFAULT_ENQUIRY_PROFILE["requirement_label"],
        "clean_message": clean_message,
    }


def _dispatch_html_email(subject, text_body, template_name, context, to_emails, reply_to=None):
    """Render an HTML email template with plain-text fallback and dispatch asynchronously."""
    html_body = render_to_string(template_name, context)
    email = EmailMultiAlternatives(
        subject=subject,
        body=text_body,
        from_email=ENQUIRY_FROM_EMAIL,
        to=to_emails,
        reply_to=reply_to or [],
    )
    email.attach_alternative(html_body, "text/html")
    send_email_async(email)


class WorkshopEnquiryViewSet(viewsets.ModelViewSet):
    queryset = WorkshopEnquiry.objects.all().order_by('-created_at')
    serializer_class = WorkshopEnquirySerializer

    def get_permissions(self):
        if self.action == 'create':
            return [AllowAny()]
        return [IsAdminUser()]

    def create(self, request, *args, **kwargs):
        serializer = self.get_serializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        self.perform_create(serializer)

        data = serializer.validated_data
        profile = resolve_enquiry_profile(request.data.get("requirement_type"), data.get("message"))
        name = data.get("name", "")
        recipient_email = data.get("email", "")
        organization = data.get("organization") or ""
        phone = data.get("phone") or ""

        context = {
            "name": name,
            "email": recipient_email,
            "phone": phone,
            "organization": organization,
            "requirement_label": profile["requirement_label"],
            "badge_label": profile["badge_label"],
            "clean_message": profile["clean_message"],
        }

        try:
            admin_subject = f"[{profile['badge_label']}] {name}" + (
                f" — {organization}" if organization else ""
            )
            admin_text = (
                f"Requirement: {profile['requirement_label']}\n"
                f"Name: {name}\n"
                f"Institution: {organization or 'N/A'}\n"
                f"Email: {recipient_email}\n"
                f"Phone: {phone or 'N/A'}\n\n"
                f"{profile['clean_message']}"
            )
            _dispatch_html_email(
                subject=admin_subject,
                text_body=admin_text,
                template_name="emails/admin_enquiry_notification.html",
                context=context,
                to_emails=[ADMIN_ENQUIRY_EMAIL],
                reply_to=[recipient_email] if recipient_email else None,
            )

            if recipient_email:
                confirm_text = (
                    f"Dear {name},\n\n"
                    f"Thank you for contacting Mekaro India regarding {profile['requirement_label']}.\n"
                    f"Our team has received your request and will review it shortly.\n\n"
                    f"Mekaro India · Ambattur, Chennai · mekaro.india@gmail.com"
                )
                _dispatch_html_email(
                    subject=profile["confirmation_subject"],
                    text_body=confirm_text,
                    template_name=profile["confirmation_template"],
                    context=context,
                    to_emails=[recipient_email],
                    reply_to=[ADMIN_ENQUIRY_EMAIL],
                )
        except Exception as exc:
            print(f"Failed to dispatch enquiry emails: {exc}")

        headers = self.get_success_headers(serializer.data)
        return Response(serializer.data, status=status.HTTP_201_CREATED, headers=headers)
