from rest_framework import serializers
from .models import AsteroidGeneralData, OrbitalData, SentryData

class CommaSeparatedFloatField(serializers.FloatField):
    def to_internal_value(self, data):
        if isinstance(data, str):
            data = data.replace(",", ".")
        return super().to_internal_value(data)

    def to_representation(self, value):
        if isinstance(value, str):
            value = value.replace(",", ".")
            try:
                value = float(value)
            except ValueError:
                return None
        return super().to_representation(value)


class AsteroidGeneralDataSerializer(serializers.ModelSerializer):
    absolute_magnitude_h = CommaSeparatedFloatField()
    diameter_min = CommaSeparatedFloatField()
    diameter_max = CommaSeparatedFloatField()
    velocity_kilometers_per_second = CommaSeparatedFloatField()
    miss_distance_astronomical = CommaSeparatedFloatField()

    class Meta:
        model = AsteroidGeneralData
        fields = "__all__"

class OrbitalDataSerializer(serializers.ModelSerializer):
    class Meta:
        model = OrbitalData
        fields = "__all__"


class SentryDataSerializer(serializers.ModelSerializer):
    class Meta:
        model = SentryData
        fields = "__all__"
