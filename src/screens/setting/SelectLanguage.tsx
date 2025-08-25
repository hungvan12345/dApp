import {Images} from "@/src/assests";
import React, {useEffect, useState} from "react";
import {useTranslation} from "react-i18next";
import {
  View,
  FlatList,
  TouchableOpacity,
  StyleSheet,
  Image,
} from "react-native";
import Text from "@/src/components/Text";
import {
  getLanguage,
  loadLanguage,
  saveLanguage,
} from "@/src/translates/translateManager";
import {useAppDispatch} from "@/src/hooks/useAppDispatch";
import {missionApi} from "@/src/services/mission.api";
import { setLanguage } from "@/src/store/slices/settingSlice";

const SelectLanguageScreen = () => {
  const {t, i18n} = useTranslation();
  const dispatch = useAppDispatch();
  const [selectedLanguage, setSelectedLanguage] = useState<string | null>();
  const languages = [
    {id: "1", name: t("settings.language.en"), logo: Images.english, lng: "en"},
    {id: "2", name: t("settings.language.es"), logo: Images.spanish, lng: "es"},
    {id: "3", name: t("settings.language.fr"), logo: Images.france, lng: "fr"},
    {id: "4", name: t("settings.language.de"), logo: Images.german, lng: "de"},
    {id: "5", name: t("settings.language.ru"), logo: Images.russian, lng: "ru"},
    {
      id: "6",
      name: t("settings.language.vi"),
      logo: Images.vietnamese,
      lng: "vi",
    },
    {id: "7", name: t("settings.language.zh"), logo: Images.chinese, lng: "zh"},
    {
      id: "8",
      name: t("settings.language.ja"),
      logo: Images.japanese,
      lng: "ja",
    },
    {id: "9", name: t("settings.language.ko"), logo: Images.korean, lng: "ko"},
    {id: "10", name: t("settings.language.ar"), logo: Images.arabic, lng: "ar"},
  ];

  useEffect(() => {
    const fetchLanguage = () => {
      loadLanguage();
      const lng = getLanguage();

      if (lng) {
        setSelectedLanguage(lng);
        i18n.changeLanguage(lng);
      }
    };
    fetchLanguage();
  }, [i18n]);

  const renderItem = ({
    item,
  }: {
    item: {id: string; name: string; logo: any; lng: string};
  }) => {
    const changeLanguage = (lng: string) => {
      i18n.changeLanguage(lng);
    };
    const handleSelect = (lng: string) => {
      setSelectedLanguage(lng);
      changeLanguage(lng);
      saveLanguage(lng);
      dispatch(setLanguage(lng))
      dispatch(
        missionApi.endpoints.getEarnTask.initiate(
          {lang: lng, page: 1, limit: 50},
          {forceRefetch: true},
        ),
      );

      // store.dispatch(
      //   missionApi.endpoints.getEarnTask.initiate({ lang: lng })
      // );
    };

    const isSelected = selectedLanguage === item.lng;

    return (
      <View style={styles.item}>
        <View style={{flexDirection: "row", alignItems: "center"}}>
          <Image source={item.logo} style={styles.logo} />
          <Text style={styles.name}>{item.name}</Text>
        </View>
        <TouchableOpacity
          activeOpacity={0.8}
          onPress={() => handleSelect(item.lng)}>
          {isSelected ? (
            <Image source={Images.checked} style={{height: 48, width: 48}} />
          ) : (
            <View
              style={{
                width: 40,
                height: 40,
                borderRadius: 20,
                backgroundColor: "#0a506e",
                opacity: 0.7,
                marginEnd: 3,
              }}
            />
          )}
        </TouchableOpacity>
      </View>
    );
  };

  return (
    <View style={styles.container}>
      {/* <Text style={styles.title}>Select Language</Text> */}
      <FlatList
        showsVerticalScrollIndicator={false}
        data={languages}
        keyExtractor={item => item.id}
        renderItem={renderItem}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 16,
    marginTop: 60,
  },
  title: {
    fontSize: 24,
    fontWeight: "bold",
    marginBottom: 16,
    color: "#fff",
    textAlign: "center",
  },
  item: {
    backgroundColor: "rgba(5, 162, 198, 0.8)",
    borderColor: "rgba(58, 104, 176, 0.7)",
    // borderWidth: 1,
    borderRadius: 16,
    padding: 16,
    marginBottom: 12,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  logo: {
    width: 40,
    height: 40,
    marginRight: 12,
  },
  name: {
    fontSize: 18,
    color: "#fff",
  },
});

export default SelectLanguageScreen;
