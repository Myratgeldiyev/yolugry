from django.urls import path

from . import views

urlpatterns = [
    path("cars/brands", views.CarBrandListView.as_view(), name="car-brands"),
    path("cars/models", views.CarModelListView.as_view(), name="car-models"),
    path("user/car", views.UserCarView.as_view(), name="user-car"),
    path("user/car/create", views.UserCarCreateView.as_view(), name="user-car-create"),
    path("user/car/photos", views.CarPhotoView.as_view(), name="user-car-photos"),
]
