import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Slider } from "@/components/ui/slider";
import { Label } from "@/components/ui/label";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Settings,
  Sun,
  Moon,
  Type,
  AlignJustify,
  RotateCcw,
} from "lucide-react";
import { FONT_OPTIONS, THEME_OPTIONS } from "../constants";
import type { ReaderSettings } from "../types";

interface ReaderToolbarProps {
  settings: ReaderSettings;
  onSettingsChange: (updates: Partial<ReaderSettings>) => void;
  onReset: () => void;
}

export function ReaderToolbar({
  settings,
  onSettingsChange,
  onReset,
}: ReaderToolbarProps) {
  const [open, setOpen] = useState(false);

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button variant="ghost" size="icon" data-testid="button-reader-settings">
          <Settings className="h-5 w-5" />
        </Button>
      </PopoverTrigger>
      <PopoverContent className="w-80" align="end">
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h4 className="font-medium">Reading Settings</h4>
            <Button variant="ghost" size="sm" onClick={onReset} data-testid="button-reset-settings">
              <RotateCcw className="h-4 w-4 mr-1" />
              Reset
            </Button>
          </div>

          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <Label className="flex items-center gap-2">
                <Type className="h-4 w-4" />
                Font Size
              </Label>
              <span className="text-sm text-muted-foreground">{settings.fontSize}px</span>
            </div>
            <Slider
              value={[settings.fontSize]}
              min={12}
              max={28}
              step={1}
              onValueChange={([value]) => onSettingsChange({ fontSize: value })}
              data-testid="slider-font-size"
            />
          </div>

          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <Label className="flex items-center gap-2">
                <AlignJustify className="h-4 w-4" />
                Line Height
              </Label>
              <span className="text-sm text-muted-foreground">{settings.lineHeight}</span>
            </div>
            <Slider
              value={[settings.lineHeight]}
              min={1.2}
              max={2.5}
              step={0.1}
              onValueChange={([value]) => onSettingsChange({ lineHeight: value })}
              data-testid="slider-line-height"
            />
          </div>

          <div className="space-y-2">
            <Label>Font Family</Label>
            <Select
              value={settings.fontFamily}
              onValueChange={(value) => onSettingsChange({ fontFamily: value })}
            >
              <SelectTrigger data-testid="select-font-family">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {FONT_OPTIONS.map((font) => (
                  <SelectItem key={font.id} value={font.id} style={{ fontFamily: font.id }}>
                    {font.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <Label>Theme</Label>
            <div className="flex gap-2">
              {THEME_OPTIONS.map((theme) => (
                <button
                  key={theme.id}
                  onClick={() => onSettingsChange({ theme: theme.id as ReaderSettings["theme"] })}
                  className={`flex-1 p-3 rounded-md border transition-all ${
                    settings.theme === theme.id
                      ? "ring-2 ring-primary"
                      : "hover:border-muted-foreground/50"
                  }`}
                  style={{ backgroundColor: theme.bg, color: theme.text }}
                  data-testid={`button-theme-${theme.id}`}
                >
                  <div className="flex flex-col items-center gap-1">
                    {theme.id === "light" && <Sun className="h-4 w-4" />}
                    {theme.id === "dark" && <Moon className="h-4 w-4" />}
                    {theme.id === "sepia" && <Type className="h-4 w-4" />}
                    <span className="text-xs">{theme.name}</span>
                  </div>
                </button>
              ))}
            </div>
          </div>
        </div>
      </PopoverContent>
    </Popover>
  );
}

interface ProgressBarProps {
  progress: number;
}

export function ProgressBar({ progress }: ProgressBarProps) {
  return (
    <div className="h-1 w-full bg-muted overflow-hidden">
      <div
        className="h-full bg-primary transition-all duration-300"
        style={{ width: `${Math.min(100, Math.max(0, progress))}%` }}
      />
    </div>
  );
}
