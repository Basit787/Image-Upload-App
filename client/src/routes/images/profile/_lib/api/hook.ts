import {
  queryOptions,
  useMutation,
  useQueryClient,
  useSuspenseQuery,
} from "@tanstack/react-query";
import { useToast } from "@/hooks/use-toast";
import { useAuthStore } from "@/routes/(auth)/_lib/utils";
import {
  deleteAccount,
  fetchProfile,
  removeAvatar,
  updatePassword,
  updateProfile,
  uploadAvatar,
} from "./api";

export const profileQueryOptions = queryOptions({
  queryKey: ["profile"],
  queryFn: fetchProfile,
});

export const useProfile = () => {
  return useSuspenseQuery(profileQueryOptions);
};

export const useUpdateProfile = () => {
  const queryClient = useQueryClient();
  const { successToast, errorToast } = useToast();

  return useMutation({
    mutationFn: updateProfile,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["profile"] });
      successToast("User profile updated");
    },
    onError: (error) => errorToast(error, "Failed to update user profile"),
  });
};

export const useUpdatePassword = () => {
  const { successToast, errorToast } = useToast();

  return useMutation({
    mutationFn: updatePassword,
    onSuccess: () => successToast("Password updated successfully"),
    onError: (error) => errorToast(error, "Failed to update the password"),
  });
};

export const useDeleteAccount = () => {
  const logout = useAuthStore((state) => state.logout);
  const { successToast, errorToast } = useToast();

  return useMutation({
    mutationFn: deleteAccount,
    onSuccess: () => {
      logout();
      successToast("Account deleted successfully");
    },
    onError: (error) => errorToast(error, "Failed to delete account"),
  });
};

export const useUploadAvatar = () => {
  const queryClient = useQueryClient();
  const { successToast, errorToast } = useToast();

  return useMutation({
    mutationFn: uploadAvatar,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["profile"] });
      successToast("Profile photo updated");
    },
    onError: (error) => errorToast(error, "Could not update the profile photo"),
  });
};

export const useRemoveAvatar = () => {
  const queryClient = useQueryClient();
  const { successToast, errorToast } = useToast();

  return useMutation({
    mutationFn: removeAvatar,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["profile"] });
      successToast("Profile photo removed");
    },
    onError: (error) => errorToast(error, "Could not remove the profile photo"),
  });
};
