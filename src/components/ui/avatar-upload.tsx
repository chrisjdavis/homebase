"use client"

import { useRef, useState } from "react"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Button } from "@/components/ui/button"
import { Camera, X } from "lucide-react"

interface AvatarUploadProps {
  value: File | null
  onChange: (file: File | null) => void
  currentImage?: string | null
  onRemove?: () => void
}

export function AvatarUpload({ value, onChange, currentImage, onRemove }: AvatarUploadProps) {
  const inputRef = useRef<HTMLInputElement>(null)
  const [preview, setPreview] = useState<string | null>(null)

  function handleFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0]
    if (file) {
      onChange(file)
      const reader = new FileReader()
      reader.onloadend = () => {
        setPreview(reader.result as string)
      }
      reader.readAsDataURL(file)
    }
  }

  function handleRemove() {
    onChange(null)
    setPreview(null)
    if (inputRef.current) {
      inputRef.current.value = ""
    }
    onRemove?.()
  }

  const imageToShow = preview || currentImage

  return (
    <div className="flex items-center gap-4">
      <Avatar className="h-20 w-20 aspect-square rounded-lg">
        <AvatarImage 
          src={imageToShow || undefined} 
          className="object-cover"
        />
        <AvatarFallback>
          <Camera className="h-8 w-8 text-muted-foreground" />
        </AvatarFallback>
      </Avatar>
      <div className="flex flex-col gap-2">
        <input
          ref={inputRef}
          type="file"
          accept="image/*"
          className="hidden"
          onChange={handleFileChange}
        />
        <div className="flex gap-2">
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => inputRef.current?.click()}
          >
            Change
          </Button>
          {imageToShow && (
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={handleRemove}
            >
              <X className="h-4 w-4" />
            </Button>
          )}
        </div>
        <p className="text-xs text-muted-foreground">
          Recommended: Square image, at least 100x100px
        </p>
      </div>
    </div>
  )
} 