# importing the serializer from rest framework for obtaining access and refresh token
from rest_framework_simplejwt.serializers import TokenObtainPairSerializer
#cusromizing the token 
class CustomTokenObtainPairSerializer(TokenObtainPairSerializer):
    # returning the token pair access and refresh
    def validate(self, attrs):
        data = super().validate(attrs)
# sends Json to the frontend after thee following executes
        data['fullname'] = self.user.full_name
        data['role'] = self.user.role
        data['message'] = "Login successful"

        return data
from rest_framework import serializers
from .models import ClerkTask

class ClerkTaskSerializer(serializers.ModelSerializer):
    class Meta:
        model = ClerkTask
        fields = '__all__'
