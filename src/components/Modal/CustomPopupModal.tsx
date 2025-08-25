import React from "react";
import {
  View,
  Modal,
  TouchableOpacity,
  TouchableWithoutFeedback,
  StyleSheet,
  Dimensions,
  Platform,
} from "react-native";
import { LinearGradient } from "react-native-linear-gradient";
import type { ReactNode } from "react";
import Text from "@/src/components/Text";

type ActionConfig = {
  backgroundColor?: string; 
  gradientColors?: readonly [string, string, ...string[]]; 
  textColor: string; 
  text: string;
  onPress: () => void; 
};

type Props = {
  visible: boolean;
  onClose: () => void;
  actionConfig: ActionConfig;
  title: ReactNode; 
  description: ReactNode; 
  icon?: any;
  containerGradientColors: readonly [string, string, ...string[]]; 
};

const { width } = Dimensions.get("window");

const CustomPopupModal = ({
  visible,
  onClose,
  actionConfig,
  title,
  description,
  containerGradientColors,
}: Props) => {
  const renderActionButton = ({
    backgroundColor,
    gradientColors,
    textColor,
    text,
    onPress,
  }: ActionConfig) => {
    if (gradientColors) {
      return (
        <TouchableOpacity 
          style={styles.actionButton} 
          onPress={onPress}
          activeOpacity={0.8}
        >
          <LinearGradient
            colors={gradientColors}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 0 }}
            style={styles.gradient}
          >
            <Text style={[styles.buttonText, { color: textColor }]}>{text}</Text>
          </LinearGradient>
        </TouchableOpacity>
      );
    }

    return (
      <TouchableOpacity
        style={[
          styles.actionButton,
          { backgroundColor: backgroundColor || "#B7F8FF" },
        ]}
        onPress={onPress}
        activeOpacity={0.8}
      >
        <Text style={[styles.buttonText, { color: textColor }]}>{text}</Text>
      </TouchableOpacity>
    );
  };

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={onClose}
    >
      <TouchableWithoutFeedback onPress={onClose}>
        <View style={styles.overlay}>
          <TouchableWithoutFeedback onPress={(e) => e.stopPropagation()}>
            <LinearGradient
              colors={containerGradientColors}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 0 }}
              style={styles.container}
            >
              <View style={styles.content}>
                <TouchableOpacity 
                  style={styles.closeButton} 
                  onPress={onClose} 
                  hitSlop={{ top: 10, right: 10, bottom: 10, left: 10 }}
                >
                  <Text style={styles.closeButtonText}>X</Text>
                </TouchableOpacity>
                
                <View style={styles.titleContainer}>{title}</View>
                <View style={styles.descriptionContainer}>{description}</View>
                {renderActionButton(actionConfig)}
              </View>
            </LinearGradient>
          </TouchableWithoutFeedback>
        </View>
      </TouchableWithoutFeedback>
    </Modal>
  );
};

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "rgba(0, 0, 0, 0.6)",
    paddingHorizontal: 24,
  },
  container: {
    width: width * 0.85,
    maxWidth: 400,
    borderRadius: 12,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.2,
    shadowRadius: 20,
    elevation: 5,
    ...Platform.select({
      android: {
        overflow: 'hidden'
      }
    })
  },
  content: {
    borderRadius: 12,
    padding: 20,
    alignItems: "center",
    position: "relative",
  },
  closeButton: {
    position: "absolute",
    top: 10,
    right: 10,
    padding: 10,
    zIndex: 10,
  },
  closeButtonText: {
    fontSize: 16,
    fontWeight: "bold",
    color: "#fff",
  },
  titleContainer: {
    marginTop: 20,
    marginBottom: 8,
    alignItems: "center",
  },
  descriptionContainer: {
    marginHorizontal: 20,
    alignItems: "center",
    marginBottom: 20,
  },
  actionButton: {
    borderRadius: 16,
    overflow: "hidden",
    marginTop: 10,
    marginBottom: 10,
  },
  gradient: {
    paddingVertical: 12,
    paddingHorizontal: 24,
    alignItems: "center",
  },
  buttonText: {
    fontWeight: "600",
    fontSize: 16,
  },
});

export default CustomPopupModal;


{/* <View style={styles.container}>
<TouchableOpacity 
  style={styles.button} 
  onPress={showModal}
>
  <Text style={styles.buttonText}>Show Modal</Text>
</TouchableOpacity>

<PopupModal
  visible={modalVisible}
  onClose={hideModal}
  title={<Text style={styles.modalTitle}>Success!</Text>}
  description={
    <Text style={styles.modalDescription}>
      Your action has been completed successfully.
    </Text>
  }
  actionConfig={{
    gradientColors: ['#4A90E2', '#8A63D2'],
    textColor: '#FFFFFF',
    text: 'Continue',
    onPress: handleAction,
  }}
  containerGradientColors={['#2E3192', '#1BFFFF']}
/>
</View> */}