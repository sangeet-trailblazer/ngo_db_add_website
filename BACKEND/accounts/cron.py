'''from django_cron import CronJobBase, Schedule
from .models import OTPStore
from django.utils import timezone
from datetime import timedelta

class DeleteExpiredOTPCronJob(CronJobBase):
    RUN_EVERY_MINS = 1  # run every 1 minute

    schedule = Schedule(run_every_mins=RUN_EVERY_MINS)
    code = 'yourapp.delete_expired_otps'  # unique identifier

    def do(self):
        expiration_time = timezone.now() - timedelta(minutes=5)
        deleted_count, _ = OTPStore.objects.filter(timestamp__lt=expiration_time).delete()
        print(f"[CRON] Deleted {deleted_count} expired OTP(s)")'''
