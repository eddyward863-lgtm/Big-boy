import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { 
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Users } from "lucide-react";
import { format } from "date-fns";
import type { ResellerCustomer } from "../types";

interface CustomersListProps {
  customers: ResellerCustomer[] | undefined;
  isLoading: boolean;
}

export function CustomersList({ customers, isLoading }: CustomersListProps) {
  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Users className="h-5 w-5" />
          Your Customers
        </CardTitle>
        <CardDescription>
          People who have made purchases through your reseller site
        </CardDescription>
      </CardHeader>
      <CardContent>
        {isLoading ? (
          <div className="space-y-2">
            {Array(5).fill(0).map((_, i) => (
              <Skeleton key={i} className="h-12 w-full" />
            ))}
          </div>
        ) : customers && customers.length > 0 ? (
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Phone Number</TableHead>
                  <TableHead>Total Spent</TableHead>
                  <TableHead>Transactions</TableHead>
                  <TableHead>Last Purchase</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {customers.map((customer) => (
                  <TableRow key={customer.id} data-testid={`row-customer-${customer.id}`}>
                    <TableCell className="font-medium">{customer.phoneNumber}</TableCell>
                    <TableCell>₦{parseFloat(customer.totalSpent || "0").toLocaleString()}</TableCell>
                    <TableCell>
                      <Badge variant="secondary">{customer.transactionCount}</Badge>
                    </TableCell>
                    <TableCell>
                      {customer.lastPurchaseAt 
                        ? format(new Date(customer.lastPurchaseAt), "MMM d, yyyy")
                        : "N/A"
                      }
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        ) : (
          <div className="text-center py-8 text-muted-foreground">
            <Users className="h-12 w-12 mx-auto mb-2 opacity-50" />
            <p>No customers yet</p>
            <p className="text-sm">Share your site link to start getting customers</p>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
