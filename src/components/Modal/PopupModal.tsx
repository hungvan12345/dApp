import React, {useState} from "react";
import {Modal, View, Text, Button} from "react-native";

export const PopupModal = (title: string, message: string) => {
  const [visible, setViSible] = useState(true);
  const onClose = () => setViSible(!visible);
  return (
    <Modal visible={visible} transparent>
      <View
        style={{
          flex: 1,
          justifyContent: "center",
          alignItems: "center",
          backgroundColor: "red",
        }}>
        <View
          style={{
            backgroundColor: "white",
            padding: 20,
            borderRadius: 8,
            width: "80%",
          }}>
          <Text style={{marginBottom: 20}}>{title}</Text>
          <Text style={{marginBottom: 20}}>{message}</Text>
          <Button title="OK" onPress={onClose} />
        </View>
      </View>
    </Modal>
  );
};
