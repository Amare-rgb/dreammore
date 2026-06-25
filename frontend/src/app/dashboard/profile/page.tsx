"use client";

import { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import DashboardNav from "@/components/DashboardNav";
import { Card } from "@/components/ui/Card";
import Button from "@/components/ui/Button";
import Alert from "@/components/ui/Alert";
import Input from "@/components/ui/Input";
import { useRequireAuth } from "@/hooks/useRequireAuth";
import api, { getErrorMessage } from "@/lib/api";

const NAV_LINKS = [
  { href: "/dashboard", label: "Events" },
  { href: "/dashboard/certificates", label: "My certificates" },
  { href: "/dashboard/profile", label: "Profile" },
];

export default function ProfilePage() {
  const { user, loading: authLoading } = useRequireAuth("USER");

  const [profile, setProfile] = useState({
    name: "",
    email: "",
    job: "",
    phone: "",
    picture: "",
  });

  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [synced, setSynced] = useState(false);

  // ✅ FIX: Call setState during render (not inside useEffect)
  // This is the React-recommended pattern for one-time initialization from props/external state.
  // It runs synchronously during render, triggers only one extra render on first load, and never cascades.
  if (user && !synced) {
    setProfile({
      name: user.name || "",
      email: user.email || "",
      job: user.job || "",
      phone: user.phone || "",
      picture: user.picture || "",
    });
    setSynced(true);
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setSuccess("");
    setSaving(true);

    try {
      const response = await api.put("/users/profile", profile);
      setSuccess("Profile updated successfully!");
      const storedUser = JSON.parse(localStorage.getItem("dreammore_user") || "{}");
      localStorage.setItem("dreammore_user", JSON.stringify({ ...storedUser, ...response.data.user }));
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setProfile({ ...profile, [e.target.name]: e.target.value });
  };

  if (authLoading || !user || !synced) {
    return <div className="min-h-screen" style={{ backgroundColor: "var(--color-cream)" }} />;
  }

  return (
    <div className="min-h-screen" style={{ backgroundColor: "var(--color-cream)" }}>
      <DashboardNav links={NAV_LINKS} />

      <main className="mx-auto max-w-3xl px-6 py-10">
        <div className="mb-8">
          <h1 className="font-display text-2xl font-bold" style={{ color: "var(--color-navy-900)" }}>
            My Profile
          </h1>
          <p className="mt-1 text-sm" style={{ color: "var(--color-navy-500)" }}>
            Manage your personal information
          </p>
        </div>

        {error && (
          <div className="mb-6">
            <Alert tone="danger">{error}</Alert>
          </div>
        )}

        {success && (
          <div className="mb-6">
            <Alert tone="success">{success}</Alert>
          </div>
        )}

        <Card className="p-6">
          <form onSubmit={handleSubmit} className="space-y-4">
            {/* Profile Picture */}
            <div className="flex items-center gap-4">
              {profile.picture ? (
                <Image
                  src={profile.picture}
                  alt={profile.name}
                  width={64}
                  height={64}
                  className="rounded-full"
                />
              ) : (
                <div className="flex h-16 w-16 items-center justify-center rounded-full bg-orange-500 text-2xl text-white">
                  {profile.name?.charAt(0)?.toUpperCase() || "U"}
                </div>
              )}
              <div>
                <p className="text-sm font-medium text-navy-900">{profile.name}</p>
                <p className="text-xs text-navy-500">{profile.email}</p>
              </div>
            </div>

            <Input
              label="Full Name"
              name="name"
              value={profile.name}
              onChange={handleChange}
              required
            />

            <Input
              label="Email"
              name="email"
              type="email"
              value={profile.email}
              onChange={handleChange}
              required
              disabled
            />

            <Input
              label="Job Title"
              name="job"
              value={profile.job}
              onChange={handleChange}
              placeholder="e.g., Software Developer"
            />

            <Input
              label="Phone Number"
              name="phone"
              type="tel"
              value={profile.phone}
              onChange={handleChange}
              placeholder="e.g., +251 912 345 678"
            />

            <div className="flex gap-3 pt-4">
              <Button type="submit" loading={saving}>
                Save Changes
              </Button>
              <Link href="/dashboard">
                <Button variant="ghost">Cancel</Button>
              </Link>
            </div>
          </form>
        </Card>
      </main>
    </div>
  );
}