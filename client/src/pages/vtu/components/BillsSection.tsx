import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Receipt, Tv, Lightbulb, GraduationCap } from "lucide-react";
import type { BillType } from "../types";

export function BillsSection() {
  const [billType, setBillType] = useState<BillType>("cable");

  return (
    <Card className="mb-8">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Receipt className="h-5 w-5" />
          Bill Payments
        </CardTitle>
        <CardDescription>Pay for cable TV, electricity, and exam pins</CardDescription>
      </CardHeader>
      <CardContent>
        <Tabs value={billType} onValueChange={(v) => setBillType(v as BillType)}>
          <TabsList className="grid w-full grid-cols-3 mb-6">
            <TabsTrigger value="cable" data-testid="tab-bill-cable" className="flex items-center gap-2">
              <Tv className="h-4 w-4" />
              Cable TV
            </TabsTrigger>
            <TabsTrigger value="electricity" data-testid="tab-bill-electricity" className="flex items-center gap-2">
              <Lightbulb className="h-4 w-4" />
              Electricity
            </TabsTrigger>
            <TabsTrigger value="exam" data-testid="tab-bill-exam" className="flex items-center gap-2">
              <GraduationCap className="h-4 w-4" />
              Exam Pins
            </TabsTrigger>
          </TabsList>

          <TabsContent value="cable">
            <div className="text-center py-12 text-muted-foreground">
              <Tv className="h-12 w-12 mx-auto mb-4 opacity-30" />
              <p className="font-medium">Cable TV Subscriptions</p>
              <p className="text-sm mt-2">DStv, GOtv, Startimes coming soon</p>
              <Badge variant="secondary" className="mt-4">Coming Soon</Badge>
            </div>
          </TabsContent>

          <TabsContent value="electricity">
            <div className="text-center py-12 text-muted-foreground">
              <Lightbulb className="h-12 w-12 mx-auto mb-4 opacity-30" />
              <p className="font-medium">Electricity Bills</p>
              <p className="text-sm mt-2">EKEDC, IKEDC, AEDC, and more coming soon</p>
              <Badge variant="secondary" className="mt-4">Coming Soon</Badge>
            </div>
          </TabsContent>

          <TabsContent value="exam">
            <div className="text-center py-12 text-muted-foreground">
              <GraduationCap className="h-12 w-12 mx-auto mb-4 opacity-30" />
              <p className="font-medium">Exam Result Pins</p>
              <p className="text-sm mt-2">WAEC, NECO, NABTEB coming soon</p>
              <Badge variant="secondary" className="mt-4">Coming Soon</Badge>
            </div>
          </TabsContent>
        </Tabs>
      </CardContent>
    </Card>
  );
}
