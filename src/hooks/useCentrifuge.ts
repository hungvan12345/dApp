/* eslint-disable no-console */
import {useState, useEffect, useCallback, useRef, useMemo} from "react";
import {
  Centrifuge,
  Subscription,
  SubscriptionEvents,
  ConnectingContext,
  ConnectedContext,
  DisconnectedContext,
  ErrorContext,
  PublicationContext,
  SubscribedContext,
  SubscribingContext,
  UnsubscribedContext,
  JoinContext,
  LeaveContext,
  PresenceResult,
} from "centrifuge";
import {
  useCreateRealtimeTokenMutation,
  useCreateSubscriptionTokenMutation,
} from "../services/chat.api";
import {CENTRIFUGE_WS_URL} from "../constants/env";
import { useNetwork } from "../provider/NetworkProvider";

interface UseCentrifugeOptions {
  wsUrl: string;
  getConnectionToken: () => Promise<string>;
  getSubscriptionToken?: (channel: string) => Promise<string>;
  onConnecting?: (ctx: ConnectingContext) => void;
  onConnected?: (ctx: ConnectedContext) => void;
  onDisconnected?: (ctx: DisconnectedContext) => void;
  onError?: (ctx: ErrorContext) => void;
}

interface SubscriptionHandlers {
  onSubscribed?: (ctx: SubscribedContext) => void;
  onSubscribing?: (ctx: SubscribingContext) => void;
  onUnsubscribed?: (ctx: UnsubscribedContext) => void;
  onPublication?: (ctx: PublicationContext) => void;
  onJoin?: (ctx: JoinContext) => void;
  onLeave?: (ctx: LeaveContext) => void;
  onError?: (ctx: ErrorContext) => void;
  onPresence?: (state: PresenceResult) => void;
  onHistory?: (publications: Array<{data: any}>) => void;
}

interface CentrifugeState {
  isConnected: boolean;
  subscriptions: Map<string, Subscription>;
}

interface PresenceState {
  [channel: string]: any;
}

export function useCentrifuge(options: UseCentrifugeOptions) {
  const centrifugeRef = useRef<Centrifuge | null>(null);
  const [state, setState] = useState<CentrifugeState>({
    isConnected: false,
    subscriptions: new Map(),
  });
  const [presence, setPresence] = useState<PresenceState>({});
  const subscriptionsRef = useRef(state.subscriptions);
  const { isConnected: isNetworkConnected } = useNetwork();
  useEffect(() => {
    subscriptionsRef.current = state.subscriptions;
  }, [state.subscriptions]);

  useEffect(() => {
    let isUnmounted = false;

    const initCentrifuge = async () => {
      try {
        if (!isNetworkConnected) {
          console.warn("🛑 No internet connection. Skipping Centrifuge connect.");
          return;
        }
        const centrifuge = new Centrifuge(options.wsUrl, {
          getToken: options.getConnectionToken,
        });

        centrifugeRef.current = centrifuge;

        const handleEvent = (event: keyof UseCentrifugeOptions, ctx: any) => {
          if (isUnmounted) return;

          console.log(`${event} event`, ctx);
          if (event === "onConnecting") {
            setState(prev => ({...prev, isConnected: false}));
          }
          if (event === "onConnected") {
            setState(prev => ({...prev, isConnected: true}));
          }
          if (event === "onDisconnected") {
            setState(prev => ({...prev, isConnected: false}));
          }

          const handler = options[event];
          if (typeof handler === "function") {
            handler(ctx);
          }
        };

        const handlers = {
          connecting: (ctx: ConnectingContext) =>
            handleEvent("onConnecting", ctx),
          connected: (ctx: ConnectedContext) =>
            handleEvent("onConnected", ctx),
          disconnected: (ctx: DisconnectedContext) =>
            handleEvent("onDisconnected", ctx),
          error: (ctx: ErrorContext) => {
            console.error("Centrifuge error", ctx);
            if (ctx.error.code === 1) centrifuge.disconnect();
            options.onError?.(ctx);
          },
        };

        Object.entries(handlers).forEach(([event, handler]) =>
          centrifuge.on(event as keyof typeof handlers, handler),
        );

        // 🔧 Wrap in try-catch
        try {
          centrifuge.connect();
        } catch (err) {
          console.error("Failed to connect to Centrifuge", err);
        }

      } catch (err) {
        console.error("Error initializing Centrifuge", err);
      }
    };

    initCentrifuge();

    return () => {
      isUnmounted = true;
      const centrifuge = centrifugeRef.current;
      if (centrifuge) {
        centrifuge.disconnect();
        centrifuge.removeAllListeners();
      }
    };
  }, [isNetworkConnected, options]);

  const fetchPresence = useCallback(async (channel: string) => {
    const subscription = subscriptionsRef.current.get(channel);
    if (!subscription) throw new Error(`Not subscribed to channel ${channel}`);
    try {
      const presenceData = await subscription.presence();
      setPresence(prev => ({...prev, [channel]: presenceData}));
      return presenceData;
    } catch (error) {
      console.error(`Failed to get presence for ${channel}`, error);
      throw error;
    }
  }, []);

  const fetchHistory = useCallback(async (channel: string, limit = 10) => {
    const subscription = subscriptionsRef.current.get(channel);
    if (!subscription) throw new Error(`Not subscribed to channel ${channel}`);
    try {
      const history = await subscription.history({limit});
      return history.publications;
    } catch (error) {
      console.error(`Failed to get history for ${channel}`, error);
      throw error;
    }
  }, []);

  const subscribe = useCallback(
    async (channel: string, handlers: SubscriptionHandlers = {}) => {
      const centrifuge = centrifugeRef.current;
      if (!centrifuge) throw new Error("Centrifuge not initialized");

      if (subscriptionsRef.current.has(channel)) {
        console.warn(`Already subscribed to channel: ${channel}`);
        return subscriptionsRef.current.get(channel);
      }

      if (!options.getSubscriptionToken) {
        throw new Error(
          "getSubscriptionToken function is required for subscriptions",
        );
      }

      try {
        const token = await options.getSubscriptionToken(channel);
        const subscription = centrifuge.newSubscription(channel, {
          token,
          getToken: () => options.getSubscriptionToken!(channel),
        });

        const subscriptionHandlers: Partial<SubscriptionEvents> = {
          subscribed: ctx => handlers.onSubscribed?.(ctx),
          subscribing: ctx => handlers.onSubscribing?.(ctx),
          unsubscribed: ctx => {
            setState(prev => {
              const newSubscriptions = new Map(prev.subscriptions);
              newSubscriptions.delete(channel);
              return {...prev, subscriptions: newSubscriptions};
            });
            setPresence(prev => {
              const {[channel]: _, ...rest} = prev;
              return rest;
            });
            handlers.onUnsubscribed?.(ctx);
          },
          publication: ctx => handlers.onPublication?.(ctx),
          join: ctx => {
            setPresence(prev => ({
              ...prev,
              [channel]: {
                ...(prev[channel] || {}),
                [ctx.info.client]: ctx.info,
              },
            }));
            handlers.onJoin?.(ctx);
          },
          leave: ctx => {
            setPresence(prev => {
              const {[ctx.info.client]: _, ...rest} = prev[channel] || {};
              return {...prev, [channel]: rest};
            });
            handlers.onLeave?.(ctx);
          },
          error: ctx => handlers.onError?.(ctx),
        };

        Object.entries(subscriptionHandlers).forEach(([event, handler]) =>
          subscription.on(event as keyof SubscriptionEvents, handler),
        );

        subscription.subscribe();

        setState(prev => {
          const newSubscriptions = new Map(prev.subscriptions);
          newSubscriptions.set(channel, subscription);
          return {...prev, subscriptions: newSubscriptions};
        });

        return subscription;
      } catch (error) {
        console.error(`Failed to subscribe to ${channel}`, error);
        throw error;
      }
    },
    [options],
  );

  const unsubscribe = useCallback((channel: string) => {
    const centrifuge = centrifugeRef.current;
    const subscription = subscriptionsRef.current.get(channel);
    if (centrifuge && subscription) {
      subscription.unsubscribe();
      centrifuge.removeSubscription(subscription);
      setState(prev => {
        const newSubscriptions = new Map(prev.subscriptions);
        newSubscriptions.delete(channel);
        return {...prev, subscriptions: newSubscriptions};
      });
    }
  }, []);

  const unsubscribeAll = useCallback(() => {
    const centrifuge = centrifugeRef.current;
    if (!centrifuge) return;
    subscriptionsRef.current.forEach(sub => {
      sub.unsubscribe();
      centrifuge.removeSubscription(sub);
    });
    setState(prev => ({...prev, subscriptions: new Map()}));
  }, []);

  const publish = useCallback(async (channel: string, data: any) => {
    const subscription = subscriptionsRef.current.get(channel);
    if (!subscription) throw new Error(`Not subscribed to channel ${channel}`);
    return subscription.publish(data);
  }, []);

  return {
    centrifuge: centrifugeRef.current!,
    isConnected: state.isConnected,
    subscriptions: state.subscriptions,
    presence,
    subscribe,
    unsubscribe,
    unsubscribeAll,
    publish,
    fetchPresence,
    fetchHistory,
  };
}

export function useChatCentrifuge() {
  const [createConnectionToken] = useCreateRealtimeTokenMutation();
  const [createSubscriptionToken] = useCreateSubscriptionTokenMutation();

  const getConnectionToken = useMemo(
    () => async () => {
      const res = await createConnectionToken().unwrap();
      return res.data.token;
    },
    [createConnectionToken],
  );

  const getSubscriptionToken = useMemo(
    () => async (channel: string) => {
      const res = await createSubscriptionToken({channel}).unwrap();
      return res.data.token;
    },
    [createSubscriptionToken],
  );

  const options = useMemo(
    () => ({
      wsUrl: CENTRIFUGE_WS_URL,
      getConnectionToken,
      getSubscriptionToken,
    }),
    [getConnectionToken, getSubscriptionToken],
  );

  return useCentrifuge(options);
}
