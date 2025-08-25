import {useEffect, useRef} from "react";
import Sound from "react-native-sound";

Sound.setCategory("Playback"); // Allow playback when iPhone is silent

interface BackgroundMusicProps {
  isPlaying: boolean;
}

export function BackgroundMusic({isPlaying}: BackgroundMusicProps) {
  const soundRef = useRef<Sound | null>(null);

  useEffect(() => {
    const backgroundSound = new Sound(require("./bg_sound.mp3"), error => {
      if (error) {
        console.log("Failed to load sound", error);
        return;
      }
      backgroundSound.setNumberOfLoops(-1);
      soundRef.current = backgroundSound;

      // Play immediately if isPlaying is true
      if (isPlaying) {
        backgroundSound.play(success => {
          if (!success) {
            console.log("Playback failed due to audio decoding errors");
          }
        });
      }
    });

    return () => {
      backgroundSound.release();
    };
  }, [isPlaying]);

  useEffect(() => {
    if (soundRef.current) {
      if (isPlaying) {
        soundRef.current.play(success => {
          if (!success) {
            console.log("Playback failed due to audio decoding errors");
          }
        });
      } else {
        soundRef.current.pause();
      }
    }
  }, [isPlaying]);

  return null;
}
