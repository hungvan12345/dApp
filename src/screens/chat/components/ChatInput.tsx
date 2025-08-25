import React, {useEffect, useRef, useState} from "react";
import {
  ActivityIndicator,
  FlatList,
  TextInput,
  TouchableOpacity,
  TouchableWithoutFeedback,
  View,
  StyleSheet,
} from "react-native";
import Text from "@/src/components/Text";
import {styles} from "../styles";
import {Images} from "@/src/assests";
import FastImage from "react-native-fast-image";
import {useTranslation} from "react-i18next";
import {GIPHY_KEY} from "@env";
import Entypo from "react-native-vector-icons/FontAwesome6";

type Props = {
  value: string;
  onChangeText: (text: string) => void;
  onSend: () => void;
  isPending?: boolean;
  handleSendGiphy?: (url: string) => void;
  type: string;
};

const ChatInput = ({
  value,
  onChangeText,
  onSend,
  isPending,
  handleSendGiphy,
  type,
}: Props) => {
  const {t} = useTranslation();
  const [giphy, setGiphy] = useState<any>([]);
  const [isshow, setIsShow] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const [loadingGiphy, setLoadingGiphy] = useState(false);
  const inputRef = useRef<TextInput>(null);
  const loadGiphy = async (term: string) => {
    try {
      setLoadingGiphy(true);
      const response = await fetch(
        `https://api.giphy.com/v1/gifs/search?api_key=${GIPHY_KEY}&q=${term}&limit=20`,
      );
      const json = await response.json();
      const gifs = json.data;
      setGiphy(gifs);
    } catch (e) {
      console.error("Error loading Giphy:", e);
    } finally {
      setLoadingGiphy(false);
    }
  };

  useEffect(() => {
    loadGiphy("funny cats");
  }, []);

  const onSearch = () => {
    inputRef.current?.blur();
    if (searchTerm.trim().length > 0) {
      loadGiphy(searchTerm.trim());
    }
  };

  return (
    <>
      {/* GIPHY PICKER OVERLAY */}
      {isshow && (
        <View style={StyleSheet.absoluteFillObject}>
          <TouchableWithoutFeedback
            onPress={() => {
              setIsShow(false);
              // Keyboard.dismiss();
            }}>
            <View style={{flex: 1}} />
          </TouchableWithoutFeedback>

          <View
            style={{
              backgroundColor: "white",
              paddingTop: 8,
              paddingBottom: 12,
              // marginBottom: 60,
            }}>
            {/* Search Bar */}
            <View
              style={{
                flexDirection: "row",
                alignItems: "center",
                marginHorizontal: 12,
                marginBottom: 8,
                backgroundColor: "gray",
                borderRadius: 8,
                paddingHorizontal: 8,
              }}>
              <TextInput
                ref={inputRef}
                placeholder="Search Giphy..."
                value={searchTerm}
                placeholderTextColor={"#fff"}
                onChangeText={setSearchTerm}
                onSubmitEditing={onSearch}
                returnKeyType="search"
                style={{
                  flex: 1,
                  height: 40,
                  fontSize: 14,
                  color: "#fff",
                }}
              />
              <TouchableOpacity onPress={onSearch}>
                <Entypo name="magnifying-glass" size={18} color="#fff" />
              </TouchableOpacity>
            </View>

            {/* GIF List */}
            {loadingGiphy ? (
              <ActivityIndicator style={{marginVertical: 20}} color={"gray"} />
            ) : (
              <FlatList
                data={giphy}
                keyExtractor={item => item?.id}
                horizontal
                renderItem={({item}) => (
                  <TouchableOpacity
                    onPress={() => {
                      handleSendGiphy?.(item?.images?.fixed_height?.url);
                      setIsShow(false);
                    }}
                    style={{margin: 4}}>
                    <FastImage
                      source={{uri: item?.images?.fixed_height_small?.url}}
                      style={{width: 100, height: 100, borderRadius: 8}}
                    />
                  </TouchableOpacity>
                )}
                contentContainerStyle={{padding: 8}}
              />
            )}
          </View>
        </View>
      )}

      {/* INPUT BAR */}
      {!isshow && (
        <View
          style={{
            flexDirection: "row",
            backgroundColor: "rgba(164, 216, 230, 0.3)",
            alignItems: "center",
          }}>
          <View
            style={{
              flex: 1,
              backgroundColor: "#222",
              borderRadius: 4,
              flexDirection: "row",
              alignItems: "center",
              justifyContent: "center",
              marginStart: 20,
              marginVertical: 6,
            }}>
            <TextInput
              value={value}
              onChangeText={onChangeText}
              placeholder={t("message.community.placeholder")}
              placeholderTextColor="#ccc"
              style={styles.input}
              editable={!isPending}
              keyboardType="default"
              allowFontScaling={false}
              maxLength={500}
              multiline
              textAlignVertical={"top"}
            />
            <Text style={{color: "#fff", marginEnd: 4}}>
              {value.length}/500
            </Text>
          </View>

          {type === "community" && (
            <TouchableOpacity
              activeOpacity={0.8}
              onPress={() => setIsShow(!isshow)}
              style={{marginLeft: 12, marginEnd: 2}}>
              <Entypo name="clapperboard" size={22} color={"#fff"} />
            </TouchableOpacity>
          )}

          {isPending ? (
            <View
              style={{
                width: 55,
                height: 55,
                justifyContent: "center",
                alignItems: "center",
              }}>
              <ActivityIndicator size={"small"} color={"#fff"} />
            </View>
          ) : (
            <TouchableOpacity onPress={onSend}>
              <FastImage source={Images.send} style={{width: 55, height: 55}} />
            </TouchableOpacity>
          )}
        </View>
      )}
    </>
  );
};

export default ChatInput;
