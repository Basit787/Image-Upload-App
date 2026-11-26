import type { ImageType } from "@/routes/images/_lib/components/image-tile";
import { apiClient, createApiError, toApiError } from "@/lib/api-client";

export type BinImage = ImageType & { deletedAt: string; purgeAt: string };
type CountBody = { message: string; count: number };

export const fetchBinImages = async (): Promise<BinImage[]> => {
  try {
    const response = await apiClient
      .client()
      .get<{ message: string; result: BinImage[] }>("/image/bin");

    if (!response.ok) {
      throw createApiError(response.message, response.status);
    }

    return response.data.result;
  } catch (error) {
    throw toApiError(error, "Failed to load the bin");
  }
};

export const restoreImages = async (ids: string[]): Promise<CountBody> => {
  try {
    const response = await apiClient
      .client()
      .post<CountBody>("/image/restore", { ids });

    if (!response.ok) {
      throw createApiError(response.message, response.status);
    }

    return response.data;
  } catch (error) {
    throw toApiError(error, "Failed to restore images");
  }
};

export const deleteImagesForever = async (ids: string[]): Promise<CountBody> => {
  try {
    const response = await apiClient
      .client()
      .post<CountBody>("/image/bin/delete", { ids });

    if (!response.ok) {
      throw createApiError(response.message, response.status);
    }

    return response.data;
  } catch (error) {
    throw toApiError(error, "Failed to delete images");
  }
};

export const emptyBin = async (): Promise<CountBody> => {
  try {
    const response = await apiClient.client().delete<CountBody>("/image/bin");

    if (!response.ok) {
      throw createApiError(response.message, response.status);
    }

    return response.data;
  } catch (error) {
    throw toApiError(error, "Failed to empty the bin");
  }
};
