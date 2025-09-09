from django.db import models
from django.utils import timezone
from django.contrib.auth.models import AbstractUser

#  Custom User model
class User(AbstractUser):
    phone = models.CharField(max_length=15, unique=True, null=True, blank=True)

    ROLE_CHOICES = (
        ('admin', 'Admin'),
        ('clerk', 'Clerk'),
    )
    role = models.CharField(max_length=10, choices=ROLE_CHOICES, default='clerk')

    def __str__(self):
        return self.username

#  Register
class Registereduser(models.Model):
    full_name = models.CharField(max_length=100)
    phone = models.CharField(max_length=15, unique=True)  # Store normalized phone
    role = models.CharField(max_length=10)

    def __str__(self):
        return f"{self.full_name} - {self.role}"


# OTP storing database
class OTPStore(models.Model):
    username = models.CharField(max_length=150)  # Link to User's username
    otp = models.CharField(max_length=10)        # Store OTP as string
    verified = models.BooleanField(default=False)
    timestamp = models.DateTimeField(default=timezone.now)

    def __str__(self):
        return f"{self.username} - OTP: {self.otp} - Verified: {self.verified}"
    #for the data entry:
class ClerkTask(models.Model):
    name = models.CharField(max_length=100)
    age = models.PositiveIntegerField()
    gender = models.CharField(max_length=10)
    task_description = models.TextField()
    comments = models.TextField()
    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return self.name
    
class RegisteredPhno(models.Model):
    full_name = models.CharField(max_length=100)
    phone = models.CharField(max_length=15, unique=True)  # Enforce unique numbers
    ROLE_CHOICES = (
        ('admin', 'Admin'),
        ('clerk', 'Clerk'),
        )
    role = models.CharField(max_length=10, choices=ROLE_CHOICES)

    class Meta:
        db_table = "registered_phno"  # Explicit table name

    def __str__(self):
        return f"{self.full_name} - {self.phone} - {self.role}"