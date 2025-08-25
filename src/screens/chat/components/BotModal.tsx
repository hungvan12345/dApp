import React from "react";
import {
  View,
  StyleSheet,
  Modal,
  FlatList,
  TouchableOpacity,
} from "react-native";
import Text from "@/src/components/Text";
import FastImage from "react-native-fast-image";

type Bot = {
  id: string;
  name: string;
  description: string;
  avatar: any;
};

type Props = {
  isVisible: boolean;
  onClose: () => void;
  onSelectBot: (bot: Bot) => void;
  botList: any;
};

const BotModal: React.FC<Props> = ({
  isVisible,
  onClose,
  onSelectBot,
  botList,
}) => {
  return (
    <Modal visible={isVisible} transparent animationType="fade">
      <View style={styles.overlay}>
        <View style={styles.container}>
          <Text style={styles.title}>Your JFox Room</Text>
          <FlatList
            data={botList}
            horizontal
            keyExtractor={item => item.id}
            contentContainerStyle={styles.list}
            renderItem={({item}) => (
              <View style={styles.card}>
                <FastImage
                  source={{uri: item.avatar || item.thumbnail}}
                  style={styles.avatar}
                />
                <Text style={styles.name}>{item.name}</Text>
                <Text style={styles.desc} numberOfLines={2}>
                  {item.description}
                </Text>
                <TouchableOpacity
                  style={styles.joinButton}
                  onPress={() => onSelectBot(item)}>
                  <Text style={styles.joinText}>Join Now</Text>
                </TouchableOpacity>
              </View>
            )}
          />
          <TouchableOpacity style={styles.closeBtn} onPress={onClose}>
            <Text style={styles.closeText}>✕</Text>
          </TouchableOpacity>
        </View>
      </View>
    </Modal>
  );
};

export default BotModal;

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: "rgba(0, 0, 0, 0.5)",
    justifyContent: "center",
    alignItems: "center",
  },
  container: {
    backgroundColor: "#1B1D2A",
    padding: 20,
    paddingBottom: 30,
    justifyContent: "center",
    alignItems: "center",
    marginHorizontal: 16,
    width: "100%",
  },
  title: {
    color: "#fff",
    fontSize: 20,
    fontWeight: "bold",
    marginBottom: 16,
    textAlign: "center",
  },
  list: {
    gap: 16,
    justifyContent: "center",
  },
  card: {
    backgroundColor: "#272B3A",
    borderRadius: 12,
    padding: 16,
    width: 160,
    alignItems: "center",
  },
  avatar: {
    width: 64,
    height: 64,
    borderRadius: 32,
    marginBottom: 12,
  },
  name: {
    color: "#fff",
    fontWeight: "bold",
    fontSize: 16,
  },
  desc: {
    color: "#aaa",
    fontSize: 13,
    textAlign: "center",
    marginVertical: 8,
  },
  joinButton: {
    backgroundColor: "#00C8E4",
    paddingVertical: 8,
    paddingHorizontal: 16,
    borderRadius: 8,
  },
  joinText: {
    color: "#fff",
    fontWeight: "bold",
  },
  closeBtn: {
    position: "absolute",
    top: 10,
    right: 14,
  },
  closeText: {
    color: "#ccc",
    fontSize: 20,
  },
});
