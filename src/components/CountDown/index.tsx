import React, { useEffect, useState } from 'react';
import { View, StyleSheet } from 'react-native';
import Text from "@/src/components/Text";
const Countdown = () => {
  const targetDate = new Date().getTime() + 6 * 24 * 60 * 60 * 1000 + 21 * 60 * 60 * 1000 + 36 * 60 * 1000 + 46 * 1000;

  const [timeLeft, setTimeLeft] = useState(getTimeRemaining(targetDate));

  useEffect(() => {
    const timer = setInterval(() => {
      setTimeLeft(getTimeRemaining(targetDate));
    }, 1000);

    return () => clearInterval(timer);
  }, []);

  return (
    <View style={styles.container}>
      <View style={styles.timerContainer}>
        <TimeBox value={timeLeft.days} label="D" />
        <Separator />
        <TimeBox value={timeLeft.hours} label="H" />
        <Separator />
        <TimeBox value={timeLeft.minutes} label="M" />
        <Separator />
        <TimeBox value={timeLeft.seconds} label="S" />
      </View>
    </View>
  );
};

const TimeBox = ({ value, label }: { value: number; label: string }) => (
  <View style={styles.timeBox}>
    <Text style={styles.timeText}>{value.toString().padStart(2, '0')}</Text>
    <Text style={styles.labelText}>{label}</Text>
  </View>
);

const Separator = () => <Text style={styles.separator}>:</Text>;

const getTimeRemaining = (endTime: number) => {
  const total = endTime - new Date().getTime();
  const seconds = Math.floor((total / 1000) % 60);
  const minutes = Math.floor((total / 1000 / 60) % 60);
  const hours = Math.floor((total / (1000 * 60 * 60)) % 24);
  const days = Math.floor(total / (1000 * 60 * 60 * 24));

  return { total, days, hours, minutes, seconds };
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    
  },
  timerContainer: {
    flexDirection: 'row',
    // backgroundColor: '#1E90FF',
    // padding: 12,
    padding:4,
    borderRadius: 12,
    alignItems: 'center',
  },
  timeBox: {
    alignItems: 'center',
    marginHorizontal: 4,
  },
  timeText: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#fff',
  },
  labelText: {
    fontSize: 12,
    color: '#fff',
  },
  separator: {
    fontSize: 14,
    color: '#fff',
    marginHorizontal: 4,
  },
});

export default Countdown;
