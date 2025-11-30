import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Label } from "@/components/ui/label";
import { History, CheckCircle, Clock, XCircle, Download, FileSpreadsheet, FileText, Signal, Phone, Filter } from "lucide-react";
import { format } from "date-fns";
import { jsPDF } from "jspdf";
import * as XLSX from "xlsx";
import { NETWORKS } from "../constants";
import { useVtuTransactions } from "../hooks";
import type { NetworkType } from "../types";

export function TransactionHistory() {
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [networkFilter, setNetworkFilter] = useState<string>("all");
  const [isExporting, setIsExporting] = useState(false);

  const { data: transactions, isLoading } = useVtuTransactions({
    status: statusFilter,
    network: networkFilter
  });

  const getNetworkBadge = (networkId: NetworkType | string) => {
    const network = NETWORKS.find((n) => n.id === networkId);
    if (!network) return null;
    return (
      <Badge className={`${network.bgColor} ${network.textColor} border-0`}>
        {network.displayName}
      </Badge>
    );
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "success":
        return (
          <Badge variant="default" className="bg-green-500">
            <CheckCircle className="h-3 w-3 mr-1" />
            Success
          </Badge>
        );
      case "pending":
      case "processing":
        return (
          <Badge variant="secondary">
            <Clock className="h-3 w-3 mr-1" />
            {status === "processing" ? "Processing" : "Pending"}
          </Badge>
        );
      case "failed":
        return (
          <Badge variant="destructive">
            <XCircle className="h-3 w-3 mr-1" />
            Failed
          </Badge>
        );
      case "refunded":
        return (
          <Badge variant="outline">
            Refunded
          </Badge>
        );
      default:
        return <Badge variant="outline">{status}</Badge>;
    }
  };

  const exportToExcel = () => {
    if (!transactions || transactions.length === 0) return;
    setIsExporting(true);
    
    try {
      const data = transactions.map(tx => ({
        Date: tx.createdAt ? format(new Date(tx.createdAt), "yyyy-MM-dd HH:mm") : "",
        Type: tx.transactionType,
        Network: tx.network,
        Phone: tx.phoneNumber,
        Amount: tx.amount,
        Status: tx.status,
        Reference: tx.reference
      }));
      
      const worksheet = XLSX.utils.json_to_sheet(data);
      const workbook = XLSX.utils.book_new();
      XLSX.utils.book_append_sheet(workbook, worksheet, "Transactions");
      XLSX.writeFile(workbook, `vtu-transactions-${format(new Date(), "yyyy-MM-dd")}.xlsx`);
    } finally {
      setIsExporting(false);
    }
  };

  const exportToPDF = () => {
    if (!transactions || transactions.length === 0) return;
    setIsExporting(true);
    
    try {
      const doc = new jsPDF();
      doc.setFontSize(16);
      doc.text("VTU Transaction History", 20, 20);
      doc.setFontSize(10);
      doc.text(`Generated: ${format(new Date(), "yyyy-MM-dd HH:mm")}`, 20, 30);
      
      let yPos = 45;
      doc.setFontSize(9);
      
      transactions.slice(0, 30).forEach((tx, i) => {
        if (yPos > 270) {
          doc.addPage();
          yPos = 20;
        }
        
        doc.text(`${i + 1}. ${tx.transactionType} - ${tx.network}`, 20, yPos);
        doc.text(`   Phone: ${tx.phoneNumber} | Amount: ₦${parseFloat(tx.amount || "0").toLocaleString()}`, 20, yPos + 5);
        doc.text(`   Status: ${tx.status} | Date: ${tx.createdAt ? format(new Date(tx.createdAt), "MMM d, yyyy") : ""}`, 20, yPos + 10);
        yPos += 18;
      });
      
      doc.save(`vtu-transactions-${format(new Date(), "yyyy-MM-dd")}.pdf`);
    } finally {
      setIsExporting(false);
    }
  };

  return (
    <Card className="mb-8">
      <CardHeader>
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <CardTitle className="flex items-center gap-2">
              <History className="h-5 w-5" />
              Transaction History
            </CardTitle>
            <CardDescription>View your VTU transaction history</CardDescription>
          </div>
          <div className="flex gap-2">
            <Button 
              variant="outline" 
              size="sm" 
              onClick={exportToExcel}
              disabled={isExporting || !transactions?.length}
              data-testid="button-export-excel"
            >
              <FileSpreadsheet className="h-4 w-4 mr-2" />
              Excel
            </Button>
            <Button 
              variant="outline" 
              size="sm" 
              onClick={exportToPDF}
              disabled={isExporting || !transactions?.length}
              data-testid="button-export-pdf"
            >
              <FileText className="h-4 w-4 mr-2" />
              PDF
            </Button>
          </div>
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="flex flex-col sm:flex-row gap-4">
          <div className="space-y-1 flex-1">
            <Label className="text-xs flex items-center gap-1">
              <Filter className="h-3 w-3" />
              Status
            </Label>
            <Select value={statusFilter} onValueChange={setStatusFilter}>
              <SelectTrigger data-testid="select-tx-status-filter">
                <SelectValue placeholder="All Status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Status</SelectItem>
                <SelectItem value="success">Success</SelectItem>
                <SelectItem value="pending">Pending</SelectItem>
                <SelectItem value="failed">Failed</SelectItem>
                <SelectItem value="refunded">Refunded</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-1 flex-1">
            <Label className="text-xs flex items-center gap-1">
              <Filter className="h-3 w-3" />
              Network
            </Label>
            <Select value={networkFilter} onValueChange={setNetworkFilter}>
              <SelectTrigger data-testid="select-tx-network-filter">
                <SelectValue placeholder="All Networks" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Networks</SelectItem>
                {NETWORKS.map((network) => (
                  <SelectItem key={network.id} value={network.id}>
                    {network.displayName}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>

        {isLoading ? (
          <div className="space-y-4">
            {[...Array(5)].map((_, i) => (
              <Skeleton key={i} className="h-20" />
            ))}
          </div>
        ) : transactions && transactions.length > 0 ? (
          <div className="space-y-4">
            {transactions.map((tx) => (
              <div
                key={tx.id}
                className="p-4 rounded-md bg-muted/30 space-y-2"
                data-testid={`transaction-item-${tx.id}`}
              >
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                  <div className="flex items-center gap-3">
                    <div className={`p-2 rounded-full ${NETWORKS.find(n => n.id === tx.network)?.bgColor || "bg-muted"}`}>
                      {tx.transactionType === "data" ? (
                        <Signal className={`h-4 w-4 ${NETWORKS.find(n => n.id === tx.network)?.textColor || "text-muted-foreground"}`} />
                      ) : (
                        <Phone className={`h-4 w-4 ${NETWORKS.find(n => n.id === tx.network)?.textColor || "text-muted-foreground"}`} />
                      )}
                    </div>
                    <div>
                      <div className="font-medium flex flex-wrap items-center gap-2">
                        {tx.transactionType === "data" ? "Data" : "Airtime"} - {tx.phoneNumber}
                        {getNetworkBadge(tx.network as NetworkType)}
                      </div>
                      <div className="text-sm text-muted-foreground">
                        {tx.createdAt && format(new Date(tx.createdAt), "MMM d, yyyy h:mm a")}
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    {getStatusBadge(tx.status)}
                    <div className="font-bold">₦{parseFloat(tx.amount || "0").toLocaleString()}</div>
                  </div>
                </div>
                {tx.reference && (
                  <div className="text-xs text-muted-foreground">
                    Ref: {tx.reference}
                  </div>
                )}
              </div>
            ))}
          </div>
        ) : (
          <div className="text-center py-12 text-muted-foreground">
            <History className="h-12 w-12 mx-auto mb-4 opacity-30" />
            <p>No transactions found.</p>
            <p className="text-sm">Your VTU transactions will appear here.</p>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
