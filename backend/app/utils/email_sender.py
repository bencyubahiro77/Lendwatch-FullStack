import os
from email.message import EmailMessage
import aiosmtplib
from dotenv import load_dotenv
import logging

load_dotenv()

logger = logging.getLogger(__name__)


async def _send_email(recipient: str, subject: str, html_content: str, raise_on_error: bool = True):
    host = os.getenv("EMAIL_HOST")
    port = int(os.getenv("EMAIL_PORT", 587))
    sender_email = os.getenv("EMAIL_USER")
    password = os.getenv("EMAIL_PASSWORD")

    if not all([host, port, sender_email, password]):
        error_msg = "Email configuration is incomplete."
        logger.error(error_msg)
        if raise_on_error:
            raise ValueError(error_msg)
        return

    message = EmailMessage()
    message["From"] = sender_email
    message["To"] = recipient
    message["Subject"] = subject
    message.set_content(html_content, subtype="html")

    try:
        await aiosmtplib.send(
            message,
            hostname=host,
            port=port,
            start_tls=True,
            username=sender_email,
            password=password,
        )
        logger.info(f"Email sent successfully to {recipient}")
    except Exception as e:
        logger.error(f"Failed to send email to {recipient}: {e}")
        if raise_on_error:
            raise


async def send_otp_email(recipient: str, otp: str):
    """Send OTP email - raises on error since OTP delivery is critical."""
    html_content = f"""
    <html>
    <body style="font-family: Arial, sans-serif; line-height: 1.6; color: #333;">
        <p>Hi there,</p>
        <p>Your one-time password (OTP) is:</p>
        <div style="background-color: #f4f4f4; padding: 15px; text-align: center; font-size: 24px; font-weight: bold; letter-spacing: 3px; margin: 20px 0;">
            {otp}
        </div>
        <p style="color: #666;">This code will expire in <strong>2 minutes</strong> for your security.</p>
        <p style="background-color: #fff3cd; padding: 10px; border-left: 4px solid #ffc107;">
            <strong>Important:</strong> Never share this code with anyone. Our team will never ask you for this code.
        </p>
        <p style="font-size: 14px; color: #666;">
            If you didn't request this code, please ignore this email or contact our support team.
        </p>
        <p>Best regards,<br>Credora Team</p>
    </body>
    </html>
    """
    await _send_email(recipient, "OTP Code", html_content, raise_on_error=True)


async def send_welcome_email(recipient: str, full_name: str):
    """Send welcome email - doesn't raise on error since it's non-critical."""
    html_content = f"""
    <html>
    <body style="font-family: Arial, sans-serif; line-height: 1.6; color: #333;">
        <p>Hi {full_name},</p>
        
        <p>Welcome to <strong>Credora</strong>! We're excited to have you on board.</p>
        
        <p>Credora helps you manage your loans and borrowers with ease. Here's what you can do:</p>
        
        <div style="background-color: #f8f9fa; padding: 25px; border-radius: 8px; border-left: 4px solid #667eea; margin: 25px 0;">
            <p style="margin: 0 0 15px; color: #4a5568;">• Track who owes you money and how much</p>
            <p style="margin: 0 0 15px; color: #4a5568;">• Manage borrower profiles and payment history</p>
            <p style="margin: 0 0 15px; color: #4a5568;">• Get AI-powered recommendations on lending amounts</p>
            <p style="margin: 0; color: #4a5568;">• Make informed decisions based on repayment patterns</p>
        </div>
        
        <p>Your account is ready to use. Log in and start exploring the features.</p>
        
        <p style="font-size: 14px; color: #666; margin-top: 30px;">
            Need help getting started? Feel free to contact our support team anytime.
        </p>
        
        <p style="margin-top: 30px;">Best regards,<br><strong>Credora Team</strong></p>
    </body>
    </html>
    """
    await _send_email(recipient, "Welcome to Credora!", html_content, raise_on_error=False)