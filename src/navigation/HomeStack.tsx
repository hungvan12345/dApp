import React from "react";
import ProfileScreen from "../screens/profile";
import HeaderBack from "../components/Header/HeaderBack";
import {createStackNavigator} from "@react-navigation/stack";
import LeaderBoardScreen from "../screens/airdrop/components/LeaderBoard";
import WebViewScreen from "../screens/webview";
import {HOME_ROUTES, HomeStackParamList} from "./routes";

const Stack = createStackNavigator<HomeStackParamList>();

export default function HomeStack() {
  return (
    <Stack.Navigator
      screenOptions={() => ({
        headerShown: false,
        headerTitleAlign: "center",
        headerTransparent: true,
      })}>
      <Stack.Screen
        name={HOME_ROUTES.PROFILE}
        component={ProfileScreen}
        options={() => ({
          headerShown: true,
          headerLeft: () => <HeaderBack />,
          headerTitleAlign: "left",
          headerTitleStyle: {color: "white"},
          title: "",
        })}
      />
      <Stack.Screen
        name={HOME_ROUTES.LEADER_BOARD}
        component={LeaderBoardScreen}
        options={() => ({
          headerShown: true,
          headerLeft: () => <HeaderBack />,
          headerTitleAlign: "left",
          headerTitleStyle: {color: "white"},
          title: "",
        })}
      />
      <Stack.Screen
        name={HOME_ROUTES.WEBVIEW}
        component={WebViewScreen}
        options={() => ({
          headerShown: true,
          headerLeft: () => <HeaderBack />,
          headerTitleAlign: "left",
          headerTintColor: "#fff",
          title: "",
        })}
      />
    </Stack.Navigator>
  );
}
