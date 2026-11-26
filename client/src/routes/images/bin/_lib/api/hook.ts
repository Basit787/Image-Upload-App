import {
  queryOptions,
  useMutation,
  useQueryClient,
  useSuspenseQuery,
} from "@tanstack/react-query";
import { useToast } from "@/hooks/use-toast";
import { pluralize } from "@/lib/utils";
import {
  deleteImagesForever,
  emptyBin,
  fetchBinImages,
  restoreImages,
} from "./api";

export const binImagesQueryOptions = queryOptions({
  queryKey: ["bin"],
  queryFn: fetchBinImages,
});

const affectsBin = (key: unknown) => ["image", "bin"].includes(String(key));

export const useBinImages = () => {
  return useSuspenseQuery(binImagesQueryOptions);
};

export const useRestoreImages = () => {
  const queryClient = useQueryClient();
  const { successToast, errorToast } = useToast();

  return useMutation({
    mutationFn: restoreImages,
    onSuccess: (result) => {
      queryClient.invalidateQueries({
        predicate: (query) => affectsBin(query.queryKey[0]),
      });

      successToast(`${pluralize(result.count, "image")} restored to your gallery`);
    },
    onError: (error) => errorToast(error, "Could not restore the images"),
  });
};

export const useDeleteImagesForever = () => {
  const queryClient = useQueryClient();
  const { successToast, errorToast } = useToast();

  return useMutation({
    mutationFn: deleteImagesForever,
    onSuccess: (result) => {
      queryClient.invalidateQueries({
        predicate: (query) => affectsBin(query.queryKey[0]),
      });

      successToast(`${pluralize(result.count, "image")} deleted forever`);
    },
    onError: (error) => errorToast(error, "Could not delete the images"),
  });
};

export const useEmptyBin = () => {
  const queryClient = useQueryClient();
  const { successToast, errorToast } = useToast();

  return useMutation({
    mutationFn: emptyBin,
    onSuccess: () => {
      queryClient.invalidateQueries({
        predicate: (query) => affectsBin(query.queryKey[0]),
      });

      successToast("Bin emptied");
    },
    onError: (error) => errorToast(error, "Could not empty the bin"),
  });
};
