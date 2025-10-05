from django.db import models

class AsteroidGeneralData(models.Model):
    link = models.URLField()
    asteroid_id = models.CharField(max_length=100)
    neo_reference_id = models.CharField(max_length=100)
    name = models.CharField(max_length=255)
    nasa_jpl_url = models.URLField()
    absolute_magnitude_h = models.FloatField()

    diameter_min = models.FloatField()
    diameter_max = models.FloatField()

    hazardous = models.BooleanField(default=False)
    is_sentry_object = models.BooleanField(default=False)

    close_approach_date = models.BigIntegerField()  # epoch timestamp
    velocity_kilometers_per_second = models.FloatField()
    miss_distance_astronomical = models.FloatField()
    orbiting_body = models.CharField(max_length=50)

    def __str__(self):
        return f"{self.name} ({self.asteroid_id})"



from django.db import models


class OrbitalData(models.Model):
    asteroid_id = models.CharField(max_length=100)
    neo_reference_id = models.CharField(max_length=100)

    orbit_id = models.CharField(max_length=50)
    orbit_determination_date = models.DateTimeField()
    first_observation_date = models.DateField()
    last_observation_date = models.DateField()

    data_arc_in_days = models.IntegerField(null=True, blank=True)
    observations_used = models.IntegerField(null=True, blank=True)

    minimum_orbit_intersection = models.FloatField(null=True, blank=True)
    jupiter_tisserand_invariant = models.FloatField(null=True, blank=True)
    epoch_osculation = models.FloatField(null=True, blank=True)
    eccentricity = models.FloatField(null=True, blank=True)
    semi_major_axis = models.FloatField(null=True, blank=True)
    inclination = models.FloatField(null=True, blank=True)
    ascending_node_longitude = models.FloatField(null=True, blank=True)
    orbital_period = models.FloatField(null=True, blank=True)
    perihelion_distance = models.FloatField(null=True, blank=True)
    perihelion_argument = models.FloatField(null=True, blank=True)
    aphelion_distance = models.FloatField(null=True, blank=True)
    perihelion_time = models.FloatField(null=True, blank=True)
    mean_anomaly = models.FloatField(null=True, blank=True)
    mean_motion = models.FloatField(null=True, blank=True)

    equinox = models.CharField(max_length=20)

    orbit_class_type = models.CharField(max_length=50)
    orbit_class_range = models.CharField(max_length=100)
    orbit_class_description = models.TextField()

    def __str__(self):
        return f"OrbitalData for asteroid {self.asteroid_id}"




class SentryData(models.Model):
    spkId = models.CharField(max_length=100)
    designation = models.CharField(max_length=100)
    sentryId = models.CharField(max_length=100)
    fullname = models.CharField(max_length=200)

    year_range_min = models.IntegerField(null=True, blank=True)
    year_range_max = models.IntegerField(null=True, blank=True)
    potential_impacts = models.IntegerField(null=True, blank=True)

    impact_probability = models.FloatField(null=True, blank=True)
    v_infinity = models.FloatField(null=True, blank=True)
    absolute_magnitude = models.FloatField(null=True, blank=True)
    estimated_diameter = models.FloatField(null=True, blank=True)

    palermo_scale_ave = models.FloatField(null=True, blank=True)
    palermo_scale_max = models.FloatField(null=True, blank=True)
    torino_scale = models.FloatField(null=True, blank=True)

    last_obs_jd = models.CharField(max_length=50, null=True, blank=True)
    is_active_sentry_object = models.BooleanField(default=False)

    def __str__(self):
        return f"SentryData {self.fullname} ({self.sentryId})"
