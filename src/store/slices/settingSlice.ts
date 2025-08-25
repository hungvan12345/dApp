import {createSlice, PayloadAction} from "@reduxjs/toolkit";

interface SettingState {
  isSound: boolean| null;
  language:null| string
}

const initialState: SettingState = {
  isSound: null,
  language:null
};

const settingSlice = createSlice({
  name: "setting",
  initialState,
  reducers: {
    setIsSound: (state, action: PayloadAction<any>) => {
      state.isSound = action.payload;
    },
    setLanguage: (state, action: PayloadAction<any>) => {
      state.language = action.payload;
    },
  },
});

export const {setIsSound,setLanguage} = settingSlice.actions;
export default settingSlice.reducer;
