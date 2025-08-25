import React from "react";
import { Modal, View, StyleSheet, Button } from "react-native";
import { useAppSelector } from "../../hooks/useAppSelector";
import { useAppDispatch } from "../../hooks/useAppDispatch";
import { hideTimeoutModal } from "../../store/slices/timeoutSlice";
import Text from "@/src/components/Text";
const TimeoutModal = () => {
  const isVisible = useAppSelector((state) => state.timeout.showModal);
  const dispatch = useAppDispatch();

  return (
    <View>
    <Modal
      visible={isVisible}
      transparent
      animationType="fade"
    >
      <View style={styles.container}>
        <View style={styles.modal}>
          <Text style={styles.title}>Timeout</Text>
          <Text style={styles.message}>Request took too long. Please try again.</Text>
          <Button title="Close" onPress={() => dispatch(hideTimeoutModal())} />
        </View>
      </View>
    </Modal>
    </View>
  );
};

export default TimeoutModal;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.5)",
    justifyContent: "center",
    alignItems: "center",
  },
  modal: {
    backgroundColor: "#fff",
    padding: 20,
    borderRadius: 10,
    width: 300,
    alignItems: "center",
  },
  title: {
    fontSize: 20,
    fontWeight: "bold",
    marginBottom: 10,
  },
  message: {
    fontSize: 16,
    textAlign: "center",
    marginBottom: 20,
  },
});
