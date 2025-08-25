import {api} from "./api";
import {EarnTaskListResponse} from "./type";
import { InvalidatesTagsEnum } from "../constants/invalidates-tags";

export const missionApi = api.injectEndpoints({
  endpoints: builder => ({
    // GET: /api/tasks?status=active&type=game
    getTask: builder.query<any[], {status?: string; type?: string}>({
      query: params => ({
        url: "/tasks",
        method: "GET",
        params, // tự map thành query string
      }),
      providesTags: [InvalidatesTagsEnum.GAME],
    }),

    // POST: /api/tasks/init
    initTask: builder.mutation<any, {taskId: string}>({
      query: body => ({
        url: "/tasks/init",
        method: "POST",
        body,
      }),
    }),

    // GET: /api/tasks/earn?taskId=abc&userId=xyz
    getEarnTask: builder.query<
      EarnTaskListResponse,
      {page: number; limit: number,lang:string}
    >({
      query: params => ({
        url: "/tasks/earn",
        method: "GET",
        params,
      }),
      providesTags: [InvalidatesTagsEnum.TASKS],
    }),

    // PUT: /api/tasks/start/{userTaskId}?extra=abc
    startTask: builder.mutation<any, {userTaskId: string; extra?: string}>({
      query: ({userTaskId, ...params}) => ({
        url: `/tasks/start/${userTaskId}`,
        method: "PUT",
        params,
      }),
      invalidatesTags: [InvalidatesTagsEnum.TASKS],
    }),

    // PUT: /api/tasks/claim/{userTaskId}?reward=true
    claimTask: builder.mutation<any, {userTaskId: string}>({
      query: ({userTaskId, ...params}) => ({
        url: `/tasks/claim/${userTaskId}`,
        method: "PUT",
        params,
      }),
      invalidatesTags: [InvalidatesTagsEnum.TASKS, InvalidatesTagsEnum.GAME]
    }),
  }),
  overrideExisting: false,
});
export const {
  useGetTaskQuery,
  useInitTaskMutation,
  useGetEarnTaskQuery,
  useStartTaskMutation,
  useClaimTaskMutation,
} = missionApi;
