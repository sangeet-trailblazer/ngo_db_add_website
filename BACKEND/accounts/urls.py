from django.urls import path
from.views import LoginView
from.views import register_user
from .views import password_change,forget_password
from .views import CustomTokenObtainPairView
from .views import ClerkTaskCreateView
from .views_admin import register_admin_by_admin



urlpatterns =[
    path('login/', LoginView.as_view(), name='Login'),
    path('register/',register_user, name='register_user'),
    path('password/forget/', forget_password, name='forget_password'),
    path('password/change/', password_change, name='password_change'),
    path('api/token/', CustomTokenObtainPairView.as_view(), name='token_obtain_pair'),
    path('add-task/', ClerkTaskCreateView.as_view(), name='add-task'),
    path('token/', CustomTokenObtainPairView.as_view(), name='token_obtain_pair'),
    path('register-admin/', register_admin_by_admin, name='register_admin_by_admin')


]
