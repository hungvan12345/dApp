import React, {useState} from "react";
import {Keyboard, KeyboardAvoidingView, Platform, TouchableWithoutFeedback} from "react-native";
import {styles} from "./styles";
import TabSwitcher from "./components/TabSwitcher";
import ChatBot from "./ChatBot";
import ChatCommunity from "./ChatCommunity";
import { ChatTabEnum } from "@/src/constants/enum";
import { useHeaderHeight } from '@react-navigation/elements';
const ChatScreen = () => {
  const headerHeight = useHeaderHeight();
  const [selectedTab, setSelectedTab] = useState<ChatTabEnum>(ChatTabEnum.Community);
  const handleSelectTab = (tab: ChatTabEnum) => {
    setSelectedTab(tab);
  };
  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' :undefined}
      keyboardVerticalOffset={Platform.OS === 'ios' ? headerHeight + 120 : 0}
    >
      <TouchableWithoutFeedback onPress={Keyboard.dismiss} style={styles.container}>
       <>
       <TabSwitcher
          tabs={[ChatTabEnum.Community, ChatTabEnum.JFox]}
          selectedTab={selectedTab}
          onSelect={handleSelectTab}
        />
        {selectedTab === ChatTabEnum.JFox ? <ChatBot /> : <ChatCommunity />}
       </>
      </TouchableWithoutFeedback>
    </KeyboardAvoidingView>
  );
};

export default ChatScreen;
