import { useState } from "react";
import { FormControl, FormField, FormItem, FormLabel, FormMessage, FormDescription } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { MapPin, Package, X, Plus, Palette, Ruler } from "lucide-react";
import type { FormFieldsSectionProps } from "../types";
import { EKSU_LOCATIONS } from "../utils";

const COMMON_SIZES = ["XS", "S", "M", "L", "XL", "XXL", "XXXL"];
const COMMON_COLORS = [
  { name: "Black", value: "#000000" },
  { name: "White", value: "#FFFFFF" },
  { name: "Red", value: "#EF4444" },
  { name: "Blue", value: "#3B82F6" },
  { name: "Green", value: "#22C55E" },
  { name: "Yellow", value: "#EAB308" },
  { name: "Purple", value: "#A855F7" },
  { name: "Pink", value: "#EC4899" },
  { name: "Orange", value: "#F97316" },
  { name: "Gray", value: "#6B7280" },
];

export function ProductFormFields({ control, categories }: FormFieldsSectionProps) {
  const [selectedSizes, setSelectedSizes] = useState<string[]>([]);
  const [selectedColors, setSelectedColors] = useState<string[]>([]);
  const [customSize, setCustomSize] = useState("");
  const [customColor, setCustomColor] = useState("");
  const [showVariants, setShowVariants] = useState(false);

  const handleAddSize = (size: string) => {
    if (size && !selectedSizes.includes(size)) {
      setSelectedSizes([...selectedSizes, size]);
    }
  };

  const handleRemoveSize = (size: string) => {
    setSelectedSizes(selectedSizes.filter(s => s !== size));
  };

  const handleAddCustomSize = () => {
    if (customSize.trim() && !selectedSizes.includes(customSize.trim())) {
      setSelectedSizes([...selectedSizes, customSize.trim()]);
      setCustomSize("");
    }
  };

  const handleAddColor = (color: string) => {
    if (color && !selectedColors.includes(color)) {
      setSelectedColors([...selectedColors, color]);
    }
  };

  const handleRemoveColor = (color: string) => {
    setSelectedColors(selectedColors.filter(c => c !== color));
  };

  const handleAddCustomColor = () => {
    if (customColor.trim() && !selectedColors.includes(customColor.trim())) {
      setSelectedColors([...selectedColors, customColor.trim()]);
      setCustomColor("");
    }
  };

  return (
    <>
      <FormField
        control={control}
        name="title"
        render={({ field }) => (
          <FormItem>
            <FormLabel>Title</FormLabel>
            <FormControl>
              <Input placeholder="e.g., iPhone 13 Pro Max 256GB" {...field} data-testid="input-product-title" />
            </FormControl>
            <FormMessage />
          </FormItem>
        )}
      />

      <FormField
        control={control}
        name="description"
        render={({ field }) => (
          <FormItem>
            <FormLabel>Description</FormLabel>
            <FormControl>
              <Textarea
                placeholder="Describe your item in detail..."
                rows={5}
                {...field}
                data-testid="input-product-description"
              />
            </FormControl>
            <FormMessage />
          </FormItem>
        )}
      />

      <div className="grid gap-6 sm:grid-cols-2">
        <FormField
          control={control}
          name="categoryId"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Category</FormLabel>
              <Select onValueChange={field.onChange} value={field.value}>
                <FormControl>
                  <SelectTrigger data-testid="select-product-category">
                    <SelectValue placeholder="Select category" />
                  </SelectTrigger>
                </FormControl>
                <SelectContent>
                  {categories?.map((cat) => (
                    <SelectItem key={cat.id} value={cat.id}>
                      {cat.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <FormMessage />
            </FormItem>
          )}
        />

        <FormField
          control={control}
          name="condition"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Condition</FormLabel>
              <Select onValueChange={field.onChange} value={field.value}>
                <FormControl>
                  <SelectTrigger data-testid="select-product-condition">
                    <SelectValue />
                  </SelectTrigger>
                </FormControl>
                <SelectContent>
                  <SelectItem value="new">New</SelectItem>
                  <SelectItem value="like_new">Like New</SelectItem>
                  <SelectItem value="good">Good</SelectItem>
                  <SelectItem value="fair">Fair</SelectItem>
                </SelectContent>
              </Select>
              <FormMessage />
            </FormItem>
          )}
        />

        <FormField
          control={control}
          name="location"
          render={({ field }) => (
            <FormItem>
              <FormLabel className="flex items-center gap-1">
                <MapPin className="h-4 w-4" />
                Campus Location
              </FormLabel>
              <Select onValueChange={field.onChange} value={field.value || ""}>
                <FormControl>
                  <SelectTrigger data-testid="select-product-location">
                    <SelectValue placeholder="Select your location" />
                  </SelectTrigger>
                </FormControl>
                <SelectContent>
                  {EKSU_LOCATIONS.map((loc) => (
                    <SelectItem key={loc.value} value={loc.value}>
                      {loc.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <FormMessage />
            </FormItem>
          )}
        />

        <FormField
          control={control}
          name="stockQuantity"
          render={({ field }) => (
            <FormItem>
              <FormLabel className="flex items-center gap-1">
                <Package className="h-4 w-4" />
                Stock Quantity
              </FormLabel>
              <FormControl>
                <Input 
                  type="number"
                  inputMode="numeric"
                  min={0}
                  step={1}
                  placeholder="0"
                  {...field}
                  value={field.value ?? ""}
                  onChange={(e) => field.onChange(e.target.value ? parseInt(e.target.value, 10) : 0)}
                  onKeyDown={(e) => {
                    if (["e", "E", "+", "-", "."].includes(e.key)) {
                      e.preventDefault();
                    }
                  }}
                  data-testid="input-stock-quantity" 
                />
              </FormControl>
              <FormDescription>
                Leave at 0 for unlimited stock
              </FormDescription>
              <FormMessage />
            </FormItem>
          )}
        />
      </div>

      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="text-lg font-semibold">Product Variants (Optional)</h3>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => setShowVariants(!showVariants)}
            data-testid="button-toggle-variants"
          >
            {showVariants ? "Hide Variants" : "Add Variants"}
          </Button>
        </div>

        {showVariants && (
          <Card>
            <CardHeader className="pb-4">
              <CardTitle className="text-base">Size & Color Options</CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              <FormField
                control={control}
                name="productVariants"
                render={({ field }) => (
                  <>
                    <div className="space-y-3">
                      <div className="flex items-center gap-2">
                        <Ruler className="h-4 w-4 text-muted-foreground" />
                        <span className="font-medium text-sm">Sizes</span>
                      </div>
                      <div className="flex flex-wrap gap-2">
                        {COMMON_SIZES.map((size) => (
                          <Button
                            key={size}
                            type="button"
                            variant={selectedSizes.includes(size) ? "default" : "outline"}
                            size="sm"
                            onClick={() => {
                              if (selectedSizes.includes(size)) {
                                handleRemoveSize(size);
                              } else {
                                handleAddSize(size);
                              }
                              field.onChange({
                                ...field.value,
                                sizes: selectedSizes.includes(size) 
                                  ? selectedSizes.filter(s => s !== size)
                                  : [...selectedSizes, size],
                                colors: selectedColors,
                              });
                            }}
                            data-testid={`button-size-${size.toLowerCase()}`}
                          >
                            {size}
                          </Button>
                        ))}
                      </div>
                      <div className="flex gap-2">
                        <Input
                          placeholder="Custom size (e.g., 42, EU 38)"
                          value={customSize}
                          onChange={(e) => setCustomSize(e.target.value)}
                          className="max-w-[200px]"
                          data-testid="input-custom-size"
                        />
                        <Button
                          type="button"
                          variant="outline"
                          size="icon"
                          onClick={() => {
                            handleAddCustomSize();
                            field.onChange({
                              ...field.value,
                              sizes: customSize.trim() && !selectedSizes.includes(customSize.trim())
                                ? [...selectedSizes, customSize.trim()]
                                : selectedSizes,
                              colors: selectedColors,
                            });
                          }}
                          data-testid="button-add-custom-size"
                        >
                          <Plus className="h-4 w-4" />
                        </Button>
                      </div>
                      {selectedSizes.length > 0 && (
                        <div className="flex flex-wrap gap-1">
                          {selectedSizes.map((size) => (
                            <Badge key={size} variant="secondary" className="gap-1">
                              {size}
                              <button
                                type="button"
                                onClick={() => {
                                  handleRemoveSize(size);
                                  field.onChange({
                                    ...field.value,
                                    sizes: selectedSizes.filter(s => s !== size),
                                    colors: selectedColors,
                                  });
                                }}
                                className="ml-1 hover:text-destructive"
                                data-testid={`button-remove-size-${size.toLowerCase()}`}
                              >
                                <X className="h-3 w-3" />
                              </button>
                            </Badge>
                          ))}
                        </div>
                      )}
                    </div>

                    <div className="space-y-3">
                      <div className="flex items-center gap-2">
                        <Palette className="h-4 w-4 text-muted-foreground" />
                        <span className="font-medium text-sm">Colors</span>
                      </div>
                      <div className="flex flex-wrap gap-2">
                        {COMMON_COLORS.map((color) => (
                          <button
                            key={color.name}
                            type="button"
                            onClick={() => {
                              if (selectedColors.includes(color.name)) {
                                handleRemoveColor(color.name);
                              } else {
                                handleAddColor(color.name);
                              }
                              field.onChange({
                                ...field.value,
                                sizes: selectedSizes,
                                colors: selectedColors.includes(color.name)
                                  ? selectedColors.filter(c => c !== color.name)
                                  : [...selectedColors, color.name],
                              });
                            }}
                            className={`w-8 h-8 rounded-full border-2 transition-all ${
                              selectedColors.includes(color.name)
                                ? "ring-2 ring-primary ring-offset-2"
                                : "hover:scale-110"
                            }`}
                            style={{ backgroundColor: color.value }}
                            title={color.name}
                            data-testid={`button-color-${color.name.toLowerCase()}`}
                          />
                        ))}
                      </div>
                      <div className="flex gap-2">
                        <Input
                          placeholder="Custom color (e.g., Navy Blue)"
                          value={customColor}
                          onChange={(e) => setCustomColor(e.target.value)}
                          className="max-w-[200px]"
                          data-testid="input-custom-color"
                        />
                        <Button
                          type="button"
                          variant="outline"
                          size="icon"
                          onClick={() => {
                            handleAddCustomColor();
                            field.onChange({
                              ...field.value,
                              sizes: selectedSizes,
                              colors: customColor.trim() && !selectedColors.includes(customColor.trim())
                                ? [...selectedColors, customColor.trim()]
                                : selectedColors,
                            });
                          }}
                          data-testid="button-add-custom-color"
                        >
                          <Plus className="h-4 w-4" />
                        </Button>
                      </div>
                      {selectedColors.length > 0 && (
                        <div className="flex flex-wrap gap-1">
                          {selectedColors.map((color) => (
                            <Badge key={color} variant="secondary" className="gap-1">
                              {color}
                              <button
                                type="button"
                                onClick={() => {
                                  handleRemoveColor(color);
                                  field.onChange({
                                    ...field.value,
                                    sizes: selectedSizes,
                                    colors: selectedColors.filter(c => c !== color),
                                  });
                                }}
                                className="ml-1 hover:text-destructive"
                                data-testid={`button-remove-color-${color.toLowerCase().replace(/\s/g, '-')}`}
                              >
                                <X className="h-3 w-3" />
                              </button>
                            </Badge>
                          ))}
                        </div>
                      )}
                    </div>
                  </>
                )}
              />
            </CardContent>
          </Card>
        )}
      </div>
    </>
  );
}
