from django.contrib.auth import get_user_model
from rest_framework.decorators import api_view, permission_classes
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response
from rest_framework import status
from accounts.models import RegisteredPhno

User = get_user_model()

@api_view(['POST'])
@permission_classes([IsAuthenticated])
def register_admin_by_admin(request):
    phone = request.data.get('phone', '').strip()
    role = request.data.get('role', '').strip().lower()

    # Validate inputs
    if not phone or not role:
        return Response({"error": "Phone number and role are required."}, status=status.HTTP_400_BAD_REQUEST)

    if role not in ['admin', 'clerk']:
        return Response({"error": "Invalid role. Must be 'admin' or 'clerk'."}, status=status.HTTP_400_BAD_REQUEST)

    # 1. Check if phone exists in accounts_user
    if User.objects.filter(phone=phone).exists():
        return Response({"error": "Phone number already is in use by user."}, status=status.HTTP_400_BAD_REQUEST)

    # 2. Check if already registered in registered_phno
    if RegisteredPhno.objects.filter(phone=phone).exists():
        return Response({"error": "Phone number already registered."}, status=status.HTTP_400_BAD_REQUEST)

    # 3. Save to registered_phno
    RegisteredPhno.objects.create(
        full_name="",  
        phone=phone,
        role=role
    )

    return Response({"message": "Phone number and role registered successfully."}, status=status.HTTP_201_CREATED)
