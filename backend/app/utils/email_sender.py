import os
from email.message import EmailMessage
import aiosmtplib
from dotenv import load_dotenv

load_dotenv()


async def send_otp_email(recipient: str, otp: str):
    host = os.getenv("EMAIL_HOST")
    port = int(os.getenv("EMAIL_PORT", 587))
    sender_email = os.getenv("EMAIL_USER")
    password = os.getenv("EMAIL_PASSWORD")

    if not all([host, port, sender_email, password]):
        raise ValueError("Email configuration is incomplete.")

    message = EmailMessage()
    message["From"] = sender_email
    message["To"] = recipient
    message["Subject"] = "OTP Code"
    message.set_content(
        f"""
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
        <p>Best regards,<br>Your Security Team</p>
    </body>
    </html>
    """,
        subtype="html",
    )

    try:
        await aiosmtplib.send(
            message,
            hostname=host,
            port=port,
            start_tls=True,
            username=sender_email,
            password=password,
        )
    except Exception as e:
        print(f"Failed to send email: {e}")
        raise
