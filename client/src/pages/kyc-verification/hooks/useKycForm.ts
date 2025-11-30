import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { kycFormSchema } from "../constants";
import type { KycFormData } from "../types";

export function useKycForm() {
  const form = useForm<KycFormData>({
    resolver: zodResolver(kycFormSchema),
    defaultValues: {
      fullName: "",
      dateOfBirth: "",
      nin: "",
      phoneNumber: "",
    },
  });

  return form;
}
