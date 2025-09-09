from django.shortcuts import render

# Create your views here.
# BACKEND CODE FOR LOGIN
from rest_framework.views import APIView #GET,POST (DJANGO REST FRAMEWORK)
from rest_framework.response import Response # STATUS CODES WITH MESSAGE, JSON
from rest_framework import status #200:OK/400:BAD/401:UNAUTHORIZED/400:BAD
from django.contrib.auth import authenticate #MATCHING
from rest_framework_simplejwt.tokens import RefreshToken # CREATING ACCESS AND REFRESH TOKENS
from .utils import generate_password,generate_username #function for generating Password
from django.contrib.auth import get_user_model
User = get_user_model()
#User Model by Django
from rest_framework.response import Response #returning data in functions
from rest_framework import status, permissions #status codes like 200/401, only admin access
from rest_framework.views import APIView #API->GET/POST
from .twilio_utils import send_credentials_sms #twilio
from rest_framework.decorators import api_view, permission_classes # import for @api_view
from rest_framework.permissions import IsAdminUser # for admin
from rest_framework.decorators import api_view, authentication_classes, permission_classes
from rest_framework_simplejwt.authentication import JWTAuthentication
from rest_framework.permissions import IsAuthenticated, AllowAny
import random
from .models import OTPStore
from django.utils import timezone
from twilio.rest import Client
from .twilio_utils import TWILIO_SID, TWILIO_AUTH_TOKEN, TWILIO_PHONE_NUMBER
from datetime import timedelta
from rest_framework_simplejwt.views import TokenObtainPairView
from .serializers import CustomTokenObtainPairSerializer
from rest_framework import generics
from .models import ClerkTask
from .serializers import ClerkTaskSerializer
from django.contrib.auth import get_user_model
from django.views.decorators.csrf import csrf_exempt
User = get_user_model()
from rest_framework.decorators import api_view, permission_classes
from rest_framework.response import Response
from rest_framework import status
from django.db.models import Q
from .models import RegisteredPhno

class CustomTokenObtainPairView(TokenObtainPairView):
    pass

import re
def extract_10_digit_phone(raw_phone):
    digits = re.sub(r'\D', '', raw_phone)

    if digits.startswith("0091"):
        digits = digits[4:]
    elif digits.startswith("91"):
        digits = digits[2:]
    elif digits.startswith("0"):
        digits = digits[1:]

    if len(digits) != 10:
        raise ValueError("Must be 10 digits.")
    
    return digits

def normalize_phone(raw_phone):
    ten_digit = extract_10_digit_phone(raw_phone)
    return f"+91{ten_digit}"



#Login
class LoginView(APIView): #LoginView inherited from Django REST FRAMEWORK
    def post(self,request):
        username = request.data.get("username")
        password = request.data.get("password")
        
        user =authenticate(username=username, password=password)#DJANGO AUTHENTICATE FUNCTION
        
        if user is not None:
            refresh = RefreshToken.for_user(user)#REFRESH TOKEN GENERATION
            return Response({
                "refresh": str(refresh),  # REFRESH TOKEN
                "access": str(refresh.access_token),  # ACCESS TOKEN
                "message": "Login successful!",  # MESSAGE
                "fullname": f"{user.first_name} {user.last_name}",
                "role": user.role
            }, status=status.HTTP_200_OK)

        else:
            return Response({
                "error": "invalid Username or Password"
            }, status=status.HTTP_401_UNAUTHORIZED)
            

#Clerk Registering:
@api_view(['POST'])
@permission_classes([AllowAny])
def register_user(request):
    step = request.data.get('step', '').strip()
    raw_phone = request.data.get('phone', '').strip()

    print(f"\n===== REGISTER USER PROCESS =====")
    print(f"Step: {step}")
    print(f"Raw phone input: {raw_phone}")

    try:
        phone_10_digit = extract_10_digit_phone(raw_phone)
        normalized_phone = normalize_phone(raw_phone)
        print(f"Extracted 10-digit phone: {phone_10_digit}")
        print(f"Normalized phone: {normalized_phone}")
    except ValueError as e:
        print(f"[ERROR] Phone validation failed: {e}")
        return Response({"error": str(e)}, status=400)

    # STEP 1: Send OTP
    if step == "send_otp":
        print("[STEP 1] Sending OTP...")

        # Check if phone is already used by staff
        if User.objects.filter(
            Q(phone=phone_10_digit) & Q(role__in=['admin', 'clerk'])
        ).exists():
            print(f"[BLOCKED] Phone {phone_10_digit} already in use by staff.")
            return Response({"error": "Already in use by the staff"}, status=400)

        # Check if phone is in RegisteredPhno
        try:
            reg_entry = RegisteredPhno.objects.get(phone=phone_10_digit)
            print(f"Phone found in RegisteredPhno: role={reg_entry.role}")
        except RegisteredPhno.DoesNotExist:
            print(f"[BLOCKED] Phone {phone_10_digit} not in RegisteredPhno.")
            return Response({"error": "Contact admin and register yourself!"}, status=400)

        # Check if already registered
        if User.objects.filter(
            Q(phone=phone_10_digit) |
            Q(username=phone_10_digit) |
            Q(username=raw_phone) |
            Q(username=normalized_phone)
        ).exists():
            print(f"[BLOCKED] Phone {phone_10_digit} already registered.")
            return Response({"error": "Number already registered. Try a different one."}, status=400)

        otp = generate_otp()
        print(f"Generated OTP: {otp}")
        OTPStore.objects.create(username=phone_10_digit, otp=otp, verified=False)

        try:
            client = Client(TWILIO_SID, TWILIO_AUTH_TOKEN)
            client.messages.create(
                body=f"Your OTP is {otp}",
                from_=TWILIO_PHONE_NUMBER,
                to=normalized_phone
            )
            print("[SUCCESS] OTP SMS sent.")
        except Exception as e:
            print(f"[WARNING] OTP SMS failed: {e}")

        return Response({"message": "Enter the OTP you received."}, status=200)

    # STEP 2: Verify OTP
    elif step == "verify_otp":
        otp_input = request.data.get("otp", "").strip()
        print(f"[STEP 2] Verifying OTP: {otp_input}")

        try:
            otp_obj = OTPStore.objects.get(username=phone_10_digit, otp=otp_input, verified=False)
            otp_obj.verified = True
            otp_obj.save()
            print("[SUCCESS] OTP verified.")
            return Response({"message": "OTP verified successfully."}, status=200)
        except OTPStore.DoesNotExist:
            print("[FAILED] Invalid or expired OTP.")
            return Response({"error": "Invalid or expired OTP."}, status=400)

    # STEP 3: Register User
    elif step == "register":
        print("[STEP 3] Registering user...")

        first_name = request.data.get("first_name", "").strip()
        last_name = request.data.get("last_name", "").strip()
        username = request.data.get("username", "").strip()
        password = request.data.get("password", "").strip()

        print(f"First name: {first_name}, Last name: {last_name}, Username: {username}")

        if not all([first_name, last_name, username, password]):
            print("[FAILED] Missing required fields.")
            return Response({"error": "All fields are required."}, status=400)

        if not re.fullmatch(r"[A-Za-z]+", first_name) or not re.fullmatch(r"[A-Za-z]+", last_name):
            print("[FAILED] Name validation failed.")
            return Response({"error": "Names must contain alphabets only."}, status=400)

        if len(username) < 4 or len(password) < 4:
            print("[FAILED] Username/password length check failed.")
            return Response({"error": "Username and password's min length =4!."}, status=400)

        allowed_pattern = r"^[A-Za-z0-9@#$/!%&?]+$"
        if not (re.fullmatch(allowed_pattern, username) and re.fullmatch(allowed_pattern, password)):
            print("[FAILED] Invalid characters in username or password.")
            return Response({"error": "Invalid characters in username or password."}, status=400)

        if not OTPStore.objects.filter(username=phone_10_digit, verified=True).exists():
            print("[FAILED] Phone number not verified.")
            return Response({"error": "Phone number not verified."}, status=400)

        if User.objects.filter(username=username).exists():
            print(f"[FAILED] Username {username} already exists.")
            return Response({"error": "Username already exists."}, status=400)

        # phone & role from RegisteredPhno
        try:
            reg_entry = RegisteredPhno.objects.get(phone=phone_10_digit)
            print(f"Fetched from RegisteredPhno: phone={reg_entry.phone}, role={reg_entry.role}")
        except RegisteredPhno.DoesNotExist:
            print(f"[FAILED] Number {phone_10_digit} not found in admin records.")
            return Response({"error": "Number not found in admin records."}, status=400)

        user = User.objects.create_user(
            username=username,
            password=password,
            first_name=first_name,
            last_name=last_name,
            phone=reg_entry.phone,
            role=reg_entry.role
        )
        print(f"[SUCCESS] User created: {user.username}")

        send_credentials_sms(reg_entry.phone, username, password)
        print("[SUCCESS] Credentials SMS sent.")

        return Response({"message": "User registered successfully."}, status=201)

    print("[ERROR] Invalid step value.")
    return Response({"error": "Invalid step."}, status=400)


# password change

@api_view(['POST'])
@authentication_classes([JWTAuthentication])
@permission_classes([IsAuthenticated])
def password_change(request):
    print("Authenticated user:", request.user)
    user = request.user
    old_password = request.data.get('old_password')
    new_password = request.data.get('new_password')
    confirm_password = request.data.get('confirm_password')

    #  empty field checking?
    if not old_password or not new_password or not confirm_password:
        return Response({"error": "All fields are required."}, status=400)

    #  old password checking
    if not user.check_password(old_password):
        return Response({"error": "Old password is incorrect."}, status=400)

    # Check if new and confirm match
    if new_password != confirm_password:
        return Response({"error": "Passwords do not match."}, status=400)

    # Set new password
    user.set_password(new_password)
    user.save()

    return Response({"message": "Password changed successfully."}, status=200)

#function 4 digit OTP Using  random function

def generate_otp():
    return str(random.randint(1000, 9999))

# admin registering 

#forget password
@api_view(['POST'])
@permission_classes([AllowAny])
def forget_password(request):
    username = request.data.get('username', '').strip()
    step = request.data.get('step', '').strip()
    print(f"Step received: {step}")

    if step == "send_otp":
        raw_phone = request.data.get('phone', '')
        request_phone = '+91' + raw_phone[-10:]

        try:
            user = User.objects.get(username=username)
            db_phone = '+91' + user.phone[-10:]

            if request_phone != db_phone:
                return Response({"error": "Username and phone number do not match."}, status=400)

            otp = generate_otp()
            #msg on the backend
            print(f"Generated OTP for {username}: {otp}")

            OTPStore.objects.create(
                username=username,
                otp=otp,
                verified=False,
                timestamp=timezone.now()
            )

            try:
                client = Client(TWILIO_SID, TWILIO_AUTH_TOKEN)
                message = client.messages.create(
                    body=f"Your OTP is {otp}",
                    from_=TWILIO_PHONE_NUMBER,
                    to=request_phone
                )
                print(f"OTP sent. Twilio SID: {message.sid}")
            except Exception as e:
                print("Twilio error:", e)
                return Response({"error": f"Failed to send SMS:"}, status=500)

            return Response({"message": "OTP sent"}, status=200)

        except User.DoesNotExist:
            return Response({"error": "User not found"}, status=404)

    elif step == "verify_otp":
        otp = request.data.get('otp', '').strip()
        expiration_time = timezone.now() - timedelta(minutes=5)

        try:
            OTPStore.objects.filter(username=username, timestamp__lt=expiration_time).delete()

            record = OTPStore.objects.filter(
                username=username,
                timestamp__gte=expiration_time
            ).order_by('-timestamp').first()

            if not record:
                return Response({"error": "OTP not found or expired"}, status=404)

            if record.otp == otp:
                record.verified = True
                record.save()
                return Response({"message": "OTP verified"}, status=200)
            else:
                return Response({"error": "Incorrect OTP"}, status=400)

        except Exception as e:
            print("OTP verify error:", e)
            return Response({"error": "Error verifying OTP"}, status=500)

    elif step == "reset_password":
        new_password = request.data.get('new_password', '').strip()
        confirm_password = request.data.get('confirm_password', '').strip()

        if new_password != confirm_password:
            return Response({"error": "Passwords do not match"}, status=400)

        try:
            record = OTPStore.objects.filter(username=username).order_by('-timestamp').first()
            if not record or not record.verified:
                return Response({"error": "OTP not verified"}, status=400)

            user = User.objects.get(username=username)
            user.set_password(new_password)
            user.save()

            OTPStore.objects.filter(username=username).delete()

            return Response({"message": "Password reset successful"}, status=200)

        except User.DoesNotExist:
            return Response({"error": "User not found"}, status=404)
        except Exception as e:
            return Response({"error": str(e)}, status=500)

    return Response({"error": "Invalid step"}, status=400)
class ClerkTaskCreateView(generics.CreateAPIView):
    queryset = ClerkTask.objects.all()
    serializer_class = ClerkTaskSerializer
    permission_classes = [IsAuthenticated]