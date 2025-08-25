import { MMKV } from 'react-native-mmkv';

const storage = new MMKV();

let isSoundOn = true;

export const setSoundState = (state: boolean) => {
  console.log('state=====', state);
  isSoundOn = state;
  storage.set("soundState", state ? "on" : "off");
};

export const getSoundState = () => isSoundOn;

export const loadSoundState = () => {
  const storedState = storage.getString("soundState");
  isSoundOn = storedState === "on";
};

export const clearSoundState = () => {
  storage.delete("soundState");
};
