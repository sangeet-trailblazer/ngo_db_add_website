import random #randomly select characters
import string#predefined charcter_set
import django.contrib.auth.models #checking uniqueness django given
from django.contrib.auth import get_user_model

User = get_user_model()


# function for Password generation

def generate_password(length=9):
    if length < 9:
        raise ValueError("Password length must be >=9 characters")
   
    # Components Of The Password small+big+special+symbol
    
    lowercase=random.choice(string.ascii_lowercase)
    uppercase=random.choice(string.ascii_lowercase)
    digit=random.choice(string.digits)
    symbol=random.choice("@#$/!%&?")
    
    #Remaining characters (if any)
    
    remaining_length=length-4
    all_chars=string.ascii_letters+string.digits + "@#$/!%&?"
    remaining = ''.join(random.choices(all_chars, k=remaining_length))
    
    #Shuffling the password
    
    raw_password = list(lowercase + uppercase + digit +symbol + remaining)
    random.shuffle(raw_password)#shuffle
    return ''.join(raw_password)#final generated password

# function for generating username
def generate_username(length=8,prefix="user"):
    while True:
        random_part =''.join(random.choices(string.ascii_lowercase +string.digits, k=length))
        username =f"{prefix}_{random_part}"
        
    #  Username checking if it is already generated:
        if not User.objects.filter(username=username).exists():
            return username

#r