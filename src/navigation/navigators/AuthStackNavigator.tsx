import React, {lazy, Suspense} from 'react';
import {createNativeStackNavigator} from '@react-navigation/native-stack';
import ROUTES from '@navigation/routes/ROUTES';

const LoginScreen = lazy(() => import('../../screens/LoginScreen'));
const SignUpScreen = lazy(() => import('../../screens/SignUpScreen'));

const AuthStackNavigator = () => {
  const Stack = createNativeStackNavigator();

  return (
    <Suspense fallback={null}>
      <Stack.Navigator screenOptions={{headerShown: false}}>
        <Stack.Screen name={ROUTES.LOGIN} component={LoginScreen} />
        <Stack.Screen name={ROUTES.SIGNUP} component={SignUpScreen} />
      </Stack.Navigator>
    </Suspense>
  );
};

export default AuthStackNavigator;
