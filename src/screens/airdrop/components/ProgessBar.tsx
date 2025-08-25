import React from 'react';
import { View, StyleSheet } from 'react-native';
import { MotiView } from 'moti';
import { LinearGradient } from 'react-native-linear-gradient';
import { Easing } from 'react-native-reanimated';

const ProgressBar = ({ progressPercent }: {progressPercent: number}) => {
  return (
    <View style={styles.container}>
      <MotiView
        style={styles.progress}
        from={{ width: '0%' }}
        animate={{ width: `${progressPercent}%` }}
        transition={{
          width: {
            type: 'timing',
            duration: 3000,
            easing: Easing.inOut(Easing.ease),
          },
        }}
      >
        <MotiView
          style={styles.stripes}
          animate={{
            translateX: [0, -40],
          }}
          transition={{
            type: 'timing',
            duration: 2000,
            loop: true,
            easing: Easing.linear,
          }}
        >
          <LinearGradient
            colors={['#24E5F3', '#24E5F390', '#24E5F3', '#24E5F390', '#24E5F3']}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 0 }}
            style={{ width: '200%', height: '100%' }}
          />
        </MotiView>
      </MotiView>

      <MotiView
        style={styles.indicator}
        from={{ left: '0%' }}
        animate={{
          left: `${progressPercent}%`,
          scale: [1, 1.2, 1],
        }}
        transition={{
          left: {
            type: 'timing',
            duration: 800,
            easing: Easing.inOut(Easing.ease),
          },
          scale: {
            type: 'timing',
            duration: 1500,
            loop: true,
            repeatReverse: true,
          },
        }}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    width: '100%',
    height: 10,
    marginTop: 20,
    backgroundColor: '#1D2C42',
    borderRadius: 0,
    overflow: 'hidden',
    position: 'relative',
  },
  progress: {
    position: 'absolute',
    top: 0,
    left: 0,
    height: '100%',
    overflow: 'hidden',
  },
  stripes: {
    width: '100%',
    height: '100%',
  },
  indicator: {
    position: 'absolute',
    top: 0,
    height: '100%',
    backgroundColor: '#1E2C42',
    borderRadius: 9999,
    width: 12,
  },
});

export default ProgressBar;