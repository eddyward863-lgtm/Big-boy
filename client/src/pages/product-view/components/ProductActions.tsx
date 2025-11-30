import { Button } from "@/components/ui/button";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { 
  MessageSquare, Phone, AlertCircle, Edit
} from "lucide-react";
import { SiWhatsapp } from "react-icons/si";
import type { ProductActionsProps } from "../types";

export function ProductActions({
  product,
  isOwner,
  isAuthenticated,
  onStartChat,
  onEditProduct,
  onCallSeller,
  onWhatsAppSeller,
  sellerPhone,
}: ProductActionsProps) {
  const isAvailable = product.isAvailable && !product.isSold;
  const hasPhone = Boolean(sellerPhone);

  if (isOwner) {
    return (
      <div className="sticky bottom-0 bg-background pt-4 border-t space-y-3">
        <Button
          className="w-full"
          onClick={onEditProduct}
          data-testid="button-edit-product"
        >
          <Edit className="mr-2 h-4 w-4" />
          Edit Listing
        </Button>
      </div>
    );
  }

  return (
    <div className="sticky bottom-0 bg-background pt-4 border-t space-y-3">
      {!isAvailable && (
        <Alert variant="destructive">
          <AlertCircle className="h-4 w-4" />
          <AlertDescription>
            This item is no longer available
          </AlertDescription>
        </Alert>
      )}

      {isAvailable && (
        <>
          <div className="grid grid-cols-2 gap-3">
            {hasPhone && (
              <>
                <Button
                  variant="outline"
                  className="w-full"
                  onClick={onCallSeller}
                  data-testid="button-call-seller"
                >
                  <Phone className="mr-2 h-4 w-4" />
                  Call Seller
                </Button>
                <Button
                  className="w-full bg-green-600 hover:bg-green-700 text-white"
                  onClick={onWhatsAppSeller}
                  data-testid="button-whatsapp-seller"
                >
                  <SiWhatsapp className="mr-2 h-4 w-4" />
                  WhatsApp
                </Button>
              </>
            )}
          </div>
          
          <Button
            variant={hasPhone ? "secondary" : "default"}
            className="w-full"
            onClick={onStartChat}
            data-testid="button-chat-seller"
          >
            <MessageSquare className="mr-2 h-4 w-4" />
            Chat with Seller
          </Button>

          {!hasPhone && (
            <p className="text-sm text-muted-foreground text-center">
              Seller has not shared their phone number. Use chat instead.
            </p>
          )}
        </>
      )}

      <div className="bg-muted/50 rounded-lg p-3 text-xs text-muted-foreground">
        <p className="font-medium text-foreground mb-1">Safety Tips:</p>
        <ul className="space-y-1">
          <li>Meet in a safe, public location on campus</li>
          <li>Inspect the item before paying</li>
          <li>Never send money before seeing the item</li>
        </ul>
      </div>
    </div>
  );
}
