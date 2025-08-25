import {MMKV} from "react-native-mmkv";

const storage = new MMKV();

let language = "en";

export const saveLanguage = async (newLanguage: string) => {
  language = newLanguage;
  storage.set("language", newLanguage);
};

export const getLanguage = () => language;

export const loadLanguage = async () => {
  const storedLanguage = storage.getString("language");
  language = storedLanguage || "en";
};

export const clearLanguage = () => {
  storage.delete("language");
};
