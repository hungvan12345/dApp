import React, {useCallback, useEffect, useRef, useState} from "react";
import {FlatList, View, ActivityIndicator, Keyboard} from "react-native";
import {styles} from "./styles";
import RoomList from "./components/RoomList";
import MessageItem from "./components/MessageItem";
import ChatInput from "./components/ChatInput";
import BotModal from "./components/BotModal";
import {useChatCentrifuge} from "@/src/hooks/useCentrifuge";
import {useAppSelector} from "@/src/hooks/useAppSelector";
import {
  useGetChatQuery,
  useJoinChatMutation,
  useLazyGetMessagesQuery,
  useSendMessageMutation,
} from "@/src/services/chat.api";
import {ChatTabEnum, MessageStatusEnum} from "@/src/constants/enum";
import {sortMessages} from "@/src/utils";
import {ErrorContext, PublicationContext} from "centrifuge";
import {IChat, IMessage, IUser} from "@/src/services/type";
import {useNetwork} from "@/src/provider/NetworkProvider";
import {useAppDispatch} from "@/src/hooks/useAppDispatch";
import {useLazyGetMeQuery} from "@/src/services/auth.api";
import {setMe} from "@/src/store/slices/authSlice";

const ChatCommunity = () => {
  const dispatch = useAppDispatch();
  const user = useAppSelector(state => state.auth.user);
  const flatListRef = useRef<FlatList>(null);
  const [getMe] = useLazyGetMeQuery();

  const [messages, setMessages] = useState<IMessage[]>([]);
  const [input, setInput] = useState("");
  const [rooms, setRooms] = useState<IChat[]>([]);
  const [activeRoomId, setActiveRoomId] = useState<string | null>(null);
  const [showBotModal, setShowBotModal] = useState(false);
  const [isLoadingMessages, setIsLoadingMessages] = useState(false);
  const [isActionLoading, setIsActionLoading] = useState(false);
  const [isAtBottom, setIsAtBottom] = useState(true);
  const {isConnected} = useNetwork();
  const {
    data: channelsResponse,
    error: channelsError,
    isLoading: isLoadingRooms,
    refetch,
  } = useGetChatQuery({});
  const [joinChat] = useJoinChatMutation();
  const [sendMessage] = useSendMessageMutation();
  const [getAllMessage] = useLazyGetMessagesQuery();
  const {subscribe, unsubscribe} = useChatCentrifuge();

  useEffect(() => {
    if (channelsResponse?.data) {
      setRooms(
        channelsResponse.data.map((channel: IChat) => ({
          id: channel.id,
          name: channel.name,
          avatar: channel.thumbnail,
          description: channel.description,
          isFavorite: false,
          metadata: channel.metadata,
        })),
      );
    }
  }, [channelsResponse]);

  const scrollToBottom = useCallback((animated = true) => {
    setTimeout(() => {
      flatListRef.current?.scrollToEnd({animated});
    }, 300);
  }, []);

  const handleSendMessage = async () => {
    if (!input.trim() || !activeRoomId) return;

    const tempId = `temp-${Date.now()}`;
    const userMessage: IMessage = {
      id: tempId,
      senderId: user.id,
      chatId: activeRoomId,
      content: input.trim(),
      type: "text",
      isRead: true,
      createdAt: new Date(),
      isSending: true,
      status: MessageStatusEnum.SENDING,
      sender: {
        id: user.id,
        firstName: user.firstName || user.name,
        lastName: user.lastName,
        avatar: user.avatar,
        pointsBalance: 0,
      },
    };

    setInput("");
    setMessages(prev => sortMessages([...prev, userMessage]));
    scrollToBottom();

    try {
      await sendMessage({
        chatId: activeRoomId,
        content: input.trim(),
        type: "text",
      }).unwrap();
    } catch (error) {
      console.error("Send message failed:", error); // ✅ NOTE: Thêm bắt lỗi gửi tin
      // setMessages(prev =>
      //   prev.map(msg =>
      //     msg.id === tempId
      //       ? {...msg, isSending: false, status: MessageStatusEnum.FAILED}
      //       : msg,
      //   ),
      // );
    }
  };
  const handleSendGiphy = useCallback(
    async (url: string) => {
      if (!url.trim() || !activeRoomId) return;

      const tempId = `temp-${Date.now()}`;
      const userMessage: IMessage = {
        id: tempId,
        senderId: user.id,
        chatId: activeRoomId,
        content: url.trim(),
        type: "gif",
        isRead: true,
        createdAt: new Date(),
        isSending: true,
        status: MessageStatusEnum.SENDING,
        sender: {
          id: user.id,
          firstName: user.firstName || user.name,
          lastName: user.lastName,
          avatar: user.avatar,
          pointsBalance: 0,
        },
      };

      setInput("");
      setMessages(prev => sortMessages([...prev, userMessage]));
      scrollToBottom();

      try {
        await sendMessage({
          chatId: activeRoomId,
          content: url.trim(),
          type: "gif",
        }).unwrap();
      } catch (error) {
        console.error("Send message failed:", error); // ✅ NOTE: Thêm bắt lỗi gửi tin
      }
    },
    [
      activeRoomId,
      scrollToBottom,
      sendMessage,
      user?.id,
      user?.avatar,
      user?.firstName,
      user?.lastName,
      user?.name,
    ],
  );

  const selectRoom = useCallback(
    async (roomId: string) => {
      if (activeRoomId === roomId) return;

      setIsActionLoading(true);
      try {
        const response = await joinChat({chatId: roomId}).unwrap();
        setActiveRoomId(roomId);

        setIsLoadingMessages(true);
        const messagesResponse = await getAllMessage({
          chatId: response.data.id,
          page: 1,
          limit: 50,
        }).unwrap();

        setMessages(sortMessages(messagesResponse.data.items));
        setTimeout(() => scrollToBottom(false), 200);
      } catch (error) {
        console.error("Failed to join chat or fetch messages:", error); // ✅ NOTE: Bắt lỗi join chat
        setMessages([]);
      } finally {
        setIsActionLoading(false);
        setIsLoadingMessages(false);
      }
    },
    [activeRoomId, joinChat, getAllMessage, scrollToBottom],
  );
  useEffect(() => {
    const refetchData = async () => {
      try {
        // dispatch(api.util.invalidateTags([InvalidatesTagsEnum.USER]));
        const {data} = await getMe().unwrap();
        dispatch(setMe(data));
        refetch();
        if (channelsResponse?.data?.length && !activeRoomId) {
          selectRoom(channelsResponse.data[0].id);
        }
        console.log("🔄 Refetched all APIs after network recovery");
      } catch (error) {
        console.error("Error during refetch:", error);
      }
    };

    if (isConnected) {
      refetchData();
    }
  }, [
    isConnected,
    activeRoomId,
    channelsResponse?.data,
    dispatch,
    refetch,
    selectRoom,
    getMe,
  ]);
  useEffect(() => {
    if (channelsError) {
      console.warn("Error loading channels:", channelsError); // ✅ NOTE: Bắt lỗi khi fetch danh sách phòng
      return;
    }

    if (channelsResponse?.data?.length && !activeRoomId) {
      const firstChannel = channelsResponse.data[0];
      selectRoom(firstChannel.id);
    }
  }, [channelsResponse, channelsError, activeRoomId, selectRoom]);

  useEffect(() => {
    if (!activeRoomId) return;

    const channel = `$jfox-game-${activeRoomId}`;
    const handlers = {
      onPublication: (ctx: PublicationContext) => {
        const newMessage = ctx.data?.data?.message as IMessage;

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

          return sortMessages([...prev, newMessage]);
        });
      },
      onSubscribed: () => console.log(`Subscribed to ${channel}`),
      onError: (ctx: ErrorContext) => {
        console.error("Subscription error:", ctx); // ✅ NOTE: Bắt lỗi khi kết nối Centrifuge
      },
    };

    subscribe(channel, handlers);
    return () => unsubscribe(channel);
  }, [activeRoomId, subscribe, unsubscribe, user?.id]);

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
      <View style={styles.container}>
        <RoomList
          bot={rooms.find(r => r.id === activeRoomId)}
          setShowBotModal={() => setShowBotModal(true)}
        />

        {isLoadingMessages ? (
          <View
            style={{flex: 1, justifyContent: "center", alignItems: "center"}}>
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
                type={ChatTabEnum.Community}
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
                scrollToBottom();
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
          onChangeText={setInput}
          onSend={handleSendMessage}
          handleSendGiphy={handleSendGiphy}
          type="community"
        />
      </View>

      <BotModal
        isVisible={showBotModal}
        botList={rooms}
        onClose={() => setShowBotModal(false)}
        onSelectBot={room => {
          selectRoom(room.id);
          setShowBotModal(false);
        }}
      />
    </View>
  );
};

export default ChatCommunity;
