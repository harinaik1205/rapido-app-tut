import {FlatList, Image, StyleSheet, Text, View} from 'react-native';
import React, {useMemo, useRef, useState} from 'react';
import MapViewComponent from '@components/MapViewComponent';
import BottomSheet, {BottomSheetScrollView} from '@gorhom/bottom-sheet';
import SearchBar from '@components/SearchBar';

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

const exploreOptions = [
  {
    title: 'Parcel',
    icon: 'https://cdn-icons-png.flaticon.com/128/2420/2420464.png',
  },
  {
    title: 'Auto',
    icon: 'https://cdn-icons-png.flaticon.com/128/1048/1048339.png',
  },
  {
    title: 'Cab Non Ac',
    icon: 'https://cdn-icons-png.flaticon.com/128/1048/1048339.png',
  },
  {
    title: 'Auto Seat Share',
    icon: 'https://cdn-icons-png.flaticon.com/128/1048/1048339.png',
  },
];

const HomeScreen = () => {
  const [searchQuery, setSearchQuery] = useState('');

  const bottomSheetRef = useRef<BottomSheet>(null);
  const snapPoints = useMemo(() => ['50%', '100%'], []);
  return (
    <View style={styles.container}>
      <MapViewComponent />
      <BottomSheet
        ref={bottomSheetRef}
        index={1}
        snapPoints={snapPoints}
        enablePanDownToClose={false}
        backgroundStyle={{
          backgroundColor: '#fff',
          borderTopLeftRadius: 20,
          borderTopRightRadius: 20,
        }}
        handleIndicatorStyle={{
          backgroundColor: '#d1d5db',
        }}>
        <BottomSheetScrollView>
          <View>
            <View className="w-10 h-10 rounded-full bg-white items-center justify-center shadow"></View>
            <View className="flex-1 ml-3">
              <SearchBar value={searchQuery} onChangeText={setSearchQuery} />
            </View>
          </View>

          <View className="mt-4">
            {recentPlaces.map((item, idx) => (
              <View key={idx} className="px-4 py-3 border-b border-gray-200">
                <View className="flex-1 ml-3">
                  <Text className="text-gray-900 font-semibold">
                    {item.title}
                  </Text>
                  <Text className="text-gray-500 text-sm">{item.subtitle}</Text>
                </View>
              </View>
            ))}
          </View>

          {/* explore options */}

          <View className="mt-5 px-4">
            <View className="flex-row justify-between items-center">
              <Text className="text-base font-semibold">Explore</Text>
              <Text className="text-blue-500">View All</Text>
            </View>

            <FlatList
              data={exploreOptions}
              keyExtractor={item => item.title}
              horizontal
              showsHorizontalScrollIndicator={false}
              renderItem={({item}) => (
                <View className="mr-4 mt-3">
                  <View className="w-20 h-20 rounded-xl bg-gray-100 items-center justify-center">
                    <Image
                      source={{uri: item.icon}}
                      className="w-12 h-12"
                      resizeMode="contain"
                    />
                  </View>
                  <Text className="text-center text-xs mt-1">{item.title}</Text>
                </View>
              )}
              contentContainerStyle={{
                paddingBottom: 50,
              }}
            />
          </View>

          <View className="mt-6 px-4 items-center">
            <Text className="text-2xl font-semibold text-gray-4000">
              #goRapido
            </Text>
            <Text className="mt-1">In made for India</Text>
            <Text className="mt-1">Crafted in Bengaluru</Text>
          </View>
        </BottomSheetScrollView>
      </BottomSheet>
    </View>
  );
};

export default HomeScreen;

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
});
