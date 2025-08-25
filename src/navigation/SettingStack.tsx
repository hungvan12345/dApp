import React from "react";
import SettingScreen from "../screens/setting";
import { createStackNavigator } from "@react-navigation/stack";
import { SETTING_ROUTES, SettingStackParamList } from "./routes";
import TermsAndPolicyScreen from "../screens/setting/TermsAndPolicy";
import ActivitiesScreen from "../screens/setting/ActivitiesScreen";
import HeaderBack from "../components/Header/HeaderBack";
import SelectLanguageScreen from "../screens/setting/SelectLanguage";

const Stack = createStackNavigator<SettingStackParamList>();

const SettingStack = () => {
  return (
    <Stack.Navigator
      screenOptions={{
        headerShown: true,
        headerTitleAlign: "left",
        headerTitleStyle: { color: "white" },
        headerTransparent: true,
        animation: "none",
        headerLeft: () => <HeaderBack />,
        title: "",
      }}
    >
      <Stack.Screen name={SETTING_ROUTES.SETTING} component={SettingScreen} />
      <Stack.Screen name={SETTING_ROUTES.TERMS_POLICY} component={TermsAndPolicyScreen} />
      <Stack.Screen name={SETTING_ROUTES.LANGUAGES} component={SelectLanguageScreen} />
      <Stack.Screen name={SETTING_ROUTES.ACTIVITIES} component={ActivitiesScreen} />
    </Stack.Navigator>
  );
};


export default SettingStack;
