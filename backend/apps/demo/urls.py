from django.urls import path

from . import views

urlpatterns = [
    path("auth/demo", views.DemoLoginView.as_view(), name="auth-demo"),
    path("demo/reset", views.DemoResetView.as_view(), name="demo-reset"),
]
