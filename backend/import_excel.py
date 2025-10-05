import os
import django


os.environ.setdefault("DJANGO_SETTINGS_MODULE", "backend.settings")
django.setup()

import pandas as pd
from django.utils.dateparse import parse_date, parse_datetime
from api.models import AsteroidGeneralData, OrbitalData, SentryData

# ----------------------------
# 1. Завантаження AsteroidGeneralData
# ----------------------------
asteroid_df = pd.read_excel(r"excel data\asteroid_general_data.xlsx")

for _, row in asteroid_df.iterrows():
    AsteroidGeneralData.objects.update_or_create(
        asteroid_id=row["id"],
        defaults={
            "link": row.get("link"),
            "neo_reference_id": row.get("neo_reference_id"),
            "name": row.get("name"),
            "nasa_jpl_url": row.get("nasa_jpl_url"),
            "absolute_magnitude_h": float(row["absolute_magnitude_h"]) if row.get("absolute_magnitude_h") else None,
            "diameter_min": float(row["diameter_min"]) if row.get("diameter_min") else None,
            "diameter_max": float(row["diameter_max"]) if row.get("diameter_max") else None,
            "hazardous": row.get("hazardous") in ["True", "true", True],
            "is_sentry_object": row.get("is_sentry_object") in ["True", "true", True],
            "close_approach_date": int(row["close_approach_date"]) if row.get("close_approach_date") else None,
            "velocity_kilometers_per_second": float(row["velocity_kilometers_per_second"]) if row.get("velocity_kilometers_per_second") else None,
            "miss_distance_astronomical": float(row["miss_distance_astronomical"]) if row.get("miss_distance_astronomical") else None,
            "orbiting_body": row.get("orbiting_body"),
        }
    )

# ----------------------------
# 2. Завантаження OrbitalData
# ----------------------------
orbital_df = pd.read_excel(r"excel data\orbital_data.xlsx")

for _, row in orbital_df.iterrows():
    OrbitalData.objects.update_or_create(
        asteroid_id=row["asteroid_id"],
        defaults={
            "neo_reference_id": row.get("neo_reference_id"),
            "orbit_id": row.get("orbit_id"),
            "orbit_determination_date": parse_datetime(row.get("orbit_determination_date")),
            "first_observation_date": parse_date(row.get("first_observation_date")),
            "last_observation_date": parse_date(row.get("last_observation_date")),
            "data_arc_in_days": int(row["data_arc_in_days"]) if row.get("data_arc_in_days") else None,
            "observations_used": int(row["observations_used"]) if row.get("observations_used") else None,
            "minimum_orbit_intersection": float(row["minimum_orbit_intersection"]) if row.get("minimum_orbit_intersection") else None,
            "jupiter_tisserand_invariant": float(row["jupiter_tisserand_invariant"]) if row.get("jupiter_tisserand_invariant") else None,
            "epoch_osculation": float(row["epoch_osculation"]) if row.get("epoch_osculation") else None,
            "eccentricity": float(row["eccentricity"]) if row.get("eccentricity") else None,
            "semi_major_axis": float(row["semi_major_axis"]) if row.get("semi_major_axis") else None,
            "inclination": float(row["inclination"]) if row.get("inclination") else None,
            "ascending_node_longitude": float(row["ascending_node_longitude"]) if row.get("ascending_node_longitude") else None,
            "orbital_period": float(row["orbital_period"]) if row.get("orbital_period") else None,
            "perihelion_distance": float(row["perihelion_distance"]) if row.get("perihelion_distance") else None,
            "perihelion_argument": float(row["perihelion_argument"]) if row.get("perihelion_argument") else None,
            "aphelion_distance": float(row["aphelion_distance"]) if row.get("aphelion_distance") else None,
            "perihelion_time": float(row["perihelion_time"]) if row.get("perihelion_time") else None,
            "mean_anomaly": float(row["mean_anomaly"]) if row.get("mean_anomaly") else None,
            "mean_motion": float(row["mean_motion"]) if row.get("mean_motion") else None,
            "equinox": row.get("equinox"),
            "orbit_class_type": row.get("orbit_class_type"),
            "orbit_class_range": row.get("orbit_class_range"),
            "orbit_class_description": row.get("orbit_class_description"),
        }
    )

# ----------------------------
# 3. Завантаження SentryData
# ----------------------------
sentry_df = pd.read_excel(r"excel data\sentry_data.xlsx")

for _, row in sentry_df.iterrows():
    SentryData.objects.update_or_create(
        spkId=row["spkId"],
        defaults={
            "designation": row.get("designation"),
            "sentryId": row.get("sentryId"),
            "fullname": row.get("fullname"),
            "year_range_min": int(row["year_range_min"]) if row.get("year_range_min") else None,
            "year_range_max": int(row["year_range_max"]) if row.get("year_range_max") else None,
            "potential_impacts": int(row["potential_impacts"]) if row.get("potential_impacts") else None,
            "impact_probability": float(row["impact_probability"]) if row.get("impact_probability") else None,
            "v_infinity": float(row["v_infinity"]) if row.get("v_infinity") else None,
            "absolute_magnitude": float(row["absolute_magnitude"]) if row.get("absolute_magnitude") else None,
            "estimated_diameter": float(row["estimated_diameter"]) if row.get("estimated_diameter") else None,
            "palermo_scale_ave": float(row["palermo_scale_ave"]) if row.get("palermo_scale_ave") else None,
            "palermo_scale_max": float(row["palermo_scale_max"]) if row.get("palermo_scale_max") else None,
            "torino_scale": float(row["torino_scale"]) if row.get("torino_scale") else None,
            "last_obs_jd": row.get("last_obs_jd"),
            "is_active_sentry_object": row.get("is_active_sentry_object") in ["True", "true", True],
        }
    )

print("Імпорт завершено!")
