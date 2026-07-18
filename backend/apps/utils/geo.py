"""
Haversine distance as a pure ORM annotation — no PostGIS dependency.

Rationale (see plan): PostGIS needs a different Postgres image, GDAL system
deps, and GeoDjango wiring for spatial-index/geofencing capability a
single-city pilot doesn't need yet. Expressing haversine via
django.db.models.functions keeps distance filtering/ordering at the DB level
while staying on plain Postgres, so adding PostGIS later doesn't require
ripping anything out.
"""

from django.db.models import F, FloatField, Value
from django.db.models.functions import ACos, Cos, Greatest, Least, Radians, Sin

EARTH_RADIUS_KM = 6371.0


def annotate_distance_km(queryset, lat, lng, lat_field="last_lat", lng_field="last_lng"):
    """Annotate `queryset` with `distance_km` from (lat, lng) to each row's (lat_field, lng_field)."""
    lat_rad = Radians(F(lat_field), output_field=FloatField())
    lng_rad = Radians(F(lng_field), output_field=FloatField())
    origin_lat_rad = Radians(Value(float(lat)), output_field=FloatField())
    origin_lng_rad = Radians(Value(float(lng)), output_field=FloatField())

    cos_angle = (
        Cos(origin_lat_rad) * Cos(lat_rad) * Cos(lng_rad - origin_lng_rad)
        + Sin(origin_lat_rad) * Sin(lat_rad)
    )
    # Clamp to [-1, 1] — floating point rounding can push the cosine sum
    # a hair outside that domain, which would make ACos return NaN.
    clamped = Greatest(Least(cos_angle, Value(1.0)), Value(-1.0))

    return queryset.annotate(distance_km=ACos(clamped) * EARTH_RADIUS_KM)
