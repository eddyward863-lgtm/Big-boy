import { useMutation } from "@tanstack/react-query";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { updateSettingsFormSchema, type UpdateSettingsFormData } from "../constants";
import type { ResellerSite } from "../types";

export function useResellerSettings(site: ResellerSite | undefined) {
  const { toast } = useToast();

  const settingsForm = useForm<UpdateSettingsFormData>({
    resolver: zodResolver(updateSettingsFormSchema),
    defaultValues: {
      siteName: site?.siteName || "",
      siteDescription: site?.siteDescription || "",
      contactEmail: site?.contactEmail || "",
      contactPhone: site?.contactPhone || "",
      whatsappNumber: site?.whatsappNumber || "",
      primaryColor: site?.primaryColor || "#16a34a",
      secondaryColor: site?.secondaryColor || "#22c55e",
    },
  });

  const updateSettingsMutation = useMutation({
    mutationFn: async (data: UpdateSettingsFormData) => {
      const response = await apiRequest("PATCH", "/api/reseller/settings", data);
      return response.json();
    },
    onSuccess: () => {
      toast({ title: "Success", description: "Settings updated successfully" });
      queryClient.invalidateQueries({ queryKey: ["/api/reseller"] });
    },
    onError: (error: any) => {
      toast({ 
        title: "Error", 
        description: error.message || "Failed to update settings",
        variant: "destructive"
      });
    },
  });

  return {
    settingsForm,
    updateSettingsMutation,
  };
}
