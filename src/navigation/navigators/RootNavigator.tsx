import React from 'react';

import {createNativeStackNavigator} from '@react-navigation/native-stack';
import {NavigationContainer, NavigationState} from '@react-navigation/native';
import AuthStackNavigator from './AuthStackNavigator';
import HomeScreen from '@screens/HomeScreen';
import ROUTES from '@navigation/routes/ROUTES';
import SearchScreen from '@screens/SearchScreen';
import SelectRideScreen from '@screens/SelectRideScreen';
import {
  navigationRef,
  parseAndLogRoute,
  setIsNavigationReady,
} from '@navigation/Navigation';
import Logger from '@utils/logger';
import {GestureHandlerRootView} from 'react-native-gesture-handler';

const RootNavigator = () => {
  const Stack = createNativeStackNavigator();
  const isAuthenticated = true;

  const handleStateChange = (state: NavigationState | undefined) => {
    Logger.info('Navigation state changed', {state, isAuthenticated});
    parseAndLogRoute(state);
  };

  return (
    <GestureHandlerRootView style={{flex: 1}}>
      <NavigationContainer
        ref={navigationRef}
        onReady={setIsNavigationReady}
        onStateChange={handleStateChange}>
        <Stack.Navigator screenOptions={{headerShown: false}}>
          {isAuthenticated ? (
            <>
              <Stack.Screen name={ROUTES.HOME} component={HomeScreen} />
              <Stack.Screen name={ROUTES.SEARCH} component={SearchScreen} />
              <Stack.Screen
                name={ROUTES.SELECT_RIDE}
                component={SelectRideScreen}
              />
            </>
          ) : (
            <>
              <Stack.Screen name={ROUTES.ROOT} component={AuthStackNavigator} />
            </>
          )}
        </Stack.Navigator>
      </NavigationContainer>
    </GestureHandlerRootView>
  );
};

export default RootNavigator;
