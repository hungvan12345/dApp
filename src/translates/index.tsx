import i18n from "i18next";
import {initReactI18next} from "react-i18next";
import * as RNLocalize from "react-native-localize";
import en from "./locales/en.json";
import vi from "./locales/vi.json";
import fr from "./locales/fr.json";
import es from "./locales/es.json";
import de from "./locales/de.json";
import ja from "./locales/ja.json";
import ko from "./locales/ko.json";
import zh from "./locales/zh.json";
import ru from "./locales/ru.json";
import ar from "./locales/ar.json";
import {getLanguage, loadLanguage} from "./translateManager";

const resources = {
  en: {translation: en},
  vi: {translation: vi},
  fr: {translation: fr},
  es: {translation: es},
  de: {translation: de},
  ja: {translation: ja},
  ko: {translation: ko},
  zh: {translation: zh},
  ru: {translation: ru},
  ar: {translation: ar},
};

const fallbackLng = "en";

const getDeviceLanguage = () => {
  loadLanguage();
  const lng = getLanguage();
  const locales = RNLocalize.getLocales();
  const best = locales.find(locale =>
    Object.keys(resources).includes(locale.languageTag),
  );
  return best?.languageTag || lng || fallbackLng;
};

i18n.use(initReactI18next).init({
  lng: getDeviceLanguage(),
  fallbackLng,
  resources,
  interpolation: {
    escapeValue: false,
  },
});

export default i18n;
