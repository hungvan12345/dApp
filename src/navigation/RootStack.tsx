import React, {useEffect} from 'react';
import {createNativeStackNavigator} from '@react-navigation/native-stack';
import MainTabs from './MainTabs';
import AuthStack from './AuthStack';
import {loadToken, getToken} from '../services/tokenManager';
import {useAppDispatch} from '../hooks/useAppDispatch';
import {setIsLoggedIn, setMe} from '../store/slices/authSlice';
import {useAppSelector} from '../hooks/useAppSelector';
import {RootState} from '../store';
import HomeStack from './HomeStack';
import {ActivityIndicator} from 'react-native';
import {useLazyGetMeQuery} from '../services/auth.api';

const Stack = createNativeStackNavigator();

export default function RootStack() {
  // const {isLoggedIn} = useAppSelector((state: RootState) => state.auth);
  let isLoggedIn = true;
  const dispatch = useAppDispatch();
  const [getMe] = useLazyGetMeQuery();

  useEffect(() => {
    const init = async () => {
      await loadToken();
      const token = getToken();
      if (token) {
        dispatch(setIsLoggedIn(true));
      } else {
        dispatch(setIsLoggedIn(false));
      }
    };
    init();
  }, [dispatch, getMe]);

  useEffect(() => {
    const fetchUserData = async () => {
      const token = getToken();
      if (token) {
        const {data} = await getMe().unwrap();
        dispatch(setMe(data));
      }
    };

    if (isLoggedIn) {
      fetchUserData();
    }
  }, [dispatch, getMe, isLoggedIn]);

  if (isLoggedIn === null) {
    return <ActivityIndicator size={'small'} color={'#fff'} />;
  }

  return (
    <Stack.Navigator
      key={isLoggedIn ? 'app' : 'auth'}
      screenOptions={
        {
          // animation: Platform.OS === "android" ? "fade" : "none",
        }
      }>
      {isLoggedIn ? (
        <>
          <Stack.Screen
            name="MainTabs"
            component={MainTabs}
            options={
              {
                // title: "",
                headerShown: false,
                // header: () => <Header />,
                // headerTintColor: "#fff",
              }
            }
          />
          {/* <Stack.Screen
          name="SettingStack"
          component={SettingStack}
          options={{
            title: "",
            headerShown: false,
            headerTintColor: "#fff",
          }}
        /> */}
          {/* <Stack.Screen
          name="HomeStack"
          component={HomeStack}
          options={{
            // title: "",
            // headerShown: false,
            // headerTintColor: "#fff",
          }}
        /> */}
        </>
      ) : (
        <Stack.Screen
          name="AuthStack"
          options={{
            headerShown: false,
          }}
          component={AuthStack}
        />
      )}
    </Stack.Navigator>
  );
}
