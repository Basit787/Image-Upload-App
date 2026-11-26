import { AppDialog } from "@/components/common/app-dialog";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { useUploadImage } from "@/routes/images/_lib/api/hook";
import { zodResolver } from "@hookform/resolvers/zod";
import { ImagePlus, Loader2, Upload, X } from "lucide-react";
import { useCallback, useEffect, useState } from "react";
import type { ReactNode } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";

const ACCEPTED_TYPES = ["image/jpeg", "image/jpg", "image/png", "image/webp"];

const FormSchema = z.object({
  image: z
    .custom<File>((file) => file instanceof File, {
      message: "Please upload a valid file",
    })
    .refine((file) => file.size < 2 * 1024 * 1024, {
      message: "Image should be less than 2MB",
    })
    .refine((file) => ACCEPTED_TYPES.includes(file.type), {
      message: "Only .jpg, .jpeg, .png, and .webp formats are supported",
    }),
});

const ImageUpload = ({ trigger }: { trigger?: ReactNode }) => {
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [dialogOpen, setDialogOpen] = useState<boolean>(false);
  const [isDragging, setIsDragging] = useState(false);

  const form = useForm<z.infer<typeof FormSchema>>({
    resolver: zodResolver(FormSchema),
    defaultValues: {
      image: undefined,
    },
  });
  const selected = form.watch("image");

  const reset = useCallback(() => {
    form.reset();
    setPreviewUrl(null);
  }, [form]);

  const { mutate, isPending } = useUploadImage();

  const onSubmit = useCallback(
    (data: z.infer<typeof FormSchema>) => {
      mutate(data.image, {
        onSuccess: () => {
          setDialogOpen(false);
          reset();
        },
      });
    },
    [mutate, reset]
  );

  useEffect(() => {
    return () => {
      if (previewUrl) URL.revokeObjectURL(previewUrl);
    };
  }, [previewUrl]);

  return (
    <AppDialog
      open={dialogOpen}
      onOpenChange={(open) => {
        setDialogOpen(open);
        if (!open) reset();
      }}
      title="Upload image"
      description="Add a photo from your device to your gallery."
      trigger={
        trigger ?? (
          <Button className="bg-brand rounded-full text-white shadow-md shadow-primary/25 hover:opacity-90">
            <ImagePlus />
            Upload
          </Button>
        )
      }
    >
      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-5">
          <FormField
            control={form.control}
            name="image"
            render={({ field }) => {
              const pick = (file: File | undefined) => {
                if (!file) return;
                field.onChange(file);
                setPreviewUrl(URL.createObjectURL(file));
              };

              return (
                <FormItem>
                  <FormLabel
                    htmlFor="image-upload"
                    onDragOver={(e) => {
                      e.preventDefault();
                      setIsDragging(true);
                    }}
                    onDragLeave={() => setIsDragging(false)}
                    onDrop={(e) => {
                      e.preventDefault();
                      setIsDragging(false);
                      pick(e.dataTransfer.files[0]);
                    }}
                    className={cn(
                      "block cursor-pointer overflow-hidden rounded-xl border-2 border-dashed transition-colors",
                      isDragging
                        ? "border-primary bg-primary/5"
                        : "border-border hover:border-primary/60 hover:bg-muted/50"
                    )}
                  >
                    {previewUrl ? (
                      <div className="relative bg-muted">
                        <img
                          src={previewUrl}
                          alt="Preview"
                          className="mx-auto max-h-64 w-full object-contain"
                        />
                        <Button
                          variant="secondary"
                          size="icon"
                          type="button"
                          aria-label="Remove image"
                          className="absolute top-2 right-2 size-8 rounded-full shadow"
                          onClick={reset}
                        >
                          <X />
                        </Button>
                      </div>
                    ) : (
                      <div className="flex flex-col items-center justify-center gap-3 px-6 py-12 text-center">
                        <span className="flex size-12 items-center justify-center rounded-full bg-primary/10 text-primary">
                          <Upload className="size-5" />
                        </span>
                        <span className="space-y-1">
                          <span className="block text-sm font-medium text-foreground">
                            Click to choose or drag an image here
                          </span>
                          <span className="block text-xs font-normal text-muted-foreground">
                            JPG, PNG or WEBP · up to 2MB
                          </span>
                        </span>
                      </div>
                    )}
                  </FormLabel>
                  <FormControl>
                    <Input
                      id="image-upload"
                      type="file"
                      accept={ACCEPTED_TYPES.join(",")}
                      className="hidden"
                      onChange={(e) => pick(e.target.files?.[0])}
                    />
                  </FormControl>
                  {selected instanceof File && (
                    <p className="truncate text-xs text-muted-foreground">
                      {selected.name} ·{" "}
                      {(selected.size / 1024 / 1024).toFixed(2)} MB
                    </p>
                  )}
                  <FormMessage />
                </FormItem>
              );
            }}
          />
          <Button
            type="submit"
            className="bg-brand w-full text-white hover:opacity-90"
            disabled={isPending}
          >
            {isPending ? <Loader2 className="animate-spin" /> : <Upload />}
            {isPending ? "Uploading…" : "Upload image"}
          </Button>
        </form>
      </Form>
    </AppDialog>
  );
};

export default ImageUpload;
