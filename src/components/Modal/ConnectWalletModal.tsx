import {isValidWalletAddress} from "@/src/utils";
import React, {useState} from "react";
import {
  Modal,
  View,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  Alert,
} from "react-native";
import Text from "@/src/components/Text";
// import { scaleFontSize } from '@/src/utils/scaleFontSize';

const ConnectWalletModal = ({visible, onClose, onConnect, type}) => {
  const [walletAddress, setWalletAddress] = useState("");

  return (
    <Modal transparent visible={visible} animationType="fade">
      <View style={styles.overlay}>
        <View style={styles.modalContainer}>
          <TouchableOpacity style={styles.closeButton} onPress={onClose}>
            <Text style={styles.closeText}>×</Text>
          </TouchableOpacity>

          <Text style={styles.title}>Connect to MetaMask</Text>

          <TextInput
            placeholder="Wallet Address"
            placeholderTextColor="#ccc"
            style={styles.input}
            value={walletAddress}
            numberOfLines={1}
            maxLength={50}
            onChangeText={setWalletAddress}
          />

          <TouchableOpacity
            style={styles.connectButton}
            onPress={() => {
              if (isValidWalletAddress(walletAddress, type)) {
                onConnect(walletAddress);
              } else {
                Alert.alert("Error", "Invalid wallet address:" + walletAddress);
              }
            }}>
            <Text style={styles.connectText}>Connect</Text>
          </TouchableOpacity>
        </View>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.5)",
    justifyContent: "center",
    alignItems: "center",
  },
  modalContainer: {
    width: 300,
    backgroundColor: "#00d4ff",
    borderRadius: 16,
    padding: 20,
    alignItems: "center",
    position: "relative",
  },
  closeButton: {
    position: "absolute",
    top: 10,
    right: 15,
    zIndex: 1,
  },
  closeText: {
    fontSize: 22,
    color: "#fff",
  },
  title: {
    fontSize: 20,
    fontWeight: "bold",
    color: "#fff",
    marginBottom: 20,
  },
  input: {
    width: "100%",
    height: 44,
    backgroundColor: "#113c5e",
    borderRadius: 22,
    paddingHorizontal: 16,
    color: "#fff",
    textAlign: "center",
    marginBottom: 20,
    borderWidth: 2,
    borderColor: "#fff",
  },
  connectButton: {
    backgroundColor: "#aefcff",
    paddingVertical: 12,
    paddingHorizontal: 40,
    borderRadius: 22,
  },
  connectText: {
    color: "#000",
    fontWeight: "bold",
    fontSize: 16,
  },
});

export default ConnectWalletModal;
