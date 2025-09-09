from twilio.rest import Client


# My Twilio details:
TWILIO_SID = ''
TWILIO_AUTH_TOKEN = ''
TWILIO_PHONE_NUMBER = ''

#function
def send_credentials_sms(phone,username,password):
    try:
        client =Client(TWILIO_SID,TWILIO_AUTH_TOKEN)
        if not phone.startswith('+'):
            phone = '+91' + phone.strip()
        MESSAGE_BODY =(
            f" Congratulations!NGO ADMIN has created account based on your Request!"
            f"Your Username is :{username}\n"
            f"Your Password is:{password}\n"
            f"please Login and check ! for security You are advised to change Password immediately\t"
        )

        message =client.messages.create(
            body=MESSAGE_BODY,
            from_=TWILIO_PHONE_NUMBER,
            to=phone
        )
        print(f"SMS SENT SUCCESSFULLY. SID:{message.sid}")
        return True
    except Exception as e:
        print(f"Error sending SMS:{e}")
        return False