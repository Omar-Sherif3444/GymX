import { useEffect, useState } from "react";

import MemberProfileHeader from "./member profile/MemberProfileHeader";
import MemberStats from "./member profile/MemberStats";
import PersonalDetails from "./member profile/PersonalDetails";
import MembershipCard from "./member profile/MembershipCard";
import RecentVisits from "./member profile/RecentVisits";
import AttendanceOverview from "./member profile/AttendanceOverview";
import MemberHomeSkeleton from "./member profile/MemberHomeSkeleton";
import { confirmDialog, showError, showSuccess } from "../../utils/alerts";
import { memberData } from "./member profile/memberData";
import { useAuth } from "../../context/AuthContext";

// turn the user from the backend into the shape the components expect
const mapUser = (user, prev) => ({
  profile: {
    ...prev.profile,
    id: user._id,
    name: user.name,
    initials: user.name
      .split(" ")
      .map((word) => word[0])
      .slice(0, 2)
      .join("")
      .toUpperCase(),
    avatar: user.profileImage?.url || null,
    memberSince: new Date(user.createdAt).toLocaleDateString("en-US", {
      month: "long",
      year: "numeric",
    }),
  },
  personalDetails: {
    ...prev.personalDetails,
    fullName: user.name,
    email: user.email,
  },
});

const MemberHomeContent = ({ userData, editUser, removePhoto }) => {
  // memberData = placeholders for the parts not connected to the backend yet
  const [member, setMember] = useState(() => ({
    ...memberData,
    ...mapUser(userData, memberData),
  }));

  // keep in sync when the context refetches (after an edit)
  useEffect(() => {
    setMember((prev) => ({ ...prev, ...mapUser(userData, prev) }));
  }, [userData]);

  // Save personal details
  const handleSaveDetails = async (updatedDetails) => {
    try {
      const data = new FormData();
      data.append("name", updatedDetails.fullName);
      data.append("email", updatedDetails.email);
      await editUser(data);
      showSuccess("Details saved");
    } catch (err) {
      showError(err.message || "Failed to save details");
    }
  };

  // Upload profile photo
  const handleUploadPhoto = async (e) => {
    const file = e.target.files?.[0];
    e.target.value = ""; // allow picking the same file again
    if (!file) return;

    try {
      const data = new FormData();
      data.append("profileImage", file);
      await editUser(data);
      showSuccess("Photo updated");
    } catch (err) {
      showError(err.message || "Failed to upload photo");
    }
  };

  // Remove profile photo
  const handleRemovePhoto = async () => {
    if (!member.profile.avatar) return; // nothing to remove

    const confirmed = await confirmDialog({
      title: "Remove photo?",
      text: "Your profile photo will be deleted.",
      confirmText: "Remove",
      danger: true,
    });

    if (!confirmed) return;

    try {
      await removePhoto();
      showSuccess("Photo removed");
    } catch (err) {
      showError(err.message || "Failed to remove photo");
    }
  };

  const handleRenew = () => {
    // Later: navigate to membership renewal page.
  };
  const { user, logout } = useAuth();

  return (
    <div className="min-h-screen w-full bg-var(--gym-bg) py-6 px-4 sm:px-6 lg:px-8 xl:px-10">
      <div className="w-full max-w-none space-y-4">
        <MemberProfileHeader
          profile={member.profile}
          onUploadPhoto={handleUploadPhoto}
          onRemovePhoto={handleRemovePhoto}
        />

        {user?.role === "member" && (
          <div>
            <AttendanceOverview attendance={member.attendance} />
            {/* <MemberStats stats={member.stats} /> */}
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-[2.2fr_1fr] gap-4">
          <div className="min-w-0">
            <PersonalDetails
              details={member.personalDetails}
              onSave={handleSaveDetails}
            />
          </div>
          {user?.role === "member" && (
            <div className="min-w-0 space-y-4">
              <MembershipCard
                membership={member.membership}
                onRenew={handleRenew}
              />
              {/* <RecentVisits visits={member.recentVisits} /> */}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

const MemberHome = ({
  userData,
  loading,
  error,
  onRetry,
  editUser,
  removePhoto,
}) => {
  // skeleton only for the first load, so refetching after an edit doesn't flash it
  if (loading && !userData) return <MemberHomeSkeleton />;

  if (error && !userData) {
    return (
      <div className="flex min-h-[60vh] flex-col items-center justify-center gap-4 px-4 text-center">
        <p className="font-[Barlow] text-base font-semibold text-red-500">
          {error}
        </p>
        <button
          type="button"
          onClick={onRetry}
          className="rounded-lg bg-orange px-5 py-2.5 font-[Barlow] text-sm font-bold text-white hover:brightness-110"
        >
          Try again
        </button>
      </div>
    );
  }

  if (!userData) return <MemberHomeSkeleton />;

  return (
    <MemberHomeContent
      userData={userData}
      editUser={editUser}
      removePhoto={removePhoto}
    />
  );
};

export default MemberHome;
