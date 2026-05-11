class LocationSmoother {
  double? _lat;
  double? _lng;
  double _latVariance = 1.0;
  double _lngVariance = 1.0;

  ({double lat, double lng}) smooth(
    double lat,
    double lng, {
    double accuracyMeters = 35,
  }) {
    final accuracy = accuracyMeters > 0 ? accuracyMeters : 35.0;
    final measurementNoise = accuracy * accuracy;
    const processNoise = 0.000001;

    final latResult = _kalmanStep(
      _lat,
      _latVariance,
      lat.toDouble(),
      measurementNoise,
      processNoise,
    );
    _lat = latResult.value;
    _latVariance = latResult.variance;

    final lngResult = _kalmanStep(
      _lng,
      _lngVariance,
      lng.toDouble(),
      measurementNoise,
      processNoise,
    );
    _lng = lngResult.value;
    _lngVariance = lngResult.variance;

    return (lat: _lat!, lng: _lng!);
  }

  void reset() {
    _lat = null;
    _lng = null;
    _latVariance = 1.0;
    _lngVariance = 1.0;
  }

  ({double value, double variance}) _kalmanStep(
    double? estimate,
    double estimateVariance,
    double measurement,
    double measurementNoise,
    double processNoise,
  ) {
    if (estimate == null) {
      return (value: measurement, variance: measurementNoise);
    }

    final predictedVariance = estimateVariance + processNoise;
    final gain = predictedVariance / (predictedVariance + measurementNoise);
    final value = estimate + gain * (measurement - estimate);
    final variance = (1 - gain) * predictedVariance;
    return (value: value, variance: variance);
  }
}
