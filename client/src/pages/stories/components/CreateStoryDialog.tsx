import { useState, useRef } from "react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Progress } from "@/components/ui/progress";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { useToast } from "@/hooks/use-toast";
import { Image as ImageIcon, Type } from "lucide-react";
import { useCreateStory } from "../hooks";
import { BACKGROUND_COLORS, FONT_STYLES } from "../constants";

interface CreateStoryDialogProps {
  isOpen: boolean;
  onClose: () => void;
}

export function CreateStoryDialog({ isOpen, onClose }: CreateStoryDialogProps) {
  const [storyType, setStoryType] = useState<"text" | "image" | "video">("text");
  const [textContent, setTextContent] = useState("");
  const [backgroundColor, setBackgroundColor] = useState(BACKGROUND_COLORS[0]);
  const [fontStyle, setFontStyle] = useState("sans-serif");
  const [mediaFile, setMediaFile] = useState<File | null>(null);
  const [mediaPreview, setMediaPreview] = useState<string | null>(null);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [isUploading, setIsUploading] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const { toast } = useToast();
  
  const createMutation = useCreateStory();
  
  const handleClose = () => {
    setStoryType("text");
    setTextContent("");
    setBackgroundColor(BACKGROUND_COLORS[0]);
    setFontStyle("sans-serif");
    setMediaFile(null);
    setMediaPreview(null);
    setUploadProgress(0);
    setIsUploading(false);
    onClose();
  };
  
  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setMediaFile(file);
      const reader = new FileReader();
      reader.onload = () => setMediaPreview(reader.result as string);
      reader.readAsDataURL(file);
      
      if (file.type.startsWith("video/")) {
        setStoryType("video");
      } else {
        setStoryType("image");
      }
    }
  };
  
  const handleSubmit = () => {
    if (storyType === "text" && !textContent.trim()) {
      toast({ title: "Please enter some text", variant: "destructive" });
      return;
    }
    
    if ((storyType === "image" || storyType === "video") && !mediaFile) {
      toast({ title: "Please select a file", variant: "destructive" });
      return;
    }
    
    const formData = new FormData();
    formData.append("type", storyType);
    
    if (storyType === "text") {
      formData.append("textContent", textContent);
      formData.append("backgroundColor", backgroundColor);
      formData.append("fontStyle", fontStyle);
    } else if (mediaFile) {
      formData.append("media", mediaFile);
    }
    
    setIsUploading(true);
    createMutation.mutate(
      { 
        formData,
        onProgress: (percent) => setUploadProgress(percent),
      },
      {
        onSuccess: () => {
          setIsUploading(false);
          handleClose();
        },
        onError: () => {
          setIsUploading(false);
        },
      }
    );
  };
  
  const canSubmit = storyType === "text" 
    ? textContent.trim().length > 0 
    : !!mediaFile;

  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && handleClose()}>
      <DialogContent className="max-w-md p-0 flex flex-col max-h-[80vh] sm:max-h-[85vh] overflow-hidden">
        <DialogHeader className="p-4 border-b shrink-0">
          <DialogTitle>Create Story</DialogTitle>
        </DialogHeader>
        
        <div className="flex-1 overflow-y-auto min-h-0 p-4">
          <div className="flex gap-2 mb-4">
            <Button
              variant={storyType === "text" ? "default" : "outline"}
              onClick={() => {
                setStoryType("text");
                setMediaFile(null);
                setMediaPreview(null);
              }}
              className="flex-1"
              data-testid="button-story-type-text"
              aria-label="Create text story"
            >
              <Type className="w-4 h-4 mr-2" aria-hidden="true" />
              Text
            </Button>
            <Button
              variant={(storyType === "image" || storyType === "video") ? "default" : "outline"}
              onClick={() => {
                fileInputRef.current?.click();
              }}
              className="flex-1"
              data-testid="button-story-type-media"
              aria-label="Upload photo or video for story"
            >
              <ImageIcon className="w-4 h-4 mr-2" aria-hidden="true" />
              Media
            </Button>
          </div>
          
          <input
            ref={fileInputRef}
            type="file"
            accept="image/*,video/*"
            className="hidden"
            onChange={handleFileSelect}
            data-testid="input-story-media"
            aria-label="Upload photo or video for story"
          />
          
          {storyType === "text" ? (
            <>
              <div 
                className="aspect-[9/16] max-h-[35vh] rounded-lg mb-4 flex items-center justify-center p-4"
                style={{ backgroundColor }}
              >
                <Textarea
                  value={textContent}
                  onChange={(e) => setTextContent(e.target.value)}
                  placeholder="Type your story..."
                  className="bg-transparent border-none text-white text-xl text-center resize-none focus-visible:ring-0 placeholder:text-white/50"
                  style={{ fontFamily: fontStyle }}
                  rows={6}
                  data-testid="textarea-story-text"
                />
              </div>
              
              <div className="mb-4">
                <p className="text-sm text-muted-foreground mb-2">Background Color</p>
                <div className="flex gap-2 flex-wrap">
                  {BACKGROUND_COLORS.map(color => (
                    <button
                      key={color}
                      className={`w-8 h-8 rounded-full ${backgroundColor === color ? "ring-2 ring-offset-2 ring-foreground" : ""}`}
                      style={{ backgroundColor: color }}
                      onClick={() => setBackgroundColor(color)}
                      data-testid={`color-${color.replace("#", "")}`}
                    />
                  ))}
                </div>
              </div>
              
              <div className="mb-4">
                <p className="text-sm text-muted-foreground mb-2">Font Style</p>
                <div className="flex gap-2 flex-wrap">
                  {FONT_STYLES.map(font => (
                    <Button
                      key={font.value}
                      variant={fontStyle === font.value ? "default" : "outline"}
                      size="sm"
                      onClick={() => setFontStyle(font.value)}
                      style={{ fontFamily: font.value }}
                      data-testid={`font-${font.value}`}
                    >
                      {font.name}
                    </Button>
                  ))}
                </div>
              </div>
            </>
          ) : (
            <div 
              className="aspect-[9/16] max-h-[35vh] rounded-lg mb-4 bg-muted flex items-center justify-center overflow-hidden cursor-pointer"
              onClick={() => !mediaPreview && fileInputRef.current?.click()}
            >
              {mediaPreview ? (
                storyType === "video" ? (
                  <video 
                    src={mediaPreview} 
                    className="w-full h-full object-contain" 
                    controls
                    playsInline
                    data-testid="preview-video"
                  />
                ) : (
                  <img 
                    src={mediaPreview} 
                    alt="Preview" 
                    className="w-full h-full object-contain"
                    data-testid="preview-image"
                  />
                )
              ) : (
                <div className="text-center text-muted-foreground p-4">
                  <ImageIcon className="w-12 h-12 mx-auto mb-2" />
                  <p>Tap to select media</p>
                </div>
              )}
            </div>
          )}
          
          {mediaPreview && (storyType === "image" || storyType === "video") && (
            <Button
              variant="outline"
              size="sm"
              onClick={() => fileInputRef.current?.click()}
              className="w-full mb-4"
              data-testid="button-change-media"
            >
              <ImageIcon className="w-4 h-4 mr-2" />
              Change Media
            </Button>
          )}
        </div>
        
        <div className="shrink-0 p-4 border-t bg-background z-50">
          {isUploading && (
            <div className="mb-3">
              <div className="flex items-center justify-between text-sm text-muted-foreground mb-1">
                <span>Uploading...</span>
                <span>{uploadProgress}%</span>
              </div>
              <Progress value={uploadProgress} className="h-2" data-testid="upload-progress" />
            </div>
          )}
          
          <Button
            className="w-full"
            onClick={handleSubmit}
            disabled={createMutation.isPending || isUploading || !canSubmit}
            data-testid="button-post-story"
          >
            {isUploading ? (
              <>
                <svg className="animate-spin -ml-1 mr-2 h-4 w-4" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                </svg>
                Uploading {uploadProgress}%
              </>
            ) : createMutation.isPending ? (
              "Posting..."
            ) : (
              "Post Story"
            )}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
