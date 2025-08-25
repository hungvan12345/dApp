import React, { useState, useEffect, useCallback } from 'react';
import { View, StyleSheet } from 'react-native';
import { MotiView, MotiImage } from 'moti';
import { Images } from '@/src/assests';

interface ImageAssets {
  trunk: any; 
}

interface Particle {
  id: string;
  offsetX: number;
  offsetY: number;
  size: number;
}

const Trunk: React.FC = () => {
  const [glowParticles, setGlowParticles] = useState<Particle[]>([]);
  const [trunkOpen, setTrunkOpen] = useState<boolean>(false);
  const [isShaking, setIsShaking] = useState<boolean>(true);

  const addGlowParticles = useCallback((count: number = 1) => {
    const newParticles: Particle[] = [];
    for (let i = 0; i < count; i++) {
      newParticles.push({
        id: Math.random().toString(),
        offsetX: (Math.random() - 0.5) * 40,
        offsetY: (Math.random() - 0.5) * 40,
        size: Math.random() * 6 + 4,
      });
    }

    setGlowParticles((prev) => [...prev, ...newParticles].slice(-15)); 

    newParticles.forEach((particle) => {
      const lifetime = 1500 + Math.random() * 500;
      setTimeout(() => {
        setGlowParticles((prev) => prev.filter((p) => p.id !== particle.id));
      }, lifetime);
    });
  }, []);

  const handleTrunkPress = useCallback(() => {
    setTrunkOpen(true);
    setIsShaking(true);

    let particleCount = 0;
    const interval = setInterval(() => {
      if (particleCount < 8) {
        addGlowParticles(2);
        particleCount += 2;
      } else {
        clearInterval(interval);
      }
    }, 100);

    setTimeout(() => {
      setIsShaking(false);
    }, 800);
  }, [addGlowParticles]);

  useEffect(() => {
    const interval = setInterval(() => addGlowParticles(1), 1000);
    return () => clearInterval(interval);
  }, [addGlowParticles]);

  return (
    <MotiView
      from={{ y: -100 }}
      animate={{ y: 0 }}
      transition={{ duration: 2000, type: 'timing', ease: 'easeOut' }}
    >
      <View style={styles.container}>

        {/* Particles */}
        {glowParticles.map((particle) => (
          <MotiView
            key={particle.id}
            from={{
              opacity: 1,
              scale: 1,
              translateX: particle.offsetX,
              translateY: particle.offsetY,
            }}
            animate={{
              opacity: 0,
              scale: 1.5,
              translateX: particle.offsetX + (Math.random() - 0.5) * 150,
              translateY: particle.offsetY - Math.random() * 100,
            }}
            transition={{
              duration: 1500,
              type: 'timing',
              ease: 'easeOut',
            }}
            style={{
              position: 'absolute',
              width: particle.size,
              height: particle.size,
              backgroundColor: 'yellow',
              borderRadius: particle.size / 2,
              shadowColor: '#FFD71F',
              shadowOffset: { width: 0, height: 0 },
              shadowOpacity: 0.8,
              shadowRadius: 5,
              elevation: 5,
            }}
          />
        ))}

        <MotiImage
          source={Images.trunk}
          style={styles.trunk}
          animate={{
                  rotate: ['0deg', '-10deg', '10deg', '-8deg', '8deg', '-6deg', '6deg', '0deg'],
                  translateX: [0, -5, 5, -4, 4, -3, 3, 0],
                  translateY: [0, -3, 3, -2, 2, -1, 1, 0],
                  scale: [1, 1.1, 1, 1.08, 1, 1.05, 1, 1],
                }
          }
          transition={ {
                  type: 'timing',
                  duration: 600,
                  loop: false,
                }

          }
          onPress={handleTrunkPress}
        />
      </View>
    </MotiView>
  );
};

const styles = StyleSheet.create({
  container: {
    position: 'relative',
    alignItems: 'center',
    justifyContent: 'center',
    width: 80,
    height: 100, 
  },
  trunk: {
    width: 32,
    height: 32,
    borderRadius: 32,
  },
  progressBar: {
    marginBottom: 10,
  },
});

export default Trunk;