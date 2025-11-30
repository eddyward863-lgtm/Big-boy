import { useEffect } from "react";
import { useToast } from "@/hooks/use-toast";
import { parseUrlStatusParams } from "../utils";

export function useUrlStatus(searchParams: string) {
  const { toast } = useToast();

  useEffect(() => {
    const { status, message } = parseUrlStatusParams(searchParams);
    
    if (status === "success") {
      toast({
        title: "Purchase Successful",
        description: message?.replace(/\+/g, " ") || "Your purchase has been completed successfully!",
      });
    } else if (status === "failed" || status === "error") {
      toast({
        title: "Purchase Failed",
        description: message?.replace(/\+/g, " ") || "There was an issue with your purchase.",
        variant: "destructive",
      });
    }
  }, [searchParams, toast]);
}
