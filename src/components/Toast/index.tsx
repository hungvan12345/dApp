import React from 'react';
import { BaseToast, ErrorToast } from 'react-native-toast-message';
import { CustomToast } from './CustomToast';
import { CopyToast } from './CopyToast';

export const toastConfig = {
  success: (props: any) => (
    <BaseToast
      {...props}
      style={{ borderLeftColor: 'green',marginTop:16 }}
      contentContainerStyle={{ paddingHorizontal: 15 }}
      text1Style={{
        fontSize: 16,
        fontWeight: 'bold'
      }}
      text2Style={{
        fontSize: 14,
        color: 'gray'
      }}
    />
  ),
  error: (props: any) => (
    <ErrorToast
      {...props}
      style={{ borderLeftColor: 'red' }}
      text1Style={{
        fontSize: 16,
        fontWeight: 'bold'
      }}
      text2Style={{
        fontSize: 14,
        color: 'gray'
      }}
    />
  ),
  info: (props: any) => (
    <BaseToast
      {...props}
      style={{ borderLeftColor: 'blue' }}
      text1Style={{
        fontSize: 16,
        fontWeight: 'bold'
      }}
      text2Style={{
        fontSize: 14,
        color: 'gray'
      }}
    />
  ),
  custom_info: ({ text1,ref }: any) => <CustomToast text1={text1} />,
  copy_toast: ({ text1 }: any) => <CopyToast text1={text1} />,
};
