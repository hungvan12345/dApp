import React, { useRef, useState, useEffect, useMemo } from 'react';
import {
  View,
  StyleSheet,

  TouchableOpacity,
  Animated,
  PanResponder,
  Dimensions,
  Image,
  ScrollView
} from 'react-native';
import { LinearGradient } from 'react-native-linear-gradient';
import dayjs from 'dayjs';
import { Images } from '@/src/assests';
import Text from "@/src/components/Text";
const SCREEN_HEIGHT = Dimensions.get('window').height;

export default function CustomBottomSheetWithSnaps({ 
  isVisible = false, 
  onClose, 
  notification = null,
  getNotificationTitle
}) {
  const [isBottomSheetVisible, setIsBottomSheetVisible] = useState(isVisible);
  const animatedHeight = useRef(new Animated.Value(SCREEN_HEIGHT)).current;
  
  const snapPoints = useMemo(() => {
    return [0.25].map(point => SCREEN_HEIGHT * (1 - point));
  }, []);
  
  const [currentSnapIndex, setCurrentSnapIndex] = useState(0);

  // Update visibility when props change
  useEffect(() => {
    if (isVisible !== isBottomSheetVisible) {
      if (isVisible) {
        openBottomSheet();
      } else {
        closeBottomSheet();
      }
    }
  }, [isVisible]);

  const panResponder = useRef(
    PanResponder.create({
      onStartShouldSetPanResponder: () => true,
      onMoveShouldSetPanResponder: (_, gestureState) => {
        return Math.abs(gestureState.dy) > 5;
      },
      onPanResponderMove: (_, gestureState) => {
        const newValue = SCREEN_HEIGHT - snapPoints[currentSnapIndex] + gestureState.dy;
        if (newValue >= 0) {
          animatedHeight.setValue(newValue);
        }
      },
      onPanResponderRelease: (_, gestureState) => {
        const velocityThreshold = 0.5;
        
        if (gestureState.vy > velocityThreshold || gestureState.dy > 100) {
          closeBottomSheet();
          return;
        }
        
        // Return to open position
        Animated.spring(animatedHeight, {
          toValue: SCREEN_HEIGHT - snapPoints[currentSnapIndex],
          tension: 50,
          friction: 10,
          useNativeDriver: false
        }).start();
      }
    })
  ).current;

  const openBottomSheet = () => {
    setIsBottomSheetVisible(true);
    
    // Reset height before animating
    animatedHeight.setValue(SCREEN_HEIGHT);
    
    // Animate to open position
    Animated.spring(animatedHeight, {
      toValue: SCREEN_HEIGHT - snapPoints[currentSnapIndex],
      tension: 50,
      friction: 10,
      useNativeDriver: false
    }).start();
  };

  const closeBottomSheet = () => {
    Animated.timing(animatedHeight, {
      toValue: SCREEN_HEIGHT,
      duration: 300,
      useNativeDriver: false
    }).start(() => {
      setIsBottomSheetVisible(false);
      if (onClose) onClose();
    });
  };

  if (!isBottomSheetVisible || !notification) return null;

  // Get notification title from different sources
  let title = '';
  if (notification.type === 'task_reward' && notification.metadata?.title) {
    title = notification.metadata.title;
  } else if (notification.metadata?.prize?.prizeName) {
    title = notification.metadata.prize.prizeName;
  } else {
    title = getNotificationTitle(notification.type);
  }

  // Get description from metadata
  const description = notification.metadata?.description || '';

  return (
    <View style={styles.overlay}>
      <TouchableOpacity 
        style={styles.overlayBackground} 
        onPress={closeBottomSheet} 
        activeOpacity={1}
      />
      
      <Animated.View
        style={[
          styles.bottomSheet,
          { transform: [{ translateY: animatedHeight }] }
        ]}
      >
        <LinearGradient
          colors={['#24E6F3CC', '#13A0C8CC', '#1594B8CC', '#32BAE0CC', '#47C3E6CC', '#92E3FACC']}
          style={styles.bottomSheetContent}
          start={{ x: 0, y: 1 }}
          end={{ x: 0, y: 0 }}
        >
          <View style={{padding:20,flex:1}}>
          
          {/* {renderDragIndicator()} */}
          
          <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
            <View style={styles.headerSection}>
              <Text style={styles.title}>{title}</Text>
              <Text style={styles.dateText}>
                {dayjs(notification.createdAt).format('DD/MM/YYYY HH:mm')}
              </Text>
            </View>
            
            {(notification.earnPoints > 0 || notification.spendPoints > 0) && (
              <View style={styles.pointsSection}>
                {notification.earnPoints > 0 && (
                  <View style={styles.pointRow}>
                    <Text style={styles.pointLabel}>Earned Points</Text>
                    <Text style={styles.earnPoints}>+{notification.earnPoints}</Text>
                  </View>
                )}
                
                {notification.spendPoints > 0 && (
                  <View style={styles.pointRow}>
                    <Text style={styles.pointLabel}>Spent Points</Text>
                    <Text style={styles.spendPoints}>-{notification.spendPoints}</Text>
                  </View>
                )}
              </View>
            )}
            
            {notification.tokenAmount > 0 && (
              <View style={styles.tokenSection}>
                <View style={styles.pointRow}>
                  <Text style={styles.pointLabel}>Token Amount</Text>
                  <Text style={styles.tokenAmount}>{notification.tokenAmount} {notification.fromCryptoCurrency}</Text>
                </View>
              </View>
            )}
            
            {description && (
              <View style={styles.descriptionSection}>
                <Text style={styles.description}>{description}</Text>
              </View>
            )}
            
            {/* Task-specific information */}
            {notification.type === 'task_reward' && notification.metadata && (
              <View style={styles.taskSection}>
                {notification.metadata.frequency && (
                  <View style={styles.detailRow}>
                    <Text style={styles.detailLabel}>Frequency</Text>
                    <Text style={styles.detailValue}>
                      {notification.metadata.frequency.charAt(0).toUpperCase() + notification.metadata.frequency.slice(1)}
                    </Text>
                  </View>
                )}
                
                {notification.metadata.rewardDetails && (
                  <View style={styles.detailRow}>
                    <Text style={styles.detailLabel}>Reward</Text>
                    <Text style={styles.detailValue}>{notification.metadata.rewardDetails}</Text>
                  </View>
                )}
                
                {notification.metadata.completedAt && (
                  <View style={styles.detailRow}>
                    <Text style={styles.detailLabel}>Completed At</Text>
                    <Text style={styles.detailValue}>
                      {dayjs(notification.metadata.completedAt).format('DD/MM/YYYY HH:mm')}
                    </Text>
                  </View>
                )}
              </View>
            )}
            
            {/* Game-specific information */}
            {notification.type === 'game_entry' && notification.gameId && (
              <View style={styles.gameSection}>
                <View style={styles.detailRow}>
                  <Text style={styles.detailLabel}>Game ID</Text>
                  <Text style={styles.detailValue}>{notification.gameId}</Text>
                </View>
              </View>
            )}
            
            <View style={styles.detailsSection}>
              <View style={styles.detailRow}>
                <Text style={styles.detailLabel}>Status</Text>
                <Text style={notification.status === 'Completed' 
                  ? styles.statusCompleted 
                  : styles.statusPending}>
                  {notification.status}
                </Text>
              </View>
              
              {notification.expiresAt && (
                <View style={styles.detailRow}>
                  <Text style={styles.detailLabel}>Expires At</Text>
                  <Text style={styles.detailValue}>
                    {dayjs(notification.expiresAt).format('DD/MM/YYYY HH:mm')}
                  </Text>
                </View>
              )}
              
              {notification.metadata?.expiresAt && (
                <View style={styles.detailRow}>
                  <Text style={styles.detailLabel}>Expires At</Text>
                  <Text style={styles.detailValue}>
                    {dayjs(notification.metadata.expiresAt).format('DD/MM/YYYY HH:mm')}
                  </Text>
                </View>
              )}
              
              {notification.socialPostRequired && (
                <View style={styles.detailRow}>
                  <Text style={styles.detailLabel}>Social Post Required</Text>
                  <Text style={styles.detailValue}>
                    {notification.socialPostVerified ? 'Verified' : 'Required'}
                  </Text>
                </View>
              )}
              
              {notification.fromChain && (
                <View style={styles.detailRow}>
                  <Text style={styles.detailLabel}>Blockchain</Text>
                  <Text style={styles.detailValue}>
                    {notification.fromChain.charAt(0).toUpperCase() + notification.fromChain.slice(1)}
                  </Text>
                </View>
              )}
              
              <View style={styles.detailRow}>
                <Text style={styles.detailLabel}>Transaction ID</Text>
                <Text style={styles.detailValue} numberOfLines={1} ellipsizeMode="middle">
                  {notification.id}
                </Text>
              </View>
            </View>
          </ScrollView>
          </View>
          
        </LinearGradient>
        <View style={styles.bellContainer}>
            <Image
              source={Images.bell}
              style={styles.bellImage}
              resizeMode="contain"
            />
          </View>
      </Animated.View>
      
    </View>
  );
}

const styles = StyleSheet.create({
  overlay: {
    ...StyleSheet.absoluteFillObject,
    zIndex: 1000,
  },
  overlayBackground: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(0,0,0,0.1)',
  },
  bottomSheet: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
  },
  bottomSheetContent: {
    flex: 1,
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    // padding: 40,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: -3 },
    shadowOpacity: 0.1,
    shadowRadius: 3,
    elevation: 10,
    backgroundColor:"#47C3E6CC"
  },
  bellContainer: {
    position: 'absolute',
    left: '38%',
    transform: [
      { translateY: -50 },
    //   { translateX: -50 },
    ],
    alignItems: 'center',
  },
  bellImage: {
    width: 100,
    height: 100,
  },
  dragIndicatorContainer: {
    alignItems: 'center',
    marginTop: 10,
    marginBottom: 20,
  },
  dragIndicator: {
    width: 40,
    height: 5,
    backgroundColor: '#FFFFFF',
    borderRadius: 3,
  },
  content: {
    marginTop: 40,
    flex: 1,
  },
  headerSection: {
    marginBottom: 20,
  },
  title: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#FFFFFF',
    marginBottom: 5,
  },
  dateText: {
    fontSize: 14,
    color: '#B7F8FF',
  },
  pointsSection: {
    backgroundColor: 'rgba(255,255,255,0.1)',
    borderRadius: 10,
    padding: 15,
    marginBottom: 20,
  },
  tokenSection: {
    backgroundColor: 'rgba(255,255,255,0.1)',
    borderRadius: 10,
    padding: 15,
    marginBottom: 20,
  },
  taskSection: {
    backgroundColor: 'rgba(255,255,255,0.1)',
    borderRadius: 10,
    padding: 15,
    marginBottom: 20,
  },
  gameSection: {
    backgroundColor: 'rgba(255,255,255,0.1)',
    borderRadius: 10,
    padding: 15,
    marginBottom: 20,
  },
  pointRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 10,
  },
  pointLabel: {
    fontSize: 16,
    color: '#FFFFFF',
  },
  earnPoints: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#07f211',
  },
  spendPoints: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#F44336',
  },
  tokenAmount: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#FFC107',
  },
  descriptionSection: {
    marginBottom: 20,
  },
  description: {
    fontSize: 16,
    color: '#FFFFFF',
    lineHeight: 22,
  },
  detailsSection: {
    backgroundColor: 'rgba(255,255,255,0.1)',
    borderRadius: 10,
    padding: 15,
    marginBottom: 20,
  },
  detailRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  detailLabel: {
    fontSize: 14,
    color: '#B7F8FF',
    flex: 1,
  },
  detailValue: {
    fontSize: 14,
    color: '#FFFFFF',
    fontWeight: '500',
    flex: 2,
    textAlign: 'right',
  },
  statusCompleted: {
    fontSize: 14,
    color: '#07f211',
    fontWeight: 'bold',
  },
  statusPending: {
    fontSize: 14,
    color: '#FFC107',
    fontWeight: 'bold',
  },
});