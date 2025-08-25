import React, {useCallback, useEffect, useRef, useState} from "react";
import {
  ActivityIndicator,
  FlatList,
  View,
  StyleSheet,
  Keyboard,
} from "react-native";
import {useChatCentrifuge} from "@/src/hooks/useCentrifuge";
import {
  useCreateChatWithBotMutation,
  useGetAllBotQuery,
  useLazyGetMessagesQuery,
  useSendMessageMutation,
} from "@/src/services/chat.api";
import {ChatTabEnum, MessageStatusEnum} from "@/src/constants/enum";
import {IMessage, IUser} from "@/src/services/type";
import {useAppSelector} from "@/src/hooks/useAppSelector";
import {sortMessages} from "@/src/utils";
import MessageItem from "./components/MessageItem";
import ChatInput from "./components/ChatInput";
import RoomList from "./components/RoomList";
import {PublicationContext} from "centrifuge";
import BotModal from "./components/BotModal";

const ChatBot = () => {
  const user = useAppSelector(state => state.auth.user);
  const flatListRef = useRef<FlatList>(null);

  const [messages, setMessages] = useState<IMessage[]>([]);
  const [activeBotId, setActiveBotId] = useState<string | null>(null);
  const [bot, setBot] = useState<string | null>(null);
  const [showBotModal, setShowBotModal] = useState(false);
  const [input, setInput] = useState("");
  const [isLoadingMessages, setIsLoadingMessages] = useState(false);
  // const [isWaitingForResponse, setIsWaitingForResponse] = useState(false);
  const [isAtBottom, setIsAtBottom] = useState(true);
  const [isPending, setIsPending] = useState(false);
  const {subscribe, unsubscribe} = useChatCentrifuge();
  const {data: botsResponse} = useGetAllBotQuery();
  const [joinChatWithBot] = useCreateChatWithBotMutation();
  const [sendMessage] = useSendMessageMutation();
  const [getAllMessage] = useLazyGetMessagesQuery();

  const scrollToBottom = useCallback((animated = true) => {
    setTimeout(() => {
      flatListRef.current?.scrollToEnd({animated});
    }, 300);
  }, []);
  const handleSendMessage = async () => {
    if (!input.trim() || !activeBotId) return;

    const tempId = `temp-${Date.now()}`;
    const userMessage: IMessage = {
      id: tempId,
      chatId: activeBotId,
      content: input.trim(),
      type: "text",
      isRead: true,
      createdAt: new Date(),
      isSending: true,
      status: MessageStatusEnum.SENDING,
      sender: {
        id: user.id,
        firstName: user.firstName,
        lastName: user.lastName,
        avatar: user.avatar,
        pointsBalance: 0,
      },
    };

    setInput("");
    setIsPending(true);
    scrollToBottom();
    await sendMessage({
      chatId: activeBotId,
      content: userMessage.content,
    }).unwrap();
  };

  const selectBot = useCallback(
    async (botId: string) => {
      // setIsWaitingForResponse(true);
      setIsLoadingMessages(true);

      try {
        const response = await joinChatWithBot({botId}).unwrap();
        const chatId = response.data.id;
        setActiveBotId(chatId);
        setBot(botId);

        const res = await getAllMessage({chatId, page: 1, limit: 50}).unwrap();
        setMessages(sortMessages(res.data.items));

        setTimeout(() => scrollToBottom(false), 200);
      } catch (err) {
        console.log(err);
        setMessages([]);
      } finally {
        // setIsWaitingForResponse(false);
        setIsLoadingMessages(false);
      }
    },
    [joinChatWithBot, getAllMessage, scrollToBottom],
  );

  useEffect(() => {
    if (botsResponse?.data?.length) {
      const firstBotId = botsResponse.data[0]?.id;
      selectBot(firstBotId);
    }
  }, [botsResponse?.data, selectBot]);

  useEffect(() => {
    if (!activeBotId) return;

    const channel = `$jfox-game-${activeBotId}`;

    const handlers = {
      onPublication: (ctx: PublicationContext) => {
        const newMessage = ctx.data?.data?.message as IMessage;
        setIsPending(false);
        setMessages(prev => {
          const index = prev.findIndex(
            msg =>
              msg.isSending &&
              msg.content === newMessage.content &&
              msg.senderId === newMessage.senderId,
          );

          if (index !== -1) {
            const updated = [...prev];
            updated[index] = {
              ...newMessage,
              isSending: false,
              status: MessageStatusEnum.SENT,
            };
            return sortMessages(updated);
          }

          // if (newMessage?.senderId !== user?.id) {
          //   setIsWaitingForResponse(false);
          // }

          return sortMessages([...prev, newMessage]);
        });
        setTimeout(() => {
          flatListRef.current?.scrollToEnd({animated: true});
        }, 400);
      },
      onSubscribed: () => console.log(`Subscribed to ${channel}`),
      onError: (ctx: any) => console.error("Subscription error:", ctx),
    };

    subscribe(channel, handlers);
    return () => unsubscribe(channel);
  }, [activeBotId, subscribe, unsubscribe, user?.id]);

  useEffect(() => {
    const keyboardDidShowListener = Keyboard.addListener(
      "keyboardDidShow",
      () => {
        if (isAtBottom) {
          scrollToBottom();
        }
      },
    );

    return () => {
      keyboardDidShowListener.remove();
    };
  }, [isAtBottom, scrollToBottom]);

  return (
    <View style={{flex: 1}}>
      <RoomList
        bot={botsResponse?.data.find((b: any) => b.id === bot)}
        setShowBotModal={() => setShowBotModal(true)}
      />

      {isLoadingMessages ? (
        <View style={styles.loadingOverlay}>
          <ActivityIndicator size="large" color="#fff" />
        </View>
      ) : (
        <FlatList
          ref={flatListRef}
          data={messages}
          keyExtractor={item => item.id}
          renderItem={({item}) => (
            <MessageItem
              item={item}
              user={user as unknown as IUser}
              type={ChatTabEnum.JFox}
            />
          )}
          showsVerticalScrollIndicator={false}
          contentContainerStyle={{
            flexGrow: 1,
            justifyContent: "flex-end",
            paddingBottom: 10,
          }}
          keyboardShouldPersistTaps="handled"
          onContentSizeChange={() => {
            if (isAtBottom) {
              flatListRef.current?.scrollToEnd({animated: true});
            }
          }}
          onScroll={e => {
            const {layoutMeasurement, contentOffset, contentSize} =
              e.nativeEvent;
            const paddingToBottom = 20;
            const isBottom =
              layoutMeasurement.height + contentOffset.y >=
              contentSize.height - paddingToBottom;
            setIsAtBottom(isBottom);
          }}
          scrollEventThrottle={16}
        />
      )}

      <ChatInput
        value={input}
        isPending={isPending}
        onChangeText={setInput}
        onSend={handleSendMessage}
        type="bot"
      />

      <BotModal
        isVisible={showBotModal}
        botList={botsResponse?.data}
        onClose={() => setShowBotModal(false)}
        onSelectBot={bot => {
          selectBot(bot.id);
          setShowBotModal(false);
        }}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  loadingOverlay: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
});

export default ChatBot;
