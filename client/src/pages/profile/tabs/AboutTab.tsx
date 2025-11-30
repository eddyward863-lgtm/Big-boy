import { MapPin, Calendar, Mail, Phone, User } from "lucide-react";
import { SiInstagram } from "react-icons/si";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Music } from "lucide-react";
import { LocationBadge } from "@/components/features/LocationBadge";
import { formatJoinDate } from "../utils";
import type { ProfileUser } from "../types";

interface AboutTabProps {
  user: ProfileUser;
}

export function AboutTab({ user }: AboutTabProps) {
  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-base flex items-center gap-2">
          <User className="h-5 w-5" />
          About
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {user.bio && (
          <div>
            <h4 className="text-sm font-medium text-muted-foreground mb-1">Bio</h4>
            <p className="text-sm">{user.bio}</p>
          </div>
        )}

        <div className="grid gap-3">
          {user.latitude && user.longitude && (
            <div className="flex items-center gap-3">
              <MapPin className="h-4 w-4 text-muted-foreground" />
              <LocationBadge
                latitude={user.latitude}
                longitude={user.longitude}
                variant="default"
              />
            </div>
          )}

          {user.location && !user.latitude && (
            <div className="flex items-center gap-3">
              <MapPin className="h-4 w-4 text-muted-foreground" />
              <span className="text-sm">{user.location}</span>
            </div>
          )}

          {user.createdAt && (
            <div className="flex items-center gap-3">
              <Calendar className="h-4 w-4 text-muted-foreground" />
              <span className="text-sm">Joined {formatJoinDate(user.createdAt)}</span>
            </div>
          )}

          {user.email && (
            <div className="flex items-center gap-3">
              <Mail className="h-4 w-4 text-muted-foreground" />
              <span className="text-sm">{user.email}</span>
            </div>
          )}

          {user.phoneNumber && (
            <div className="flex items-center gap-3">
              <Phone className="h-4 w-4 text-muted-foreground" />
              <span className="text-sm">{user.phoneNumber}</span>
            </div>
          )}
        </div>

        {(user.instagramHandle || user.tiktokHandle) && (
          <div>
            <h4 className="text-sm font-medium text-muted-foreground mb-2">Social Links</h4>
            <div className="flex flex-wrap gap-3">
              {user.instagramHandle && (
                <a
                  href={`https://instagram.com/${user.instagramHandle}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground transition-colors"
                >
                  <SiInstagram className="h-4 w-4" />
                  @{user.instagramHandle}
                </a>
              )}
              {user.tiktokHandle && (
                <a
                  href={`https://tiktok.com/@${user.tiktokHandle}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground transition-colors"
                >
                  <Music className="h-4 w-4" />
                  @{user.tiktokHandle}
                </a>
              )}
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
