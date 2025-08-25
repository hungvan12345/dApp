import {createSlice, PayloadAction} from '@reduxjs/toolkit';

interface WalletState {
  walletInfo: any;
  supplyList: any;
  signer: any;
  yourSupplied: string | null;
}

const initialState: WalletState = {
  walletInfo: null,
  supplyList: [],
  signer: {},
  yourSupplied: null,
};

const walletSlice = createSlice({
  name: 'wallet',
  initialState,
  reducers: {
    setWalletInfo: (state, action: PayloadAction<any>) => {
      state.walletInfo = action.payload;
    },
    setSupplyList: (state, action: PayloadAction<any>) => {
      state.supplyList = action.payload;
    },
    setSigner: (state, action: PayloadAction<any>) => {
      state.signer = action.payload;
    },
    setYourSupplied: (state, action: PayloadAction<any>) => {
      state.yourSupplied = action.payload;
    },
  },
});

export const {setWalletInfo, setSupplyList, setSigner, setYourSupplied} = walletSlice.actions;
export default walletSlice.reducer;
