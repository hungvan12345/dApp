import { MMKV } from 'react-native-mmkv';
import { setIsLoggedIn } from '../store/slices/authSlice';
import { useAppDispatch } from '../hooks/useAppDispatch';

const storage = new MMKV();

let token = '';

export const setToken = async (newToken: string) => {
  token = newToken;
  storage.set("authToken", newToken);
};
export const getToken = () => token;

export const loadToken = async () => {
  const storedToken = storage.getString("authToken");
  token = storedToken || "";
};

export const clearToken = () => {
  storage.delete("authToken");
};

export const logout = async () => {
  // storage.delete("authToken");
  //  dispatch(setIsLoggedIn(true))
  // dispatch(clearUser())...
};
