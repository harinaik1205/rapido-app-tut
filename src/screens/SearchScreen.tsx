import {
  FlatList,
  PermissionsAndroid,
  Platform,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import React, {useEffect, useState} from 'react';
import {useNavigation} from '@react-navigation/native';
import {NativeStackNavigationProp} from '@react-navigation/native-stack';
import Geolocation from '@react-native-community/geolocation';
import {SafeAreaView} from 'react-native-safe-area-context';
import Feather from '@react-native-vector-icons/feather';
import axios from 'axios';
import ROUTES from '@navigation/routes/ROUTES';

type RootStackParamList = {
  Select: {
    currentLocation: {lat: Number; lng: Number};
    dropLocation: {lat: Number; lng: Number};
  };
};

interface Place {
  title: string;
  subtitle: string;
  placeId?: string;
}

const GOOGLE_API_KEY = 'AIzaSyB_Lofa-avNnz6SuwhDNp0Oraw-1gNqaNU';

const recentPlaces = [
  {
    title: 'TVS - Suryapratap Automibiles, Thanisandra',
    subtitle:
      'TVS - Suryapratap Automibiles, Thanisandra main road, adjacent to A2B Restaurant',
  },
  {
    title: 'Maruthi Layout, Dasarahalli, Bengaluru',
    subtitle: 'Maruthi Layout, Dasarahalli, Bengaluru, Karnatka, India',
  },
  {
    title: 'Zinc unisex Salon, Balaji Layout, Bhuvaneshwari Nagar',
    subtitle:
      'Zinc unisex Salon, Balaji Layout, Bhuvaneshwari Nagar, Bengaluru, Karnatka, India',
  },
];

const SearchScreen = () => {
  const navigation =
    useNavigation<NativeStackNavigationProp<RootStackParamList>>();

  const [dropLocation, setDropLocation] = useState('');
  const [suggestions, setSuggestions] = useState([]);
  const [pickupLocation, setPickupLocation] = useState<{
    lat: Number;
    lng: Number;
  } | null>(null);

  const [dropCoords, setDropCoords] = useState<{
    lat: Number;
    lng: Number;
  } | null>(null);

  useEffect(() => {
    const requestLocationPermission = async () => {
      if (Platform.OS === 'android') {
        const granted = await PermissionsAndroid.request(
          PermissionsAndroid.PERMISSIONS.ACCESS_FINE_LOCATION,
        );
        if (granted === PermissionsAndroid.RESULTS.GRANTED) {
          getCurrentLocation();
        } else {
          console.log('Location Permission denied.');
        }
      } else {
        getCurrentLocation();
      }
    };
    requestLocationPermission();
  }, []);

  useEffect(() => {
    console.log('dropCoords', dropCoords, pickupLocation);
    if (pickupLocation && dropCoords) {
      navigation.navigate(ROUTES.SELECT_RIDE, {
        currentLocation: pickupLocation,
        dropLocation: dropCoords,
      });
    }
  }, [pickupLocation, dropCoords, navigation]);

  const getCurrentLocation = async () => {
    Geolocation.getCurrentPosition(
      position => {
        console.log('position', position);
        setPickupLocation({
          lat: position.coords.latitude,
          lng: position.coords.longitude,
        });
      },
      error => {
        console.log('getCurrentLocation Error: ', error);
      },
      {enableHighAccuracy: true, timeout: 15000, maximumAge: 10000},
    );
  };

  const fetchPlaces = async (text: string) => {
    if (!text.trim()) {
      setSuggestions([]);
      return;
    }
    try {
      const res = await axios.get(
        `https://maps.googleapis.com/maps/api/place/autocomplete/json?input=${encodeURIComponent(
          text,
        )}&key=${GOOGLE_API_KEY}&components=country:in`,
      );

      console.log(res.data);
      if (res.data.predictions) {
        const places = res.data.predictions.map((p: any) => ({
          title: p.strctured_formatting.main_text,
          subtitle: p.structured_formatting.seconday_text,
          placeId: p.place_id,
        }));

        setSuggestions(places);
      }
    } catch (error) {
      console.error('Error While Fetching Places', error);
    }
  };

  const fetchPlaceCoordinates = async (placeId: string) => {
    try {
      const res = await axios.get(
        `https://maps.googleapis.com/maps/api/place/details/json?place_id=${placeId}&key=${GOOGLE_API_KEY}`,
      );
      const loc = res.data.result.geometry.location;
      setDropCoords({
        lat: loc.lat || 17.44215851898946,
        lng: loc.lng || 78.37716153695497,
      });
    } catch (error) {
      console.error('Error while fetching place coordinates: ', error);
    }
  };

  const renderPlace = ({item}: {item: Place}) => {
    return (
      <TouchableOpacity
        onPress={() => {
          setDropLocation(item.title);
          setDropCoords({
            lat: 17.44215851898946,
            lng: 78.37716153695497,
          });
          setSuggestions([]);
          if (item.placeId) {
            fetchPlaceCoordinates(item.placeId);
          }
        }}
        className="flex-row items-center px-4 py-3 box-border border-gray-200">
        <Feather
          style={{marginTop: 2}}
          name="clock"
          size={20}
          color={'#6b7288'}
        />
        <View className="flex-1 ml-3">
          <Text className="text-gray-900 font-medium">{item.title}</Text>
          <Text className="text-gray-500 text-sm">{item.subtitle}</Text>
        </View>
      </TouchableOpacity>
    );
  };

  console.log(pickupLocation, dropCoords);
  return (
    <SafeAreaView className="flex-1 bg-white">
      <View className="px-4">
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Feather name="arrow-left" size={24} color={'black'} />
        </TouchableOpacity>
      </View>

      <View className="bg-gray-100 rounded-xl mx-4 mt-3 p-4">
        <View className="flex-row items-center mb-3">
          <Feather name="circle" size={16} color={'green'} />
          <Text className="ml-3 text-gray-900 font-medium">
            Your Pickup Location
          </Text>
        </View>
        <View className="flex-row items-center">
          <Feather name="circle" size={16} color={'orange'} />
          <TextInput
            className="ml-3 flex-1 text-gray-900"
            placeholder="Drop Location"
            placeholderTextColor={'#9ca3af'}
            value={dropLocation}
            onChangeText={text => {
              setDropLocation(text);
              fetchPlaces(text);
            }}
          />
        </View>
      </View>

      <View className="flex-row justify-between mx-4 mt-3">
        <TouchableOpacity className="flex-row items-center border border-gray-300 rounded-full px-4 py-2">
          <Feather name="map-pin" size={18} color={'black'} />
          <Text className="ml-2 text-black">Select from map</Text>
        </TouchableOpacity>
        <TouchableOpacity className="flex-row items-center border border-gray-300 rounded-full px-4 py-2">
          <Feather name="map-pin" size={18} color={'black'} />
          <Text className="ml-2 text-black">Add Stop</Text>
        </TouchableOpacity>
      </View>

      <Text className="text-gray-500 mt-5 px-4">Drop Suggestions</Text>
      <FlatList
        data={suggestions.length > 0 ? suggestions : recentPlaces}
        keyExtractor={item => item.title}
        renderItem={renderPlace}
        showsVerticalScrollIndicator={false}
      />
    </SafeAreaView>
  );
};

export default SearchScreen;
