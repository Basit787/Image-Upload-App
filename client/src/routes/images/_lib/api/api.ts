import type { ImageType } from "@/routes/images/_lib/components/image-tile";
import {
  API_BASE_URL,
  apiClient,
  createApiError,
  toApiError,
} from "@/lib/api-client";

type ResultBody<T> = { message: string; result: T };

export const fetchImages = async (): Promise<ImageType[]> => {
  try {
    const response = await apiClient
      .client()
      .get<ResultBody<ImageType[]>>("/image/getAllImages");

    if (!response.ok) {
      throw createApiError(response.message, response.status);
    }

    return response.data.result;
  } catch (error) {
    throw toApiError(error, "Failed to load images");
  }
};

export const uploadImage = async (file: File): Promise<ImageType> => {
  try {
    const formData = new FormData();
    formData.append("image", file);

    const response = await apiClient
      .client()
      .post<ResultBody<ImageType>>("/image/uploadImage", formData);

    if (!response.ok) {
      throw createApiError(response.message, response.status);
    }

    return response.data.result;
  } catch (error) {
    throw toApiError(error, "Failed to add image");
  }
};

export const moveImageToBin = async (id: string): Promise<ImageType> => {
  try {
    const response = await apiClient
      .client()
      .delete<ResultBody<ImageType>>(`/image/deleteImage/${id}`);

    if (!response.ok) {
      throw createApiError(response.message, response.status);
    }

    return response.data.result;
  } catch (error) {
    throw toApiError(error, "Failed to move the image to the bin");
  }
};

// The API answers with Content-Disposition: attachment, so a plain link downloads in place.
export const downloadImageUrl = (id: string) =>
  `${API_BASE_URL}/image/download/${id}`;
