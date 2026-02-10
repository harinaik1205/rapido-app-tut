/* eslint-disable react-native/no-inline-styles */
import {View} from 'react-native';
import React from 'react';
import MapView, {Marker, Polyline} from 'react-native-maps';

const MapViewComponent = () => {
  return (
    // eslint-disable-next-line react-native/no-inline-styles
    <View style={{flex: 1}}>
      <MapView
        initialRegion={{
          latitude: 17.445618177474007,
          longitude: 78.3799511234611,
          latitudeDelta: 0.01,
          longitudeDelta: 0.01,
        }}
        style={{flex: 1, height: '100%'}}
        className="w-full h-full">
        <Marker
          coordinate={{
            latitude: 17.4455311,
            longitude: 78.3799589,
          }}
          title="current location"
        />

        <Polyline
          coordinates={[
            {latitude: 17.445618177474007, longitude: 78.3799511234611},
            {latitude: 17.44542, longitude: 78.380322},
            {
              latitude: 17.445072,
              longitude: 78.380205,
            },
            {
              latitude: 17.445489,
              longitude: 78.378218,
            },
            {
              latitude: 17.445822,
              longitude: 78.378239,
            },
            {
              latitude: 17.445883,
              longitude: 78.377531,
            },
            {
              latitude: 17.443491,
              longitude: 78.377359,
            },
          ]}
          strokeColor="#000" // fallback for when `strokeColors` is not supported by the map-provider
          strokeColors={[
            '#7F0000',
            '#00000000', // no color, creates a "long" gradient between the previous and next coordinate
            '#B24112',
            '#E5845C',
            '#238C23',
            '#7F0000',
          ]}
          strokeWidth={6}
        />
      </MapView>
    </View>
  );
};

export default MapViewComponent;
