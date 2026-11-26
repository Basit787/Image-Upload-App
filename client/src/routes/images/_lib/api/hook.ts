import {
  queryOptions,
  useMutation,
  useQueryClient,
  useSuspenseQuery,
} from "@tanstack/react-query";
import { useToast } from "@/hooks/use-toast";
import { fetchImages, moveImageToBin, uploadImage } from "./api";

export const imagesQueryOptions = queryOptions({
  queryKey: ["image"],
  queryFn: fetchImages,
});

export const useImages = () => {
  return useSuspenseQuery(imagesQueryOptions);
};

export const useUploadImage = () => {
  const queryClient = useQueryClient();
  const { successToast, errorToast } = useToast();

  return useMutation({
    mutationFn: uploadImage,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["image"] });

      successToast("Image added successfully");
    },
    onError: (error) => errorToast(error, "Failed to add image"),
  });
};

export const useMoveImageToBin = () => {
  const queryClient = useQueryClient();
  const { successToast, errorToast } = useToast();

  return useMutation({
    mutationFn: moveImageToBin,
    onSuccess: () => {
      queryClient.invalidateQueries({
        predicate: (query) => ["image", "bin"].includes(String(query.queryKey[0])),
      });

      successToast("Image moved to bin");
    },
    onError: (error) => errorToast(error, "Uh oh! Something went wrong."),
  });
};
