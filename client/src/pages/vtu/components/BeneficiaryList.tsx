import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { UserPlus, Phone, Trash2 } from "lucide-react";
import { NETWORKS } from "../constants";
import { useBeneficiaries, useDeleteBeneficiary } from "../hooks";
import type { NetworkType } from "../types";

export function BeneficiaryList() {
  const { data: beneficiaries } = useBeneficiaries();
  const deleteMutation = useDeleteBeneficiary();

  const getNetworkBadge = (networkId: NetworkType | string) => {
    const network = NETWORKS.find((n) => n.id === networkId);
    if (!network) return null;
    return (
      <Badge className={`${network.bgColor} ${network.textColor} border-0`}>
        {network.displayName}
      </Badge>
    );
  };

  return (
    <Card className="mb-8">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <UserPlus className="h-5 w-5" />
          Saved Contacts
        </CardTitle>
        <CardDescription>Manage your saved phone numbers for quick transactions</CardDescription>
      </CardHeader>
      <CardContent>
        {beneficiaries && beneficiaries.length > 0 ? (
          <div className="space-y-4">
            {beneficiaries.map((b) => (
              <div
                key={b.id}
                className="p-4 rounded-md bg-muted/30 flex items-center justify-between gap-4"
                data-testid={`beneficiary-item-${b.id}`}
              >
                <div className="flex items-center gap-4">
                  <div className={`p-2 rounded-full ${NETWORKS.find(n => n.id === b.network)?.bgColor || "bg-muted"}`}>
                    <Phone className={`h-4 w-4 ${NETWORKS.find(n => n.id === b.network)?.textColor || "text-muted-foreground"}`} />
                  </div>
                  <div>
                    <div className="font-medium">{b.name}</div>
                    <div className="text-sm text-muted-foreground font-mono">{b.phoneNumber}</div>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  {getNetworkBadge(b.network as NetworkType)}
                  <Button
                    variant="destructive"
                    size="sm"
                    onClick={() => deleteMutation.mutate(b.id)}
                    disabled={deleteMutation.isPending}
                    data-testid={`button-delete-beneficiary-${b.id}`}
                  >
                    <Trash2 className="h-3 w-3" />
                  </Button>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="text-center py-12 text-muted-foreground">
            <UserPlus className="h-12 w-12 mx-auto mb-4 opacity-30" />
            <p>No saved contacts yet.</p>
            <p className="text-sm">Save beneficiaries while making purchases for quick access.</p>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
