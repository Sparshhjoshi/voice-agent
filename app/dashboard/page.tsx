"use client";

import { useEffect, useState } from "react";
import {
  BedDouble,
  CalendarCheck,
  DollarSign,
  TrendingUp,
  ArrowUpRight,
  ArrowDownLeft,
  Clock,
  Users,
  Sparkles,
} from "lucide-react";
import { formatCurrency, formatDate, getStatusColor } from "@/lib/utils";

interface DashboardStats {
  rooms: {
    total: number;
    available: number;
    occupied: number;
    maintenance: number;
    occupancyRate: number;
  };
  bookings: {
    total: number;
    pending: number;
    confirmed: number;
    checkedIn: number;
    todayCheckIns: number;
    todayCheckOuts: number;
  };
  revenue: number;
  recentBookings: Array<{
    id: string;
    bookingRef: string;
    guestName: string;
    guestPhone: string;
    checkInDate: string;
    checkOutDate: string;
    totalPrice: number;
    status: string;
    source: string;
    category: { name: string };
  }>;
}

export default function DashboardPage() {
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/dashboard/stats")
      .then((res) => res.json())
      .then((data) => {
        setStats(data);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          height: "60vh",
        }}
      >
        <div style={{ textAlign: "center" }}>
          <Sparkles
            size={48}
            style={{ color: "#2f7bff", marginBottom: 16, animation: "spin 2s linear infinite" }}
          />
          <p style={{ color: "#64748b", fontSize: "0.9rem" }}>
            Loading dashboard...
          </p>
        </div>
        <style>{`
          @keyframes spin {
            from { transform: rotate(0deg); }
            to { transform: rotate(360deg); }
          }
        `}</style>
      </div>
    );
  }

  if (!stats) return null;

  const statCards = [
    {
      label: "Total Revenue",
      value: formatCurrency(stats.revenue),
      icon: DollarSign,
      gradient: "linear-gradient(135deg, #10b981, #34d399)",
      shadowColor: "rgba(16,185,129,0.3)",
    },
    {
      label: "Occupancy Rate",
      value: `${stats.rooms.occupancyRate}%`,
      icon: TrendingUp,
      gradient: "linear-gradient(135deg, #2f7bff, #569fff)",
      shadowColor: "rgba(47,123,255,0.3)",
    },
    {
      label: "Available Rooms",
      value: `${stats.rooms.available} / ${stats.rooms.total}`,
      icon: BedDouble,
      gradient: "linear-gradient(135deg, #8b5cf6, #a78bfa)",
      shadowColor: "rgba(139,92,246,0.3)",
    },
    {
      label: "Total Bookings",
      value: stats.bookings.total.toString(),
      icon: CalendarCheck,
      gradient: "linear-gradient(135deg, #f59e0b, #fbbf24)",
      shadowColor: "rgba(245,158,11,0.3)",
    },
  ];

  return (
    <div>
      {/* Header */}
      <div style={{ marginBottom: 32 }}>
        <h1
          style={{
            fontSize: "1.75rem",
            fontWeight: 800,
            marginBottom: 4,
          }}
          className="glow-text"
        >
          Dashboard Overview
        </h1>
        <p style={{ color: "#64748b", fontSize: "0.9rem" }}>
          Welcome back! Here&apos;s what&apos;s happening at your hotel today.
        </p>
      </div>

      {/* Stat Cards */}
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(4, 1fr)",
          gap: 20,
          marginBottom: 32,
        }}
      >
        {statCards.map((card) => (
          <div
            key={card.label}
            className="glass-card glass-card-hover stat-card shimmer"
            style={{ padding: 24 }}
          >
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "flex-start",
                marginBottom: 16,
              }}
            >
              <div
                style={{
                  width: 44,
                  height: 44,
                  borderRadius: 12,
                  background: card.gradient,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  boxShadow: `0 4px 16px ${card.shadowColor}`,
                }}
              >
                <card.icon size={22} color="#fff" />
              </div>
            </div>
            <p
              style={{
                fontSize: "0.75rem",
                color: "#64748b",
                fontWeight: 500,
                textTransform: "uppercase",
                letterSpacing: "0.05em",
                marginBottom: 4,
              }}
            >
              {card.label}
            </p>
            <p
              style={{
                fontSize: "1.5rem",
                fontWeight: 700,
                color: "#fff",
              }}
            >
              {card.value}
            </p>
          </div>
        ))}
      </div>

      {/* Today's Activity & Quick Stats */}
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "1fr 1fr",
          gap: 20,
          marginBottom: 32,
        }}
      >
        {/* Today's Activity */}
        <div className="glass-card" style={{ padding: 24 }}>
          <h2
            style={{
              fontSize: "1rem",
              fontWeight: 700,
              color: "#fff",
              marginBottom: 20,
            }}
          >
            Today&apos;s Activity
          </h2>
          <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
            <div
              style={{
                display: "flex",
                alignItems: "center",
                gap: 14,
                padding: "14px 16px",
                background: "rgba(16,185,129,0.06)",
                borderRadius: 12,
                border: "1px solid rgba(16,185,129,0.12)",
              }}
            >
              <div
                style={{
                  width: 36,
                  height: 36,
                  borderRadius: 10,
                  background: "rgba(16,185,129,0.15)",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                }}
              >
                <ArrowUpRight size={18} color="#34d399" />
              </div>
              <div style={{ flex: 1 }}>
                <p
                  style={{
                    fontSize: "0.8rem",
                    color: "#94a3b8",
                    marginBottom: 2,
                  }}
                >
                  Check-ins Today
                </p>
                <p style={{ fontSize: "1.25rem", fontWeight: 700, color: "#fff" }}>
                  {stats.bookings.todayCheckIns}
                </p>
              </div>
            </div>
            <div
              style={{
                display: "flex",
                alignItems: "center",
                gap: 14,
                padding: "14px 16px",
                background: "rgba(139,92,246,0.06)",
                borderRadius: 12,
                border: "1px solid rgba(139,92,246,0.12)",
              }}
            >
              <div
                style={{
                  width: 36,
                  height: 36,
                  borderRadius: 10,
                  background: "rgba(139,92,246,0.15)",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                }}
              >
                <ArrowDownLeft size={18} color="#a78bfa" />
              </div>
              <div style={{ flex: 1 }}>
                <p
                  style={{
                    fontSize: "0.8rem",
                    color: "#94a3b8",
                    marginBottom: 2,
                  }}
                >
                  Check-outs Today
                </p>
                <p style={{ fontSize: "1.25rem", fontWeight: 700, color: "#fff" }}>
                  {stats.bookings.todayCheckOuts}
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Quick Stats */}
        <div className="glass-card" style={{ padding: 24 }}>
          <h2
            style={{
              fontSize: "1rem",
              fontWeight: 700,
              color: "#fff",
              marginBottom: 20,
            }}
          >
            Booking Status
          </h2>
          <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
            {[
              {
                label: "Pending",
                value: stats.bookings.pending,
                color: "#fbbf24",
                icon: Clock,
              },
              {
                label: "Confirmed",
                value: stats.bookings.confirmed,
                color: "#34d399",
                icon: CalendarCheck,
              },
              {
                label: "Checked In",
                value: stats.bookings.checkedIn,
                color: "#569fff",
                icon: Users,
              },
            ].map((item) => (
              <div
                key={item.label}
                style={{
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                  padding: "12px 14px",
                  background: "rgba(255,255,255,0.02)",
                  borderRadius: 10,
                  border: "1px solid rgba(255,255,255,0.04)",
                }}
              >
                <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                  <item.icon size={16} color={item.color} />
                  <span style={{ fontSize: "0.85rem", color: "#94a3b8" }}>
                    {item.label}
                  </span>
                </div>
                <span
                  style={{
                    fontSize: "1.1rem",
                    fontWeight: 700,
                    color: item.color,
                  }}
                >
                  {item.value}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Recent Bookings */}
      <div className="glass-card" style={{ padding: 24 }}>
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            marginBottom: 20,
          }}
        >
          <h2
            style={{
              fontSize: "1rem",
              fontWeight: 700,
              color: "#fff",
            }}
          >
            Recent Bookings
          </h2>
          <a
            href="/dashboard/bookings"
            style={{
              fontSize: "0.8rem",
              color: "#2f7bff",
              textDecoration: "none",
              fontWeight: 500,
            }}
          >
            View All →
          </a>
        </div>
        <div className="table-container">
          <table>
            <thead>
              <tr>
                <th>Reference</th>
                <th>Guest</th>
                <th>Room Type</th>
                <th>Check In</th>
                <th>Check Out</th>
                <th>Amount</th>
                <th>Source</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {stats.recentBookings.map((booking) => (
                <tr key={booking.id}>
                  <td>
                    <span
                      style={{
                        fontFamily: "monospace",
                        fontSize: "0.8rem",
                        color: "#2f7bff",
                        fontWeight: 600,
                      }}
                    >
                      {booking.bookingRef}
                    </span>
                  </td>
                  <td>
                    <div>
                      <p
                        style={{
                          fontWeight: 600,
                          color: "#e2e8f0",
                          fontSize: "0.85rem",
                        }}
                      >
                        {booking.guestName}
                      </p>
                      <p style={{ fontSize: "0.75rem", color: "#64748b" }}>
                        {booking.guestPhone}
                      </p>
                    </div>
                  </td>
                  <td style={{ color: "#94a3b8" }}>{booking.category.name}</td>
                  <td style={{ color: "#94a3b8" }}>
                    {formatDate(booking.checkInDate)}
                  </td>
                  <td style={{ color: "#94a3b8" }}>
                    {formatDate(booking.checkOutDate)}
                  </td>
                  <td style={{ fontWeight: 600, color: "#e2e8f0" }}>
                    {formatCurrency(booking.totalPrice)}
                  </td>
                  <td>
                    <span
                      className="badge"
                      style={{
                        background:
                          booking.source === "VAPI"
                            ? "rgba(139,92,246,0.15)"
                            : "rgba(47,123,255,0.15)",
                        color:
                          booking.source === "VAPI" ? "#a78bfa" : "#569fff",
                        borderColor:
                          booking.source === "VAPI"
                            ? "rgba(139,92,246,0.3)"
                            : "rgba(47,123,255,0.3)",
                      }}
                    >
                      {booking.source === "VAPI" ? "🤖 AI" : "👤 Manual"}
                    </span>
                  </td>
                  <td>
                    <span className={`badge ${getStatusColor(booking.status)}`}>
                      {booking.status.replace("_", " ")}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Room Status Bar */}
      <div className="glass-card" style={{ padding: 24, marginTop: 20 }}>
        <h2
          style={{
            fontSize: "1rem",
            fontWeight: 700,
            color: "#fff",
            marginBottom: 16,
          }}
        >
          Room Occupancy
        </h2>
        <div
          style={{
            display: "flex",
            borderRadius: 10,
            overflow: "hidden",
            height: 28,
            background: "rgba(255,255,255,0.04)",
          }}
        >
          {stats.rooms.occupied > 0 && (
            <div
              style={{
                width: `${(stats.rooms.occupied / stats.rooms.total) * 100}%`,
                background: "linear-gradient(90deg, #ef4444, #f87171)",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                fontSize: "0.7rem",
                fontWeight: 600,
                color: "#fff",
                transition: "width 0.5s ease",
              }}
            >
              {stats.rooms.occupied} Occupied
            </div>
          )}
          {stats.rooms.maintenance > 0 && (
            <div
              style={{
                width: `${(stats.rooms.maintenance / stats.rooms.total) * 100}%`,
                background: "linear-gradient(90deg, #f59e0b, #fbbf24)",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                fontSize: "0.7rem",
                fontWeight: 600,
                color: "#fff",
                transition: "width 0.5s ease",
              }}
            >
              {stats.rooms.maintenance} Maint.
            </div>
          )}
          {stats.rooms.available > 0 && (
            <div
              style={{
                width: `${(stats.rooms.available / stats.rooms.total) * 100}%`,
                background: "linear-gradient(90deg, #10b981, #34d399)",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                fontSize: "0.7rem",
                fontWeight: 600,
                color: "#fff",
                transition: "width 0.5s ease",
              }}
            >
              {stats.rooms.available} Available
            </div>
          )}
        </div>
        <div
          style={{
            display: "flex",
            gap: 20,
            marginTop: 12,
            fontSize: "0.75rem",
            color: "#64748b",
          }}
        >
          <span style={{ display: "flex", alignItems: "center", gap: 6 }}>
            <span
              style={{
                width: 8,
                height: 8,
                borderRadius: "50%",
                background: "#ef4444",
              }}
            />
            Occupied
          </span>
          <span style={{ display: "flex", alignItems: "center", gap: 6 }}>
            <span
              style={{
                width: 8,
                height: 8,
                borderRadius: "50%",
                background: "#f59e0b",
              }}
            />
            Maintenance
          </span>
          <span style={{ display: "flex", alignItems: "center", gap: 6 }}>
            <span
              style={{
                width: 8,
                height: 8,
                borderRadius: "50%",
                background: "#10b981",
              }}
            />
            Available
          </span>
        </div>
      </div>
    </div>
  );
}
