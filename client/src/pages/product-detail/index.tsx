import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Form } from "@/components/ui/form";
import { useAuth } from "@/hooks/useAuth";
import type { InsertProduct } from "./types";
import { useProductForm, useImageUpload } from "./hooks";
import {
  ProductImageUpload,
  ProductFormFields,
  PricingSection,
  VerificationRequired,
  LoadingSkeleton,
  FormActions,
} from "./components";

export default function CreateProduct() {
  const { isVerified, isSeller } = useAuth();
  
  const {
    isEditMode,
    isLoadingProduct,
    existingProduct,
    categories,
    form,
    isOnSale,
    saveMutation,
    handleCancel,
  } = useProductForm();

  const {
    imageFiles,
    imagePreviews,
    existingImages,
    handleImageUpload,
    removeImage,
    getTotalImageCount,
    validateImages,
  } = useImageUpload(existingProduct, isEditMode);
  
  const canCreateListing = isVerified && isSeller;

  const onSubmit = (data: InsertProduct) => {
    if (!validateImages()) return;
    saveMutation.mutate({ data, imageFiles, existingImages });
  };

  if (isEditMode && isLoadingProduct) {
    return <LoadingSkeleton />;
  }

  if (!isEditMode && !canCreateListing) {
    return <VerificationRequired />;
  }

  return (
    <div className="container mx-auto px-4 py-8 max-w-3xl">
      <Card>
        <CardHeader>
          <CardTitle>{isEditMode ? "Edit Listing" : "Create New Listing"}</CardTitle>
        </CardHeader>
        <CardContent>
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
              <ProductImageUpload
                previews={imagePreviews}
                onUpload={handleImageUpload}
                onRemove={removeImage}
                currentCount={getTotalImageCount()}
              />

              <ProductFormFields
                control={form.control}
                categories={categories}
              />

              <PricingSection
                control={form.control}
                isOnSale={isOnSale}
              />

              <FormActions
                isPending={saveMutation.isPending}
                isEditMode={isEditMode}
                onCancel={handleCancel}
              />
            </form>
          </Form>
        </CardContent>
      </Card>
    </div>
  );
}
