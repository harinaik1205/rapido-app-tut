import {Text, View} from 'react-native';
import React, {useEffect, useRef, useState} from 'react';
import {useNavigation} from '@react-navigation/native';
import axios from 'axios';

interface LatLng {
  latitude: number;
  longitude: number;
}

interface RouteSegment {
  coordinates: LatLng[];
  color: string;
}

interface Ride {
  id: string;
  key: string;
  name: string;
  capacity: number;
  icon: string;
  price?: string;
  distance?: string;
  dropETA?: string;
  eta?: string;
}

interface TrafficSummary {
  normalKm: number;
  slowKm: number;
  jamKm: number;
  weightedMultiplier: number;
}

interface CarMarker {
  coordinate: LatLng;
  icon: string;
  key: string;
}

const GOOGLE_API_KEY = 'AIzaSyB_Lofa-avNnz6SuwhDNp0Oraw-1gNqaNU';

const SelectRideScreen = ({route}: {route: any}) => {
  const {currentLocation, dropLocation} = route?.params;
  const navigation = useNavigation();

  const mapRef = useRef(null);
  const [routeSegements, setRouteSegments] = useState<RouteSegment[]>([]);
  const [rides, setRides] = useState<Ride[]>([]);
  const [distanceKm, setDistanceKm] = useState<number>(0);
  const [durationMin, setDurationMin] = useState<number>(0);
  const [trafficSummary, setTrafficSummary] = useState<TrafficSummary | null>(
    null,
  );
  const [initialCoords, setInitialCoords] = useState<LatLng[] | null>(null);

  const pickupCoords: LatLng = {
    latitude: currentLocation.lat,
    longitude: currentLocation.lng,
  };

  const dropCoords: LatLng = {
    latitude: dropLocation.lat,
    longitude: dropLocation.lng,
  };

  const TRAFFIC_MULTIPLIERS = {
    NORMAL: 1.0,
    SLOW: 1.15,
    TRAFFIC_JAM: 1.4,
  };

  useEffect(() => {
    const fetchRoute = async () => {
      const body = {
        origin: {
          location: {
            latLng: {
              latitude: pickupCoords.latitude,
              longitude: pickupCoords.longitude,
            },
          },
        },
        destination: {
          location: {
            latLng: {
              latitude: dropCoords.latitude,
              longitude: dropCoords.longitude,
            },
          },
        },
        travelMode: 'DRIVE',
        routingPreference: 'TRAFFIC_AWARE',
        extraComputations: ['TRAFFIC_ON_POLYLINE'],
        polylineQuality: 'HIGH_QUALITY',
        polylineEncoding: 'ENCODED_POLYLINE',
      };

      try {
        // const response = await axios.post(
        //   'https://routes.googleapis.com/directions/v2:computeRoutes',
        //   body,
        //   {
        //     headers: {
        //       'Content-Type': 'application/json',
        //       'X-Goog-Api-Key': GOOGLE_API_KEY,
        //       'X-Goog-FieldMask':
        //         'routes.travelAdvisory.speedReadingIntervals, routes.legs.steps',
        //     },
        //   },
        // );

        const response = await axios.post(
          'https://routes.googleapis.com/directions/v2:computeRoutes',
          {
            origin: {
              location: {
                latLng: {
                  latitude: pickupCoords.latitude,
                  longitude: pickupCoords.longitude,
                },
              },
            },
            destination: {
              location: {
                latLng: {
                  latitude: dropCoords.latitude,
                  longitude: dropCoords.longitude,
                },
              },
            },
            travelMode: 'DRIVE',
            routingPreference: 'TRAFFIC_AWARE',
            extraComputations: ['TRAFFIC_ON_POLYLINE'],
            polylineQuality: 'HIGH_QUALITY',
            polylineEncoding: 'ENCODED_POLYLINE',
          },
          {
            headers: {
              'Content-Type': 'application/json',
              'X-Goog-Api-Key': GOOGLE_API_KEY,
              'X-Goog-FieldMask':
                'routes.legs.steps.polyline.encodedPolyline,routes.travelAdvisory.speedReadingIntervals,routes.legs.duration,routes.distanceMeters',
            },
          },
        );

        if (!response.data.routes || response.data.routes.length === 0) {
          throw new Error('No routes found.');
        }

        const routeData: any = response.data.routes[0];
        let allPoints: LatLng[] = [];
        if (
          routeData.legs &&
          routeData.legs[0].steps &&
          routeData.legs[0].steps.length
        ) {
          routeData.legs[0].steps.forEach((step: any) => {
            const enc =
              step.polyline?.encodedPolyline || step.polyline?.points || null;
            if (enc) {
              const points = decodePolyline(enc);
              allPoints = allPoints.concat(points);
            }
          });
        }

        if (allPoints.length === 0) {
          allPoints = [pickupCoords, dropCoords];
        }
        let totalKm = 0;
        for (let i = 0; i < allPoints.length - 1; i++) {
          totalKm += haversineKm(allPoints[i], allPoints[i + 1]);
        }

        let totalSec: number | null = null;
        if (routeData.legs && routeData.legs[0]) {
          const leg = routeData.legs[0];
          if (typeof leg.duration === 'number') totalSec = leg.duration;
          else if (leg.duration && typeof leg.duration.seconds === 'number')
            totalSec = leg.duration.seconds;
          else if (typeof leg.durationSeconds === 'number')
            totalSec = leg.durationMin;
          else if (leg.duration && typeof leg.duration.value === 'number')
            totalSec = leg.duration.value;
        }

        if (!totalSec) {
          const avgSpeedKmh = 30;
          totalSec = (totalKm / avgSpeedKmh) * 3600;
        }
        const totalMin = Math.round(totalSec / 60);
        const segments: RouteSegment[] = [];
        const intervals: any[] =
          routeData.travelAdvisory?.speedReadingIntervals || [];
        let startIndex = 0;
        const severityLength = {NORMAL: 0, SLOW: 0, TRAFFIC_JAM: 0, UNKNOW: 0};

        intervals.forEach(interval => {
          const endIndex = interval.endPolylinePointIndex;
          const segPoints = allPoints.slice(
            startIndex,
            Math.min(endIndex + 1, allPoints.length),
          );
          let color: string;
          switch (interval.speed) {
            case 'NORMAL':
              color = '#1e90ff';
              severityLength.NORMAL += computeSegmentKm(segPoints);
              break;
            case 'SLOW':
              color = '#FFA500';
              severityLength.SLOW += computeSegmentKm(segPoints);
              break;
            case 'TRAFFIC_JAM':
              color = '#FF0000';
              severityLength.TRAFFIC_JAM += computeSegmentKm(segPoints);
              break;
          }
          if (segPoints.length > 1) {
            segments.push({coordinates: segPoints, color});
          }
          startIndex = endIndex;
        });

        if (startIndex < allPoints.length - 1) {
          const rem = allPoints.slice(startIndex);
          if (rem.length > 1) {
            segments.push({coordinates: rem, color: '#1e90ff'});
          }
        }

        if (segments.length === 0) {
          segments.push({coordinates: allPoints, color: '#1e90ff'});
        }

        setRouteSegments(segments);
        setInitialCoords(
          allPoints.length > 0 ? allPoints : [pickupCoords, dropCoords],
        );
        setDistanceKm(Number(totalKm.toFixed(2)));
        setDurationMin(totalMin);

        const totalLen =
          (severityLength.NORMAL || 0) +
            (severityLength.SLOW || 0) +
            (severityLength.TRAFFIC_JAM || 0) +
            (severityLength.UNKNOW || 0) || totalKm;

        const weightedMulitplier =
          ((severityLength.NORMAL || 0) * TRAFFIC_MULTIPLIERS.NORMAL +
            (severityLength.SLOW || 0) * TRAFFIC_MULTIPLIERS.SLOW +
            (severityLength.TRAFFIC_JAM || 0) +
            TRAFFIC_MULTIPLIERS.TRAFFIC_JAM +
            (severityLength.UNKNOW || 0) +
            TRAFFIC_MULTIPLIERS.NORMAL) /
          (totalLen || 1);

        setTrafficSummary({
          normalKm: Number((severityLength.NORMAL || 0).toFixed(2)),
          slowKm: Number((severityLength.SLOW || 0).toFixed(2)),
          jamKm: Number((severityLength.TRAFFIC_JAM || 0).toFixed(2)),
          weightedMultiplier: Number(weightedMulitplier.toFixed(2)),
        });

        const baseFixed: Record<string, number> = {
          auto: 20,
          cab_non_ac: 30,
          cab_ac: 40,
          cab_premium: 60,
        };

        const baseRatesPerKm: Record<string, number> = {
          auto: 12,
          cab_non_ac: 18,
          cab_ac: 22,
          cab_premium: 35,
        };

        const computedRides: Ride[] = [
          {
            id: '1',
            key: 'auto',
            name: 'Auto',
            capacity: 3,
            icon: 'https://cdn-icons-png.flaticon.com/128/1048/1048339.png',
          },
          {
            id: '2',
            key: 'cab_non_ac',
            name: 'Cab Non Ac',
            capacity: 4,
            icon: 'https://cdn-icons-png.flaticon.com/128/1048/1048339.png',
          },
          {
            id: '3',
            key: 'cab_ac',
            name: 'Cab Ac',
            capacity: 4,
            icon: 'https://cdn-icons-png.flaticon.com/128/1048/1048339.png',
          },
          {
            id: '4',
            key: 'cab_premium',
            name: 'Cab Premium',
            capacity: 4,
            icon: 'https://cdn-icons-png.flaticon.com/128/1048/1048339.png',
          },
        ].map(r => {
          const fareRaw =
            baseFixed[r.key] +
            totalKm * (baseRatesPerKm[r.key] || 20) * weightedMulitplier;

          const fare = Math.max(Math.round(fareRaw), baseFixed[r.key] + 10);
          const etaToPickup = Math.max(1, Math.round(totalMin / 6));

          return {
            ...r,
            price: `${fare}`,
            distance: `${totalKm.toFixed(2)} km`,
            dropETA: `Drop in ${totalMin} min`,
            eta: `${etaToPickup} min away`,
          };
        });

        setRides(computedRides);
      } catch (err) {
        console.log('Error fethcing route', err);
        setRouteSegments([
          {coordinates: [pickupCoords, dropCoords], color: '#1E90FF'},
        ]);
        setInitialCoords([pickupCoords, dropCoords]);
        const fallbackKm = Math.max(
          0,
          1,
          haversineKm(pickupCoords, dropCoords),
        );

        setDistanceKm(Number(fallbackKm.toFixed(2)));
        setDurationMin(Math.round(fallbackKm / 30) * 60);
      }
    };
    fetchRoute();
  }, [
    pickupCoords.latitude,
    pickupCoords.longitude,
    dropCoords.latitude,
    dropCoords.longitude,
  ]);

  console.log('DATA', rides);
  function computeSegmentKm(segPoints: LatLng[]): number {
    let s = 0;
    for (let i = 0; i < segPoints.length - 1; i++) {
      s += haversineKm(segPoints[i], segPoints[i + 1]);
    }
    return s;
  }

  function haversineKm(a: LatLng, b: LatLng): number {
    const toRad = (x: number) => (x * Math.PI) / 100;
    const R = 6371;
    const dLat = toRad(b.latitude - a.latitude);
    const dLon = toRad(b.longitude - a.longitude);
    const lat1 = toRad(a.latitude);
    const lat2 = toRad(b.latitude);
    const sinDLat = Math.sin(dLat / 2);
    const sinDLon = Math.sin(dLon / 2);
    const aa =
      sinDLat * sinDLat + sinDLon * sinDLon + Math.cos(lat1) * Math.cos(lat2);
    const c = 2 * Math.atan2(Math.sqrt(aa), Math.sqrt(1 - aa));
    return R * c;
  }

  function decodePolyline(encoded: string): LatLng[] {
    let index = 0,
      lat = 0,
      lng = 0;
    const poly: LatLng[] = [];
    while (index < encoded.length) {
      let shift = 0,
        result = 0;
      let byte: number;
      do {
        byte = encoded.charCodeAt(index++) - 63;
        result |= (byte & 0x1f) << shift;
        shift += 5;
      } while (byte >= 0x20);
      let dlat = (result & 1) !== 0 ? ~(result >> 1) : result >> 1;
      lat += dlat;
      shift = 0;
      result = 0;
      do {
        byte = encoded.charCodeAt(index++) - 63;
        result |= (byte & 0x1f) << shift;
        shift += 5;
      } while (byte >= 0x20);
      let dlng = (result & 1) !== 0 ? ~(result >> 1) : result >> 1;
      lng += dlng;
      poly.push({latitude: lat * 1e-5, longitude: lng * 1e-5});
    }
    return poly;
  }

  return (
    <View>
      <Text>SelectRide</Text>
    </View>
  );
};

export default SelectRideScreen;
