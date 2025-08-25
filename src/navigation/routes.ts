export const AUTH_ROUTES = {
  LOGIN: "Login",
  REGISTER: "Register",
} as const;
export const SETTING_ROUTES = {
  SETTING_STACK: "SettingStack",
  SETTING: "setting",
  TERMS_POLICY: "TermsAndPolicy",
  ACTIVITIES: "Activities",
  LANGUAGES: "Languages",
} as const;
export const HOME_ROUTES = {
  LEADER_BOARD: "leaderboard",
  WEBVIEW: "WebView",
  PROFILE: "Profile",
} as const;

export type HomeStackParamList = {
  [HOME_ROUTES.LEADER_BOARD]: undefined;
  [HOME_ROUTES.WEBVIEW]: { url: string };
  [HOME_ROUTES.PROFILE]: { userId: string };
};

export type AuthStackParamList = {
  [AUTH_ROUTES.LOGIN]: undefined;
  [AUTH_ROUTES.REGISTER]: undefined;
  [SETTING_ROUTES.SETTING]: undefined;
};
export type SettingStackParamList = {
  [SETTING_ROUTES.SETTING]: undefined;
  [SETTING_ROUTES.SETTING]: undefined;
  [SETTING_ROUTES.TERMS_POLICY]: undefined;
  [SETTING_ROUTES.ACTIVITIES]: undefined;
  [SETTING_ROUTES.LANGUAGES]: undefined;
};
