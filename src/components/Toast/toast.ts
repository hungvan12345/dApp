import Toast from "react-native-toast-message";

export const showSuccessToast = (text1: string, text2?: string) => {
  Toast.show({
    type: "success",
    text1,
    text2,
    position: "top",
  });
};

export const showErrorToast = (text1: string, text2?: string) => {
  Toast.show({
    type: "error",
    text1,
    text2,
    position: "top",
  });
};

export const showInfoToast = (text1: string, text2?: string) => {
  Toast.show({
    type: "info",
    text1,
    text2,
    position: "top",
  });
};
export const showToast = (text1: string, text2?: string) => {
  Toast.show({
    type:"custom_info",
    text1,
    text2,
    position: "top",
  });
};
export const showCopyToast = (text1: string, text2?: string) => {
  Toast.show({
    type:"copy_toast",
    text1,
    text2,
    position: "top",
  });
};
