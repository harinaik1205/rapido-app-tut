import {NativeStackScreenProps} from '@react-navigation/native-stack';
import ROUTES from './ROUTES';

export type RootStackParamsList = {
  [ROUTES.HOME]: undefined;
  [ROUTES.SIGNUP]: undefined;
  [ROUTES.LOGIN]: undefined;
  [ROUTES.SEARCH]: undefined;
  [ROUTES.RIDE_DETAILS]: {rideId: string};
  [ROUTES.SELECT_RIDE]: undefined;
  [ROUTES.RIDE_TRACKING]: undefined;
};

export type RootStackScreenProps<T extends keyof RootStackParamsList> =
  NativeStackScreenProps<RootStackParamsList, T>;
