// frontend/src/app/dashboard/attendance/page.tsx
"use client";

import { useEffect, useState, useCallback, useMemo } from "react";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import DashboardNav from "@/components/DashboardNav";
import { Card } from "@/components/ui/Card";
import Button from "@/components/ui/Button";
import Alert from "@/components/ui/Alert";
import { Search, RefreshCw, Calendar, Clock, CheckCircle } from "lucide-react";

const NAV_LINKS = [
  { href: "/dashboard", label: "Dashboard" },
  { href: "/dashboard/attendance", label: "Attendance" },
  { href: "/dashboard/events", label: "Events" },
  { href: "/dashboard/certificates", label: "Certificates" },
];

interface DailyAttendance {
  id: string;
  date: string;
  checkInAt: string;
  checkOutAt: string | null;
  status: "PRESENT" | "LATE";
  session: {
    id: string;
    date: string;
  };
}

export default function DashboardAttendancePage() {
  const { data: session, status } = useSession();
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [attendances, setAttendances] = useState<DailyAttendance[]>([]);
  const [stats, setStats] = useState({
    total: 0,
    present: 0,
    late: 0,
    attendanceRate: 0,
  });
  const [searchTerm, setSearchTerm] = useState("");
  const [month, setMonth] = useState(new Date().getMonth() + 1);
  const [year, setYear] = useState(new Date().getFullYear());

  // Redirect if not authenticated
  useEffect(() => {
    if (status === "unauthenticated") {
      router.push("/login");
    }
  }, [status, router]);

  // Fetch attendance data
  const fetchAttendance = useCallback(async () => {
    try {
      const response = await fetch(
        `/api/daily-attendance/history?month=${month}&year=${year}`
      );
      if (!response.ok) {
        throw new Error("Failed to fetch attendance");
      }
      const data = await response.json();
      setAttendances(data.attendances || []);
      setError("");
      return data;
    } catch (err) {
      console.error("Error fetching attendance:", err);
      setError(err instanceof Error ? err.message : "Failed to load attendance data");
      return null;
    }
  }, [month, year]);

  // Fetch stats
  const fetchStats = useCallback(async () => {
    try {
      const response = await fetch(
        `/api/daily-attendance/stats?month=${month}&year=${year}`
      );
      if (!response.ok) {
        throw new Error("Failed to fetch stats");
      }
      const data = await response.json();
      setStats(data.stats || { total: 0, present: 0, late: 0, attendanceRate: 0 });
    } catch (err) {
      console.error("Error fetching stats:", err);
    }
  }, [month, year]);

  // Load data - fixed to avoid setState in effect body
  useEffect(() => {
    if (session) {
      const loadData = async () => {
        setLoading(true);
        try {
          await Promise.all([fetchAttendance(), fetchStats()]);
        } catch (err) {
          console.error("Error loading data:", err);
        } finally {
          setLoading(false);
        }
      };
      loadData();
    }
  }, [session, fetchAttendance, fetchStats]);

  // Filter attendance by search term - using useMemo
  const filteredAttendances = useMemo(() => {
    if (!searchTerm.trim()) {
      return attendances;
    }

    const term = searchTerm.toLowerCase().trim();
    return attendances.filter((att) => {
      const date = new Date(att.date).toLocaleDateString();
      return date.includes(term);
    });
  }, [attendances, searchTerm]);

  // No need for a separate useEffect to set filtered data

  const handleMonthChange = (newMonth: number) => {
    setMonth(newMonth);
  };

  const handleYearChange = (newYear: number) => {
    setYear(newYear);
  };

  const handleRefresh = async () => {
    setLoading(true);
    try {
      await Promise.all([fetchAttendance(), fetchStats()]);
    } catch (err) {
      console.error("Error refreshing data:", err);
    } finally {
      setLoading(false);
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case "PRESENT":
        return "bg-green-100 text-green-800";
      case "LATE":
        return "bg-yellow-100 text-yellow-800";
      default:
        return "bg-gray-100 text-gray-800";
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case "PRESENT":
        return <CheckCircle className="h-4 w-4 text-green-600" />;
      case "LATE":
        return <Clock className="h-4 w-4 text-yellow-600" />;
      default:
        return null;
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-cream">
        <DashboardNav links={NAV_LINKS} />
        <div className="flex items-center justify-center min-h-[60vh]">
          <div className="text-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-amber-500 mx-auto"></div>
            <p className="mt-4 text-navy-600">Loading attendance data...</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-cream">
      <DashboardNav links={NAV_LINKS} />

      <main className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-8">
          <div>
            <h1 className="font-display text-2xl font-bold text-navy-900">
              My Attendance
            </h1>
            <p className="mt-1 text-sm text-navy-500">
              Track your daily attendance and check-in history
            </p>
          </div>
          <div className="flex flex-wrap gap-3 items-center">
            <div className="flex gap-2">
              <select
                value={month}
                onChange={(e) => handleMonthChange(parseInt(e.target.value))}
                className="text-sm border border-navy-200 rounded px-3 py-2 focus:outline-none focus:ring-2 focus:ring-amber-500 bg-white"
                aria-label="Select month"
              >
                {Array.from({ length: 12 }, (_, i) => i + 1).map((m) => (
                  <option key={m} value={m}>
                    {new Date(2000, m - 1, 1).toLocaleString('default', { month: 'long' })}
                  </option>
                ))}
              </select>
              <select
                value={year}
                onChange={(e) => handleYearChange(parseInt(e.target.value))}
                className="text-sm border border-navy-200 rounded px-3 py-2 focus:outline-none focus:ring-2 focus:ring-amber-500 bg-white"
                aria-label="Select year"
              >
                {Array.from({ length: 5 }, (_, i) => new Date().getFullYear() - i).map((y) => (
                  <option key={y} value={y}>{y}</option>
                ))}
              </select>
            </div>
            <Button
              variant="secondary"
              size="sm"
              onClick={handleRefresh}
              className="flex items-center gap-2"
            >
              <RefreshCw className="h-4 w-4" />
              Refresh
            </Button>
          </div>
        </div>

        {/* Alerts */}
        {error && (
          <div className="mb-6">
            <Alert tone="danger">{error}</Alert>
          </div>
        )}

        {/* Stats Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
          <Card className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-navy-500">Total Days</p>
                <p className="text-2xl font-bold text-navy-900">{stats.total}</p>
              </div>
              <Calendar className="h-8 w-8 text-amber-500" />
            </div>
          </Card>
          <Card className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-navy-500">Present</p>
                <p className="text-2xl font-bold text-green-600">{stats.present}</p>
              </div>
              <CheckCircle className="h-8 w-8 text-green-500" />
            </div>
          </Card>
          <Card className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-navy-500">Late</p>
                <p className="text-2xl font-bold text-yellow-600">{stats.late}</p>
              </div>
              <Clock className="h-8 w-8 text-yellow-500" />
            </div>
          </Card>
          <Card className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-navy-500">Attendance Rate</p>
                <p className="text-2xl font-bold text-navy-900">{stats.attendanceRate}%</p>
              </div>
              <div className="h-8 w-8 rounded-full bg-blue-100 flex items-center justify-center">
                <span className="text-blue-600 text-sm font-bold">
                  {stats.attendanceRate}%
                </span>
              </div>
            </div>
          </Card>
        </div>

        {/* Search Bar */}
        <div className="mb-6">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-navy-400" />
            <input
              type="text"
              placeholder="Search by date..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-2 border border-navy-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-amber-500 focus:border-transparent bg-white text-navy-900"
              aria-label="Search attendance by date"
              title="Search by date"
            />
          </div>
        </div>

        {/* Attendance Table */}
        <Card className="overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full" aria-label="Attendance records table">
              <thead className="bg-navy-50 border-b border-navy-100">
                <tr>
                  <th className="px-4 py-3 text-left text-xs font-medium text-navy-500 uppercase tracking-wider">#</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-navy-500 uppercase tracking-wider">Date</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-navy-500 uppercase tracking-wider">Check In</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-navy-500 uppercase tracking-wider">Check Out</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-navy-500 uppercase tracking-wider">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-navy-100">
                {filteredAttendances.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="px-4 py-8 text-center text-navy-500">
                      {attendances.length === 0
                        ? "No attendance records found for this period."
                        : "No records match your search."}
                    </td>
                  </tr>
                ) : (
                  filteredAttendances.map((attendance, index) => (
                    <tr key={attendance.id} className="hover:bg-navy-50 transition-colors">
                      <td className="px-4 py-3 text-sm text-navy-500">{index + 1}</td>
                      <td className="px-4 py-3 text-sm text-navy-900">
                        {new Date(attendance.date).toLocaleDateString()}
                      </td>
                      <td className="px-4 py-3 text-sm text-navy-600">
                        {new Date(attendance.checkInAt).toLocaleTimeString()}
                      </td>
                      <td className="px-4 py-3 text-sm text-navy-600">
                        {attendance.checkOutAt
                          ? new Date(attendance.checkOutAt).toLocaleTimeString()
                          : "—"}
                      </td>
                      <td className="px-4 py-3">
                        <span className={`inline-flex items-center gap-1 px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(attendance.status)}`}>
                          {getStatusIcon(attendance.status)}
                          {attendance.status}
                        </span>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
          <div className="px-4 py-3 border-t border-navy-100 bg-navy-50 flex justify-between items-center text-xs text-navy-500">
            <span>Showing {filteredAttendances.length} of {attendances.length} records</span>
            <span>Last updated: {new Date().toLocaleTimeString()}</span>
          </div>
        </Card>
      </main>
    </div>
  );
}