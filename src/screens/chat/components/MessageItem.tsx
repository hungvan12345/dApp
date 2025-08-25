import React from "react";
import {View, TouchableOpacity, Linking} from "react-native";
import {styles} from "../styles";
import {IMessage, IUser} from "@/src/services/type";
import {extractLinks, formatTime} from "@/src/utils";
import {ChatTabEnum} from "@/src/constants/enum";
import Clipboard from "@react-native-clipboard/clipboard";
import Text from "@/src/components/Text";
import FastImage from "react-native-fast-image";
import {showCopyToast} from "@/src/components/Toast/toast";

const MessageItem = ({
  item,
  user,
  type,
}: {
  item: IMessage;
  user: IUser;
  type: ChatTabEnum;
}) => {
  let isBot;
  let isOthers;
  if (type === ChatTabEnum.Community) {
    isOthers = item?.senderId !== user?.id;
    isBot = isOthers;
  } else {
    isBot = item.bot;
  }
  const parts = extractLinks(item.content);
  console.log('item===',item);
  return (
    <View
      style={[
        styles.messageContainer,
        {
          flexDirection: isBot ? "row" : "row-reverse",
          alignItems: "flex-start",
        },
      ]}>
      <View style={styles.avatarContainer}>
        <FastImage
          source={{
            uri: !isBot
              ? item.sender?.avatar
              : item.bot?.avatar || item.sender?.avatar,
          }}
          style={styles.avatar}
        />
      </View>

      <View
        style={{
          maxWidth: "80%",
          justifyContent: !isBot ? "flex-end" : "flex-start",
          alignItems: !isBot ? "flex-end" : "flex-start",
        }}>
        {!isBot ? (
          <Text style={[styles.username, {textAlign: "right", marginEnd: 4}]}>
            <Text
              style={[
                styles.level,
                {color: "#fff"},
              ]}>{`${item.sender?.firstName || user?.name} ${item.sender?.lastName || ""}`}</Text>
          </Text>
        ) : (
          <Text style={[styles.username, {textAlign: "right", marginEnd: 4}]}>
            <Text
              style={[
                styles.level,
                {color: "#fff"},
              ]}>{`${item.sender?.firstName || item?.sender?.name || ""} ${item.sender?.lastName || ""}`}</Text>
          </Text>
        )}
        <View style={isBot ? styles.otherBubble : styles.myBubble}>
          {item.type === "gif" ? (
            <TouchableOpacity
              onPress={() => {
                Linking.openURL(item.content);
              }}
              style={{width: 160, height: 160}}>
              <FastImage
                source={{
                  uri: item.content,
                }}
                style={{width: 160, height: 160}}
              />
            </TouchableOpacity>
          ) : (
            <Text
              onLongPress={() => {
                Clipboard.setString(item.content);
                showCopyToast(item.content);
              }}
              style={{
                flexWrap: "wrap",
                flexDirection: "row",
                color: isBot ? "#000" : "#fff",
              }}>
              {parts.length > 0 ? (
                parts.map((part, index) => (
                  <Text
                    key={index}
                    style={{
                      color: part.isLink ? "#1877F2" : isBot ? "#000" : "#fff",
                    }}
                    onPress={
                      part.isLink ? () => Linking.openURL(part.text) : undefined
                    }>
                    {part.text}
                  </Text>
                ))
              ) : (
                <Text>{item.content}</Text>
              )}
            </Text>
          )}
          <Text style={[styles.time, {textAlign: isBot ? "left" : "right"}]}>
            {formatTime(String(item.createdAt))}
          </Text>
        </View>
      </View>
    </View>
  );
};

export default MessageItem;
