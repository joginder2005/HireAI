import os
import smtplib
from email.mime.text import MIMEText
from email.mime.multipart import MIMEMultipart
from html import escape
from dotenv import load_dotenv

load_dotenv()

SMTP_SERVER = os.getenv("SMTP_SERVER", "smtp.gmail.com")
SMTP_PORT = int(os.getenv("SMTP_PORT", 587))
SENDER_EMAIL = os.getenv("SENDER_EMAIL")
SENDER_PASSWORD = os.getenv("SENDER_PASSWORD")


def send_email(to_email: str, subject: str, html_body: str) -> bool:
    if not SENDER_EMAIL or not SENDER_PASSWORD:
        print("Warning: SMTP credentials missing in .env. Skipping email.")
        return False

    try:
        message = MIMEMultipart("alternative")
        message["From"] = f"HireAI Recruitment <{SENDER_EMAIL}>"
        message["To"] = to_email
        message["Subject"] = subject

        message.attach(MIMEText(html_body, "html"))

        with smtplib.SMTP(SMTP_SERVER, SMTP_PORT) as server:
            server.starttls()  # Connection ko encrypt/secure karta hai
            server.login(SENDER_EMAIL, SENDER_PASSWORD)
            server.sendmail(SENDER_EMAIL, to_email, message.as_string())

        print(f"Email sent successfully to {to_email}")
        return True

    except Exception as e:
        print(f"Failed to send email to {to_email}: {str(e)}")
        return False


def send_application_confirmation(candidate_email: str, candidate_name: str, job_title: str):
    subject = f"Application Received: {job_title} - HireAI"
    html_body = f"""
    <div style="font-family: Arial, sans-serif; line-height: 1.6; color: #333;">
        <h2 style="color: #2563eb;">Application Confirmed!</h2>
        <p>Hi <strong>{candidate_name}</strong>,</p>
        <p>Thank you for applying for the <strong>{job_title}</strong> position through <strong>HireAI</strong>.</p>
        <p>Our recruitment team and AI screening system are reviewing your profile. We will notify you as soon as there is an update on your application.</p>
        <br>
        <p>Best regards,<br><strong>HireAI Recruitment Team</strong></p>
    </div>
    """
    return send_email(candidate_email, subject, html_body)


def send_interview_invitation(
    candidate_email: str,
    candidate_name: str,
    job_title: str,
    interview_details: str = "Our hiring team will share the meeting link and schedule shortly."
):
    subject = f"Interview Invitation: {job_title} - HireAI"
    html_body = f"""
    <div style="font-family: Arial, sans-serif; line-height: 1.6; color: #333;">
        <h2 style="color: #16a34a;">Congratulations, {candidate_name}!</h2>
        <p>We are pleased to inform you that your profile has been shortlisted for the <strong>{job_title}</strong> role.</p>
        <p><strong>Next Steps / Interview Details:</strong><br>{interview_details}</p>
        <p>Please reply to this email if you need any assistance.</p>
        <br>
        <p>Best regards,<br><strong>HireAI Recruitment Team</strong></p>
    </div>
    """
    return send_email(candidate_email, subject, html_body)

def send_selection_email(
    candidate_email: str,
    candidate_name: str,
    job_title: str,
    next_steps: str = "Our HR team will reach out shortly with your offer details and onboarding schedule.",
) -> bool:
    safe_name = escape(candidate_name or "Candidate")
    safe_title = escape(job_title or "the role")
    safe_steps = escape(next_steps)

    subject = f"Congratulations! Selected for {job_title} - HireAI"
    html_body = f"""
    <div style="font-family: Arial, sans-serif; line-height: 1.6; color: #333;">
        <h2 style="color: #16a34a;">Congratulations, {safe_name}!</h2>
        <p>We are pleased to inform you that you have been <strong>selected</strong> for the <strong>{safe_title}</strong> position through <strong>HireAI</strong>.</p>
        <p><strong>Next Steps:</strong><br>{safe_steps}</p>
        <p>Please reply to this email if you have any questions.</p>
        <br>
        <p>Best regards,<br><strong>HireAI Recruitment Team</strong></p>
    </div>
    """
    return send_email(candidate_email, subject, html_body)


def send_rejection_email(
    candidate_email: str,
    candidate_name: str,
    job_title: str,
    feedback: str | None = None,
) -> bool:
    safe_name = escape(candidate_name or "Candidate")
    safe_title = escape(job_title or "the role")
    feedback_html = (
        f"<p><strong>Additional Note:</strong><br>{escape(feedback)}</p>"
        if feedback
        else ""
    )

    subject = f"Application Update: {job_title} - HireAI"
    html_body = f"""
    <div style="font-family: Arial, sans-serif; line-height: 1.6; color: #333;">
        <h2 style="color: #475569;">Application Status Update</h2>
        <p>Hi <strong>{safe_name}</strong>,</p>
        <p>Thank you for taking the time to apply for the <strong>{safe_title}</strong> position through <strong>HireAI</strong>.</p>
        <p>After careful review, we will not be moving forward with your application for this role at this time.</p>
        {feedback_html}
        <p>We appreciate your interest and encourage you to apply for future openings that match your profile.</p>
        <br>
        <p>Best regards,<br><strong>HireAI Recruitment Team</strong></p>
    </div>
    """
    return send_email(candidate_email, subject, html_body)