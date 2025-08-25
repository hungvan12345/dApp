import { api } from "./api";

const uploadApi = api.injectEndpoints({
  endpoints: (builder) => ({
    upload: builder.mutation<void, FormData>({
      query: (formData) => ({
        url: '/upload',
        method:"POST",
        body: formData,
      }),
    }),
  }),
  overrideExisting: true,
});

export const {
  useUploadMutation,
} = uploadApi;