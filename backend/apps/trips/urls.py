from django.urls import path

from . import views

urlpatterns = [
    # public search
    path("trips", views.TripSearchView.as_view(), name="trip-search"),
    path("trips/availability", views.AvailabilityView.as_view(), name="trip-availability"),
    path("trips/search-history", views.SearchHistoryView.as_view(), name="trip-search-history"),
    path(
        "trips/saving/<str:from_city>/<str:to_city>/",
        views.AverageSavingView.as_view(),
        name="trip-saving",
    ),
    path("trips/<int:pk>", views.TripDetailView.as_view(), name="trip-detail"),
    path("trips/<int:pk>/book-requests", views.BookRequestsView.as_view(), name="book-requests"),
    path(
        "trips/<int:trip_id>/book-requests/<int:req_id>/accept",
        views.BookRequestActionView.as_view(action="accept"),
        name="book-request-accept",
    ),
    path(
        "trips/<int:trip_id>/book-requests/<int:req_id>/decline",
        views.BookRequestActionView.as_view(action="decline"),
        name="book-request-decline",
    ),
    path("popular-routes", views.PopularRoutesView.as_view(), name="popular-routes"),
    path("cancel-reasons", views.CancelReasonListView.as_view(), name="cancel-reasons"),
    # driver
    path("driver-trips", views.DriverTripsView.as_view(), name="driver-trips"),
    path("driver-trips/history", views.DriverHistoryView.as_view(), name="driver-history"),
    path(
        "driver-trips/history/<int:pk>",
        views.DriverHistoryDetailView.as_view(),
        name="driver-history-detail",
    ),
    path("driver-trips/<int:pk>", views.DriverTripDetailView.as_view(), name="driver-trip"),
    path(
        "driver-trips/<int:pk>/status",
        views.DriverTripStatusView.as_view(),
        name="driver-trip-status",
    ),
    # passenger
    path("client-trips", views.ClientTripsView.as_view(), name="client-trips"),
    path("client-trips/history", views.ClientHistoryView.as_view(), name="client-history"),
    path(
        "client-trips/history/<int:pk>",
        views.ClientHistoryDetailView.as_view(),
        name="client-history-detail",
    ),
    path("client-trips/<int:pk>", views.ClientTripDetailView.as_view(), name="client-trip"),
    path("client-trips/book/<int:pk>", views.BookView.as_view(), name="client-book"),
    path("client-trips/cancel/<int:pk>", views.LeaveTripView.as_view(), name="client-leave"),
    path(
        "client-trips/cancel_book/<int:pk>",
        views.WithdrawRequestView.as_view(),
        name="client-withdraw",
    ),
]
