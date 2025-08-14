import { useState } from "react";
import { useParams, useLocation } from "wouter";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { ObjectUploader } from "@/components/ObjectUploader";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { CheckCircle, Camera, Plus, X } from "lucide-react";
import { formatDuration } from "@/lib/timeUtils";

interface StudySession {
  id: string;
  timerType: string;
  durationMinutes: number;
  subject: string | null;
  notes: string | null;
  tags: string[] | null;
  photoProofUrl: string | null;
}

export default function SessionEndPage() {
  const { sessionId } = useParams<{ sessionId: string }>();
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  
  const [notes, setNotes] = useState("");
  const [subject, setSubject] = useState("");
  const [tags, setTags] = useState<string[]>([]);
  const [newTag, setNewTag] = useState("");
  const [photoUrl, setPhotoUrl] = useState<string | null>(null);

  const { data: session, isLoading } = useQuery<StudySession>({
    queryKey: ["/api/sessions", sessionId],
    enabled: !!sessionId,
  });

  const updateSessionMutation = useMutation({
    mutationFn: (data: { subject?: string; notes?: string; tags?: string[]; photoProofUrl?: string }) =>
      apiRequest("PATCH", `/api/sessions/${sessionId}`, data),
    onSuccess: () => {
      // Force remove the cached queries to ensure fresh data
      queryClient.removeQueries({ queryKey: ["/api/sessions/active"] });
      queryClient.invalidateQueries({ queryKey: ["/api/sessions"] });
      queryClient.invalidateQueries({ queryKey: ["/api/users/current"] });
      toast({ title: "Session saved successfully!", description: "Great work on your study session." });
      setLocation("/study");
    },
    onError: () => {
      toast({ title: "Error", description: "Failed to save session", variant: "destructive" });
    },
  });

  const handleSaveSession = () => {
    updateSessionMutation.mutate({
      subject: subject || undefined,
      notes: notes || undefined,
      tags: tags.length > 0 ? tags : undefined,
      photoProofUrl: photoUrl || undefined,
    });
  };

  const handleSkipSave = () => {
    // Force remove the cached queries to ensure study tab resets
    queryClient.removeQueries({ queryKey: ["/api/sessions/active"] });
    setLocation("/study");
  };

  const addTag = () => {
    if (newTag.trim() && !tags.includes(newTag.trim())) {
      setTags([...tags, newTag.trim()]);
      setNewTag("");
    }
  };

  const removeTag = (tagToRemove: string) => {
    setTags(tags.filter(tag => tag !== tagToRemove));
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === "Enter") {
      addTag();
    }
  };

  const handleGetUploadParameters = async () => {
    const response = await apiRequest("POST", "/api/objects/upload", {});
    const data = await response.json();
    return {
      method: "PUT" as const,
      url: data.uploadURL,
    };
  };

  const handleUploadComplete = async (result: any) => {
    if (result.successful && result.successful[0]) {
      const uploadUrl = result.successful[0].uploadURL;
      setPhotoUrl(uploadUrl);
      toast({ title: "Photo uploaded!", description: "Your study proof has been saved." });
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-50">
        <div className="bg-gradient-to-r from-green-500 to-green-600 text-white p-6 text-center">
          <div className="animate-pulse">
            <div className="h-12 w-12 bg-white/20 rounded-full mx-auto mb-4"></div>
            <div className="h-8 bg-white/20 rounded mb-2"></div>
            <div className="h-4 bg-white/20 rounded w-1/2 mx-auto"></div>
          </div>
        </div>
      </div>
    );
  }

  if (!session) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <Card className="p-6 text-center">
          <h2 className="text-xl font-bold text-gray-900 mb-2">Session not found</h2>
          <p className="text-gray-500 mb-4">The study session could not be loaded.</p>
          <Button onClick={() => setLocation("/leaderboard")}>
            Go to Leaderboard
          </Button>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 pb-20">
      {/* Header */}
      <div className="bg-gradient-to-r from-green-500 to-green-600 text-white p-6 text-center">
        <div className="mb-4">
          <CheckCircle className="w-12 h-12 mx-auto mb-2" />
        </div>
        <h1 className="text-2xl font-bold mb-2">Session Complete!</h1>
        <p className="text-green-100">Great work on your {session.durationMinutes}-minute study session</p>
      </div>

      <div className="p-6 space-y-6">
        {/* Session Summary */}
        <Card className="p-6">
          <h3 className="font-semibold text-gray-900 mb-4 text-center">Session Summary</h3>
          <div className="grid grid-cols-2 gap-4 text-center">
            <div>
              <div className="text-2xl font-bold text-accent-blue" data-testid="session-duration">
                {formatDuration(session.durationMinutes)}
              </div>
              <div className="text-sm text-gray-500">Duration</div>
            </div>
            <div>
              <div className="text-2xl font-bold text-purple-600 capitalize" data-testid="session-type">
                {session.timerType}
              </div>
              <div className="text-sm text-gray-500">Timer Type</div>
            </div>
          </div>
        </Card>

        {/* Photo Proof Section */}
        <Card className="p-4">
          <h3 className="font-semibold text-gray-900 mb-3">Add Photo Proof</h3>
          {photoUrl ? (
            <div className="border-2 border-green-200 bg-green-50 rounded-lg p-4 text-center">
              <CheckCircle className="w-8 h-8 text-green-500 mx-auto mb-2" />
              <p className="text-green-700 font-medium">Photo uploaded successfully!</p>
              <Button
                variant="outline"
                size="sm"
                className="mt-2"
                onClick={() => setPhotoUrl(null)}
                data-testid="button-replace-photo"
              >
                Replace Photo
              </Button>
            </div>
          ) : (
            <div className="border-2 border-dashed border-gray-300 rounded-lg p-8 text-center">
              <Camera className="w-8 h-8 text-gray-400 mx-auto mb-2" />
              <p className="text-gray-500 mb-3">Take a photo or choose from your gallery to verify your study session</p>
              <ObjectUploader
                maxNumberOfFiles={1}
                maxFileSize={10485760}
                onGetUploadParameters={handleGetUploadParameters}
                onComplete={handleUploadComplete}
                buttonClassName="bg-accent-blue text-white px-6 py-2 rounded-lg font-medium"
              >
                <Plus className="w-4 h-4 mr-2 inline" />
                Add Photo
              </ObjectUploader>
            </div>
          )}
        </Card>

        {/* Subject Input */}
        <Card className="p-4">
          <h3 className="font-semibold text-gray-900 mb-3">Subject</h3>
          <Input
            type="text"
            placeholder="What subject did you study? (e.g., Calculus, History, Spanish)"
            value={subject}
            onChange={(e) => setSubject(e.target.value)}
            data-testid="input-subject"
          />
        </Card>

        {/* Study Notes Section */}
        <Card className="p-4">
          <h3 className="font-semibold text-gray-900 mb-3">What did you study?</h3>
          <Textarea
            placeholder="Describe what you studied, key concepts learned, or progress made..."
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            className="h-24 resize-none"
            data-testid="textarea-notes"
          />
        </Card>

        {/* Subject/Tags Section */}
        <Card className="p-4">
          <h3 className="font-semibold text-gray-900 mb-3">Subject Tags</h3>
          <div className="flex flex-wrap gap-2 mb-3">
            {tags.map((tag) => (
              <Badge
                key={tag}
                variant="secondary"
                className="bg-accent-blue text-white flex items-center gap-1"
                data-testid={`tag-${tag}`}
              >
                {tag}
                <Button
                  variant="ghost"
                  size="sm"
                  className="h-auto p-0 hover:bg-transparent"
                  onClick={() => removeTag(tag)}
                >
                  <X className="w-3 h-3" />
                </Button>
              </Badge>
            ))}
          </div>
          <div className="flex gap-2">
            <Input
              type="text"
              placeholder="Add tags (e.g., Math, History, Spanish)..."
              value={newTag}
              onChange={(e) => setNewTag(e.target.value)}
              onKeyPress={handleKeyPress}
              className="flex-1"
              data-testid="input-new-tag"
            />
            <Button
              onClick={addTag}
              variant="outline"
              size="sm"
              data-testid="button-add-tag"
            >
              <Plus className="w-4 h-4" />
            </Button>
          </div>
        </Card>

        {/* Action Buttons */}
        <div className="space-y-3">
          <Button
            onClick={handleSaveSession}
            disabled={updateSessionMutation.isPending}
            className="w-full bg-gradient-to-r from-navy to-accent-blue text-white py-3 rounded-xl font-semibold"
            data-testid="button-save-session"
          >
            {updateSessionMutation.isPending ? "Saving..." : "Save Session"}
          </Button>
          <Button
            onClick={handleSkipSave}
            variant="outline"
            className="w-full py-3 rounded-xl font-medium"
            data-testid="button-skip-save"
          >
            Skip
          </Button>
        </div>
      </div>
    </div>
  );
}
