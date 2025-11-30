import { useState } from "react";
import { useMutation } from "@tanstack/react-query";
import { queryClient } from "@/lib/queryClient";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import { Plus, Loader2, X } from "lucide-react";
import { LOCATIONS, AMENITIES, MAX_IMAGES } from "../constants";

interface CreateHostelDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSuccess: () => void;
}

export function CreateHostelDialog({ 
  open, 
  onOpenChange, 
  onSuccess 
}: CreateHostelDialogProps) {
  const { toast } = useToast();
  const [images, setImages] = useState<File[]>([]);
  const [selectedAmenities, setSelectedAmenities] = useState<string[]>([]);
  const [formData, setFormData] = useState({
    title: "",
    description: "",
    location: "",
    address: "",
    price: "",
    bedrooms: "1",
    bathrooms: "1",
    distanceFromCampus: "",
    agentFee: "",
  });

  const createMutation = useMutation({
    mutationFn: async (data: FormData) => {
      const response = await fetch("/api/hostels", {
        method: "POST",
        body: data,
        credentials: "include",
      });
      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.message || "Failed to create listing");
      }
      return response.json();
    },
    onSuccess: () => {
      toast({ title: "Success", description: "Hostel listing created successfully!" });
      queryClient.invalidateQueries({ queryKey: ["/api/hostels"] });
      queryClient.invalidateQueries({ queryKey: ["/api/hostels/my-listings"] });
      onSuccess();
      onOpenChange(false);
      resetForm();
    },
    onError: (error: Error) => {
      toast({ title: "Error", description: error.message, variant: "destructive" });
    },
  });

  const resetForm = () => {
    setImages([]);
    setSelectedAmenities([]);
    setFormData({
      title: "",
      description: "",
      location: "",
      address: "",
      price: "",
      bedrooms: "1",
      bathrooms: "1",
      distanceFromCampus: "",
      agentFee: "",
    });
  };

  const handleSubmit = () => {
    if (!formData.title.trim()) {
      toast({ title: "Error", description: "Please enter a title", variant: "destructive" });
      return;
    }
    if (!formData.description.trim()) {
      toast({ title: "Error", description: "Please enter a description", variant: "destructive" });
      return;
    }
    if (!formData.location) {
      toast({ title: "Error", description: "Please select a location", variant: "destructive" });
      return;
    }
    if (!formData.price.trim()) {
      toast({ title: "Error", description: "Please enter a price", variant: "destructive" });
      return;
    }

    const data = new FormData();
    images.forEach((image) => {
      data.append("images", image);
    });
    data.append("title", formData.title);
    data.append("description", formData.description);
    data.append("location", formData.location);
    data.append("address", formData.address);
    data.append("price", formData.price);
    data.append("bedrooms", formData.bedrooms);
    data.append("bathrooms", formData.bathrooms);
    data.append("distanceFromCampus", formData.distanceFromCampus);
    data.append("agentFee", formData.agentFee);
    data.append("amenities", JSON.stringify(selectedAmenities));

    createMutation.mutate(data);
  };

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (files) {
      const newImages = Array.from(files);
      if (images.length + newImages.length > MAX_IMAGES) {
        toast({ title: "Error", description: `Maximum ${MAX_IMAGES} images allowed`, variant: "destructive" });
        return;
      }
      setImages(prev => [...prev, ...newImages]);
    }
  };

  const removeImage = (index: number) => {
    setImages(prev => prev.filter((_, i) => i !== index));
  };

  const toggleAmenity = (amenity: string) => {
    setSelectedAmenities(prev => 
      prev.includes(amenity) 
        ? prev.filter(a => a !== amenity)
        : [...prev, amenity]
    );
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-lg max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>List Your Hostel</DialogTitle>
          <DialogDescription>
            Add your hostel or apartment to help students find accommodation near EKSU.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="images">Photos (up to {MAX_IMAGES})</Label>
            <Input
              id="images"
              type="file"
              accept="image/*"
              multiple
              onChange={handleImageChange}
              data-testid="input-images"
            />
            {images.length > 0 && (
              <div className="grid grid-cols-4 gap-2 mt-2">
                {images.map((image, idx) => (
                  <div key={idx} className="relative aspect-square rounded-md overflow-hidden">
                    <img 
                      src={URL.createObjectURL(image)} 
                      alt={`Preview ${idx + 1}`}
                      className="w-full h-full object-cover"
                    />
                    <Button
                      size="icon"
                      variant="destructive"
                      className="absolute top-1 right-1 h-5 w-5"
                      onClick={() => removeImage(idx)}
                    >
                      <X className="h-3 w-3" />
                    </Button>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="space-y-2">
            <Label htmlFor="title">Title *</Label>
            <Input
              id="title"
              placeholder="e.g., Spacious 2-Bedroom Apartment at Campus Gate"
              value={formData.title}
              onChange={(e) => setFormData(prev => ({ ...prev, title: e.target.value }))}
              data-testid="input-title"
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="description">Description *</Label>
            <Textarea
              id="description"
              placeholder="Describe the hostel, its features, and what makes it special..."
              value={formData.description}
              onChange={(e) => setFormData(prev => ({ ...prev, description: e.target.value }))}
              rows={4}
              data-testid="input-description"
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="location">Location *</Label>
              <Select
                value={formData.location}
                onValueChange={(value) => setFormData(prev => ({ ...prev, location: value }))}
              >
                <SelectTrigger data-testid="select-location">
                  <SelectValue placeholder="Select area" />
                </SelectTrigger>
                <SelectContent>
                  {LOCATIONS.filter(l => l.value !== "all").map(loc => (
                    <SelectItem key={loc.value} value={loc.value}>
                      {loc.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label htmlFor="price">Price per Year ({"\u20A6"}) *</Label>
              <Input
                id="price"
                type="number"
                placeholder="e.g., 150000"
                value={formData.price}
                onChange={(e) => setFormData(prev => ({ ...prev, price: e.target.value }))}
                data-testid="input-price"
              />
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="address">Full Address</Label>
            <Input
              id="address"
              placeholder="e.g., No. 5, Abiodun Street, Campus Gate"
              value={formData.address}
              onChange={(e) => setFormData(prev => ({ ...prev, address: e.target.value }))}
              data-testid="input-address"
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="bedrooms">Bedrooms</Label>
              <Select
                value={formData.bedrooms}
                onValueChange={(value) => setFormData(prev => ({ ...prev, bedrooms: value }))}
              >
                <SelectTrigger data-testid="select-bedrooms">
                  <SelectValue placeholder="Select" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="1">1 (Self-contain)</SelectItem>
                  <SelectItem value="2">2 Bedrooms</SelectItem>
                  <SelectItem value="3">3 Bedrooms</SelectItem>
                  <SelectItem value="4">4+ Bedrooms</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label htmlFor="bathrooms">Bathrooms</Label>
              <Select
                value={formData.bathrooms}
                onValueChange={(value) => setFormData(prev => ({ ...prev, bathrooms: value }))}
              >
                <SelectTrigger data-testid="select-bathrooms">
                  <SelectValue placeholder="Select" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="1">1 Bathroom</SelectItem>
                  <SelectItem value="2">2 Bathrooms</SelectItem>
                  <SelectItem value="3">3+ Bathrooms</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="distance">Distance from Campus (km)</Label>
              <Input
                id="distance"
                type="number"
                step="0.1"
                placeholder="e.g., 0.5"
                value={formData.distanceFromCampus}
                onChange={(e) => setFormData(prev => ({ ...prev, distanceFromCampus: e.target.value }))}
                data-testid="input-distance"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="agentFee">Agent Fee ({"\u20A6"})</Label>
              <Input
                id="agentFee"
                type="number"
                placeholder="e.g., 10000"
                value={formData.agentFee}
                onChange={(e) => setFormData(prev => ({ ...prev, agentFee: e.target.value }))}
                data-testid="input-agent-fee"
              />
            </div>
          </div>

          <div className="space-y-2">
            <Label>Amenities</Label>
            <div className="grid grid-cols-2 gap-2">
              {AMENITIES.map((amenity) => (
                <div key={amenity.value} className="flex items-center space-x-2">
                  <Checkbox
                    id={amenity.value}
                    checked={selectedAmenities.includes(amenity.value)}
                    onCheckedChange={() => toggleAmenity(amenity.value)}
                    data-testid={`checkbox-amenity-${amenity.value}`}
                  />
                  <label
                    htmlFor={amenity.value}
                    className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70 cursor-pointer"
                  >
                    {amenity.label}
                  </label>
                </div>
              ))}
            </div>
          </div>
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            Cancel
          </Button>
          <Button 
            onClick={handleSubmit} 
            disabled={createMutation.isPending}
            data-testid="button-create-submit"
          >
            {createMutation.isPending ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                Creating...
              </>
            ) : (
              <>
                <Plus className="mr-2 h-4 w-4" />
                Create Listing
              </>
            )}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
