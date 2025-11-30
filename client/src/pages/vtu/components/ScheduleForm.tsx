import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Calendar, Loader2, Signal, Phone } from "lucide-react";
import { NetworkSelector } from "./NetworkSelector";
import { PhoneInput } from "./PhoneInput";
import { DAYS_OF_WEEK, AIRTIME_AMOUNTS } from "../constants";
import { useVtuPlans, useCreateSchedule } from "../hooks";
import { validatePhoneNumber } from "../utils";
import type { NetworkType, ScheduleFrequency } from "../types";

interface ScheduleFormProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function ScheduleForm({ open, onOpenChange }: ScheduleFormProps) {
  const [serviceType, setServiceType] = useState<"data" | "airtime">("data");
  const [network, setNetwork] = useState<NetworkType>("mtn");
  const [phoneNumber, setPhoneNumber] = useState("");
  const [planId, setPlanId] = useState<string | null>(null);
  const [airtimeAmount, setAirtimeAmount] = useState("");
  const [frequency, setFrequency] = useState<ScheduleFrequency>("daily");
  const [dayOfWeek, setDayOfWeek] = useState<number>(1);
  const [dayOfMonth, setDayOfMonth] = useState<number>(1);
  const [timeOfDay, setTimeOfDay] = useState("09:00");

  const { data: plansData } = useVtuPlans(network, open);
  const createScheduleMutation = useCreateSchedule();

  const plans = plansData?.plans || [];
  const phoneValidation = validatePhoneNumber(phoneNumber);

  const canCreateSchedule = phoneValidation.valid &&
    (serviceType === "data" ? planId : parseFloat(airtimeAmount) >= 50);

  const resetForm = () => {
    setPhoneNumber("");
    setPlanId(null);
    setAirtimeAmount("");
    setFrequency("daily");
    setDayOfWeek(1);
    setDayOfMonth(1);
    setTimeOfDay("09:00");
  };

  const handleSubmit = () => {
    if (!canCreateSchedule) return;

    createScheduleMutation.mutate({
      serviceType,
      planId: serviceType === "data" ? planId ?? undefined : undefined,
      network,
      phoneNumber,
      amount: serviceType === "airtime" ? parseFloat(airtimeAmount) : undefined,
      frequency,
      dayOfWeek: frequency === "weekly" ? dayOfWeek : undefined,
      dayOfMonth: frequency === "monthly" ? dayOfMonth : undefined,
      timeOfDay,
    }, {
      onSuccess: () => {
        resetForm();
        onOpenChange(false);
      }
    });
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogTrigger asChild>
        <Button data-testid="button-create-schedule">
          <Calendar className="h-4 w-4 mr-2" />
          New Schedule
        </Button>
      </DialogTrigger>
      <DialogContent className="max-w-md max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Create Scheduled Purchase</DialogTitle>
          <DialogDescription>Set up automatic data or airtime purchases</DialogDescription>
        </DialogHeader>
        <div className="space-y-4">
          <div className="space-y-2">
            <Label>Service Type</Label>
            <div className="flex gap-2">
              <Button
                variant={serviceType === "data" ? "default" : "outline"}
                onClick={() => setServiceType("data")}
                className="flex-1"
                data-testid="button-schedule-type-data"
              >
                <Signal className="h-4 w-4 mr-2" />
                Data
              </Button>
              <Button
                variant={serviceType === "airtime" ? "default" : "outline"}
                onClick={() => setServiceType("airtime")}
                className="flex-1"
                data-testid="button-schedule-type-airtime"
              >
                <Phone className="h-4 w-4 mr-2" />
                Airtime
              </Button>
            </div>
          </div>

          <div className="space-y-2">
            <Label>Network</Label>
            <NetworkSelector
              selectedNetwork={network}
              onNetworkChange={setNetwork}
              variant="buttons"
              size="sm"
            />
          </div>

          {serviceType === "data" ? (
            <div className="space-y-2">
              <Label>Data Plan</Label>
              <Select value={planId || ""} onValueChange={setPlanId}>
                <SelectTrigger data-testid="select-schedule-plan">
                  <SelectValue placeholder="Select a plan" />
                </SelectTrigger>
                <SelectContent>
                  {plans.slice(0, 15).map((plan) => (
                    <SelectItem key={plan.id} value={plan.id}>
                      {plan.dataAmount} - {plan.validity} - ₦{plan.sellingPrice.toLocaleString()}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          ) : (
            <div className="space-y-2">
              <Label>Airtime Amount</Label>
              <div className="grid grid-cols-4 gap-1">
                {AIRTIME_AMOUNTS.slice(0, 4).map((amount) => (
                  <Button
                    key={amount}
                    variant={airtimeAmount === String(amount) ? "default" : "outline"}
                    size="sm"
                    onClick={() => setAirtimeAmount(String(amount))}
                  >
                    ₦{amount}
                  </Button>
                ))}
              </div>
              <Input
                type="number"
                placeholder="Or enter custom amount"
                value={airtimeAmount}
                onChange={(e) => setAirtimeAmount(e.target.value)}
                min={50}
                data-testid="input-schedule-airtime-amount"
              />
            </div>
          )}

          <PhoneInput
            value={phoneNumber}
            onChange={setPhoneNumber}
            selectedNetwork={network}
          />

          <div className="space-y-2">
            <Label>Frequency</Label>
            <Select value={frequency} onValueChange={(v) => setFrequency(v as ScheduleFrequency)}>
              <SelectTrigger data-testid="select-schedule-frequency">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="daily">Daily</SelectItem>
                <SelectItem value="weekly">Weekly</SelectItem>
                <SelectItem value="monthly">Monthly</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {frequency === "weekly" && (
            <div className="space-y-2">
              <Label>Day of Week</Label>
              <Select value={String(dayOfWeek)} onValueChange={(v) => setDayOfWeek(parseInt(v))}>
                <SelectTrigger data-testid="select-schedule-day-of-week">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {DAYS_OF_WEEK.map((day) => (
                    <SelectItem key={day.value} value={String(day.value)}>
                      {day.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          )}

          {frequency === "monthly" && (
            <div className="space-y-2">
              <Label>Day of Month</Label>
              <Select value={String(dayOfMonth)} onValueChange={(v) => setDayOfMonth(parseInt(v))}>
                <SelectTrigger data-testid="select-schedule-day-of-month">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {Array.from({ length: 28 }, (_, i) => i + 1).map((day) => (
                    <SelectItem key={day} value={String(day)}>
                      {day}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          )}

          <div className="space-y-2">
            <Label>Time of Day</Label>
            <Input
              type="time"
              value={timeOfDay}
              onChange={(e) => setTimeOfDay(e.target.value)}
              data-testid="input-schedule-time"
            />
          </div>
        </div>
        <DialogFooter>
          <Button
            onClick={handleSubmit}
            disabled={!canCreateSchedule || createScheduleMutation.isPending}
            data-testid="button-confirm-schedule"
          >
            {createScheduleMutation.isPending ? (
              <Loader2 className="h-4 w-4 animate-spin mr-2" />
            ) : (
              <Calendar className="h-4 w-4 mr-2" />
            )}
            Create Schedule
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
