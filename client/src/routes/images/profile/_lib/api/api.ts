import { apiClient, createApiError, toApiError } from "@/lib/api-client";

export type User = {
  id: string;
  name: string;
  email: string;
  image: string | null;
};

export type PasswordPayload = { currentPassword: string; newPassword: string };

export const fetchProfile = async (): Promise<User> => {
  try {
    const response = await apiClient
      .client()
      .get<{ message: string; result: User }>("/users/getUserDetails");

    if (!response.ok) {
      throw createApiError(response.message, response.status);
    }

    return response.data.result;
  } catch (error) {
    throw toApiError(error, "Failed to load your profile");
  }
};

export const updateProfile = async (name: string): Promise<void> => {
  try {
    const response = await apiClient.client().post("/auth/update-user", { name });

    if (!response.ok) {
      throw createApiError(response.message, response.status);
    }
  } catch (error) {
    throw toApiError(error, "Failed to update user profile");
  }
};

export const updatePassword = async (payload: PasswordPayload): Promise<void> => {
  try {
    const response = await apiClient
      .client()
      .post("/auth/change-password", { ...payload, revokeOtherSessions: true });

    if (!response.ok) {
      throw createApiError(response.message, response.status);
    }
  } catch (error) {
    throw toApiError(error, "Failed to update the password");
  }
};

export const deleteAccount = async (password: string): Promise<void> => {
  try {
    const response = await apiClient.client().post("/e", { password });

    if (!response.ok) {
      throw createApiError(response.message, response.status);
    }
  } catch (error) {
    throw toApiError(error, "Failed to delete account");
  }
};

export const uploadAvatar = async (file: File): Promise<void> => {
  try {
    const formData = new FormData();
    formData.append("image", file);

    const response = await apiClient.client().post("/users/avatar", formData);

    if (!response.ok) {
      throw createApiError(response.message, response.status);
    }
  } catch (error) {
    throw toApiError(error, "Failed to update the profile photo");
  }
};

export const removeAvatar = async (): Promise<void> => {
  try {
    const response = await apiClient.client().delete("/users/avatar");

    if (!response.ok) {
      throw createApiError(response.message, response.status);
    }
  } catch (error) {
    throw toApiError(error, "Failed to remove the profile photo");
  }
};
