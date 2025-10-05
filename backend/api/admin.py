from django.contrib import admin
from .models import AsteroidGeneralData, OrbitalData, SentryData


@admin.register(AsteroidGeneralData)
class AsteroidGeneralDataAdmin(admin.ModelAdmin):
    list_display = (
        "name",
        "asteroid_id",
        "neo_reference_id",
        "absolute_magnitude_h",
        "diameter_min",
        "diameter_max",
        "hazardous",
        "is_sentry_object",
        "close_approach_date",
        "velocity_kilometers_per_second",
        "miss_distance_astronomical",
        "orbiting_body",
    )
    search_fields = ("name", "asteroid_id", "neo_reference_id")
    list_filter = ("hazardous", "is_sentry_object", "orbiting_body")
    ordering = ("name",)


@admin.register(OrbitalData)
class OrbitalDataAdmin(admin.ModelAdmin):
    list_display = (
        "asteroid_id",
        "neo_reference_id",
        "orbit_id",
        "orbit_determination_date",
        "first_observation_date",
        "last_observation_date",
        "eccentricity",
        "semi_major_axis",
        "inclination",
        "orbital_period",
    )
    search_fields = ("asteroid_id", "neo_reference_id", "orbit_id")
    list_filter = ("orbit_class_type", "equinox")
    ordering = ("asteroid_id",)


@admin.register(SentryData)
class SentryDataAdmin(admin.ModelAdmin):
    list_display = (
        "fullname",
        "spkId",
        "designation",
        "sentryId",
        "year_range_min",
        "year_range_max",
        "potential_impacts",
        "impact_probability",
        "is_active_sentry_object",
    )
    search_fields = ("fullname", "spkId", "designation", "sentryId")
    list_filter = ("is_active_sentry_object",)
    ordering = ("fullname",)
