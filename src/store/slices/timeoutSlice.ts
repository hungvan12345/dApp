import { createSlice } from "@reduxjs/toolkit";

interface TimeoutState {
  showModal: boolean;
}

const initialState: TimeoutState = {
  showModal: false,
};

const timeoutSlice = createSlice({
  name: "timeout",
  initialState,
  reducers: {
    showTimeoutModal: (state) => {
      state.showModal = true;
    },
    hideTimeoutModal: (state) => {
      state.showModal = false;
    },
  },
});

export const { showTimeoutModal, hideTimeoutModal } = timeoutSlice.actions;
export default timeoutSlice.reducer;
