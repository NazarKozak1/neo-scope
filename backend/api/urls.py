from django.urls import path
from .views import AsteroidsByDateView

urlpatterns = [
    path('asteroids-by-date/', AsteroidsByDateView.as_view(), name='asteroids-by-date'),
]