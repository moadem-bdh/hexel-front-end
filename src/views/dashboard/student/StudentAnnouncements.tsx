"use client";

import { Megaphone } from "lucide-react";
import { usePlatform } from "@/contexts/PlatformContext";
import { useAuth } from "@/contexts/AuthContext";
import { getAudienceLabel, getStudentAnnouncements, getUser } from "@/data/selectors";
import PageHeader from "@/components/ui/PageHeader";
import EmptyState from "@/components/ui/EmptyState";
import AnnouncementCard from "@/components/dashboard/AnnouncementCard";

export default function StudentAnnouncements() {
  const { data } = usePlatform();
  const { user } = useAuth();
  if (!user) return null;

  // School-wide, your groups and your approved courses
  const announcements = getStudentAnnouncements(data, user.id);

  return (
    <div>
      <PageHeader title="Announcements" description="News from the school and from your courses." />
      {announcements.length === 0 ? (
        <EmptyState icon={<Megaphone className="size-6" />} title="No announcements" />
      ) : (
        <div className="flex flex-col gap-4">
          {announcements.map((announcement) => (
            <AnnouncementCard
              key={announcement.id}
              announcement={announcement}
              audienceLabel={getAudienceLabel(data, announcement.audience, announcement.courseId, announcement.groupId)}
              authorName={getUser(data, announcement.authorId, announcement.authorRole)?.fullName}
            />
          ))}
        </div>
      )}
    </div>
  );
}
