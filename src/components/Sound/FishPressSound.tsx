import Sound from 'react-native-sound';

Sound.setCategory('Playback'); // Đặt chế độ cho iOS

let coinSound: Sound | null = null;

export const onFishSound = () => {
  if (coinSound) {
    coinSound.stop(() => {
      coinSound?.play(success => {
        if (!success) {
          console.log('Playback failed');
        }
      });
    });
  } else {
    coinSound = new Sound(require('../../assests/sound/eating.wav'), (error) => {
      if (error) {
        console.log('Failed to load sound', error);
        return;
      }
      coinSound?.play(success => {
        if (!success) {
          console.log('Playback failed');
        }
      });
    });
  }
};
