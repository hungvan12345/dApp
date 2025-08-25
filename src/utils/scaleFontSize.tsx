// import { PixelRatio } from 'react-native';

// /**
//  * Scale font size dựa trên font scale của hệ thống
//  * @param {number} baseSize - font size gốc bạn muốn đặt (ví dụ 16)
//  * @returns {number} - font size sau khi scale
//  */
// export function scaleFontSize(baseSize:number) {
//   const fontScale = PixelRatio.getFontScale(); // lấy font scale hiện tại của hệ thống
//   const scaledSize = baseSize * fontScale;

//   // Chặn font size nằm trong khoảng hợp lý để không vỡ layout
//   const minFontSize = 12;
//   const maxFontSize = 30;

//   return Math.min(Math.max(scaledSize, minFontSize), maxFontSize);
// }
