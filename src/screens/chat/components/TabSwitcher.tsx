import React from "react";
import {Pressable, View} from "react-native";
import {styles} from "../styles";
import {ChatTabEnum} from "@/src/constants/enum";
import Text from "@/src/components/Text";
import {useTranslation} from "react-i18next";

type Props = {
  tabs: ChatTabEnum[];
  selectedTab: ChatTabEnum;
  onSelect: (tab: ChatTabEnum) => void;
};

const TabSwitcher = ({tabs, selectedTab, onSelect}: Props) => {
  const {t} = useTranslation();
  return (
    <View style={styles.tabContainer}>
      {tabs.map(tab => {
        const isActive = selectedTab === tab;
        return (
          <Pressable
            key={tab}
            onPress={() => onSelect(tab)}
            style={[styles.tab, isActive && styles.activeTab]}>
            <Text style={[styles.tabText, isActive && styles.activeTabText]}>
              {tab === ChatTabEnum.Community
                ? t("message.community.title")
                : tab}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
};

export default TabSwitcher;
