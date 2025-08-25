
import { InvalidatesTagsEnum } from "../constants/invalidates-tags";
import { api } from "./api";
import { MeRespone, User } from "./type";

interface LoginRequest {
  email: string;
  password: string;
}
interface LoginSocialRequest {
  token: string;
  action: "login";
  timezone: string;
  state?: string;
}

interface LoginResponse {
  token: string;
  user: User;
}

const authApi = api.injectEndpoints({
  endpoints: (builder) => ({
    login: builder.mutation<LoginResponse, LoginRequest>({
      query: ({ email, password }) => ({
        url: "/auth/login",
        method: "POST",
        body: { email, password },
      }),
    }),
    getMe: builder.query<MeRespone, void>({
      query: () => "/auth/me",
      providesTags: [InvalidatesTagsEnum.USER]
    }),
    loginGoogle: builder.query<any, LoginSocialRequest>({
      query: (params) => `/api/auth/login/google${params}`,
    }),
    register: builder.mutation<
      void,
      {
        firstName: string;
        lastName: string;
        email: string;
        password: string;
        timezone: string;
        ref?: string;
      }
    >({
      query: ({ firstName, lastName, email, password, timezone, ref }) => ({
        url: "/auth/register",
        method: "POST",
        body: { firstName, lastName, email, password, timezone, ref },
      }),
    }),
    unsyncSocial: builder.mutation<
      void,
      { socialType: string; socialId: string }
    >({
      query: ({ socialType, socialId }) => ({
        url: "auth/unsync-social",
        method: "POST",
        body: { socialType, socialId },
      }),
    }),
  }),
  overrideExisting: false,
});

export const {
  useLoginMutation,
  useLazyGetMeQuery,
  useLazyLoginGoogleQuery,
  useGetMeQuery,
  useRegisterMutation,
  useUnsyncSocialMutation,
} = authApi;
