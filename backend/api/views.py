from rest_framework.views import APIView
from rest_framework.response import Response
from .models import AsteroidGeneralData, OrbitalData, SentryData
from .serializers import (
    AsteroidGeneralDataSerializer,
    OrbitalDataSerializer,
    SentryDataSerializer,
)
from datetime import datetime, timedelta, timezone
from collections import defaultdict

class AsteroidsByDateView(APIView):
    def get(self, request, *args, **kwargs):
        start_date_str = request.query_params.get('start_date')
        end_date_str = request.query_params.get('end_date')

        if not start_date_str or not end_date_str:
            return Response({"error": "Please provide start_date and end_date in YYYY-MM-DD format"}, status=400)

        try:
            start_dt = datetime.strptime(start_date_str, "%Y-%m-%d").replace(tzinfo=timezone.utc)
            end_dt = datetime.strptime(end_date_str, "%Y-%m-%d").replace(tzinfo=timezone.utc) + timedelta(days=1)

            start_timestamp = int(start_dt.timestamp() * 1000)
            end_timestamp = int(end_dt.timestamp() * 1000)
        except ValueError:
            return Response({"error": "Dates must be in YYYY-MM-DD format"}, status=400)

        asteroids_qs = AsteroidGeneralData.objects.filter(
            close_approach_date__gte=start_timestamp,
            close_approach_date__lt=end_timestamp
        ).order_by('close_approach_date')

        if not asteroids_qs.exists():
            return Response([], status=200)

        asteroid_ids = list(asteroids_qs.values_list('asteroid_id', flat=True))

        orbital_qs = OrbitalData.objects.filter(asteroid_id__in=asteroid_ids)
        orbital_serialized = OrbitalDataSerializer(orbital_qs, many=True).data

        sentry_qs = SentryData.objects.filter(spkId__in=asteroid_ids)
        sentry_serialized = SentryDataSerializer(sentry_qs, many=True).data

        orbital_map = defaultdict(list)
        for o in orbital_serialized:
            key = o.get('asteroid_id')
            orbital_map[key].append(o)

        sentry_map = defaultdict(list)
        for s in sentry_serialized:
            key = s.get('spkId')
            sentry_map[key].append(s)

        asteroid_serialized = AsteroidGeneralDataSerializer(asteroids_qs, many=True).data
        result = []
        for agd in asteroid_serialized:
            aid = agd.get('asteroid_id')
            agd['orbital_data'] = orbital_map.get(aid) if orbital_map.get(aid) else None
            agd['sentry_data'] = sentry_map.get(aid) if sentry_map.get(aid) else None
            result.append(agd)

        return Response(result)
