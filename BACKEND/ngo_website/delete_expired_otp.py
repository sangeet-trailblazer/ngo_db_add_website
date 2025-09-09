import os
import sys
import django
from datetime import timedelta
from django.utils import timezone

# 🔽 Add your BASE_DIR to Python path
sys.path.append(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

# 🔽 Tell Django where to find settings
os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'ngo_website.settings')

# 🔽 Now setup Django
django.setup()

# Import after django.setup()
from accounts.models import OTPStore

# Deletion logic
expiration_time = timezone.now() - timedelta(minutes=5)
expired_otps = OTPStore.objects.filter(timestamp__lt=expiration_time)
count = expired_otps.count()
deleted, _ = expired_otps.delete()

print(f"[CRON] Deleted {deleted} out of {count} expired OTPs.")

