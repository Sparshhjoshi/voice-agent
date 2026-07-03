"use client";

import { useEffect, useState } from "react";
import {
  CalendarCheck,
  Search,
  Plus,
  X,
  CheckCircle,
  XCircle,
  LogIn,
  LogOut,
} from "lucide-react";
import { formatCurrency, formatDate, getStatusColor } from "@/lib/utils";

interface Booking {
  id: string;
  bookingRef: string;
  guestName: string;
  guestEmail: string | null;
  guestPhone: string;
  checkInDate: string;
  checkOutDate: string;
  numberOfGuests: number;
  totalPrice: number;
  specialRequests: string | null;
  status: string;
  source: string;
  category: { id: string; name: string };
  room: { id: string; roomNumber: string } | null;
}

interface RoomCategory {
  id: string;
  name: string;
  basePrice: number;
}

interface Room {
  id: string;
  roomNumber: string;
  status: string;
  categoryId: string;
}

export default function BookingsPage() {
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [categories, setCategories] = useState<RoomCategory[]>([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [searchQuery, setSearchQuery] = useState("");
  const [showModal, setShowModal] = useState(false);
  const [showAssignModal, setShowAssignModal] = useState(false);
  const [selectedBooking, setSelectedBooking] = useState<Booking | null>(null);
  const [availableRooms, setAvailableRooms] = useState<Room[]>([]);
  const [formData, setFormData] = useState({
    guestName: "",
    guestEmail: "",
    guestPhone: "",
    checkInDate: "",
    checkOutDate: "",
    categoryId: "",
    numberOfGuests: "1",
    specialRequests: "",
  });

  const fetchBookings = () => {
    const params = new URLSearchParams();
    if (statusFilter !== "ALL") params.set("status", statusFilter);
    if (searchQuery) params.set("search", searchQuery);

    fetch(`/api/bookings?${params}`)
      .then((res) => res.json())
      .then((data) => {
        setBookings(data);
        setLoading(false);
      });
  };

  useEffect(() => {
    fetch("/api/categories")
      .then((res) => res.json())
      .then(setCategories);
  }, []);

  useEffect(() => {
    fetchBookings();
  }, [statusFilter, searchQuery]);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    await fetch("/api/bookings", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        ...formData,
        numberOfGuests: parseInt(formData.numberOfGuests),
      }),
    });
    setShowModal(false);
    setFormData({
      guestName: "",
      guestEmail: "",
      guestPhone: "",
      checkInDate: "",
      checkOutDate: "",
      categoryId: "",
      numberOfGuests: "1",
      specialRequests: "",
    });
    fetchBookings();
  };

  const handleStatusUpdate = async (id: string, status: string, roomId?: string) => {
    await fetch(`/api/bookings/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status, roomId }),
    });
    fetchBookings();
    setShowAssignModal(false);
  };

  const handleCheckIn = async (booking: Booking) => {
    // Fetch available rooms for the booking's category
    const res = await fetch(
      `/api/rooms?status=AVAILABLE&categoryId=${booking.category.id}`
    );
    const rooms = await res.json();
    setAvailableRooms(rooms);
    setSelectedBooking(booking);
    setShowAssignModal(true);
  };

  const statuses = ["ALL", "PENDING", "CONFIRMED", "CHECKED_IN", "CHECKED_OUT", "CANCELLED"];

  return (
    <div>
      {/* Header */}
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          marginBottom: 32,
        }}
      >
        <div>
          <h1
            className="glow-text"
            style={{ fontSize: "1.75rem", fontWeight: 800, marginBottom: 4 }}
          >
            Bookings
          </h1>
          <p style={{ color: "#64748b", fontSize: "0.9rem" }}>
            Manage all hotel reservations
          </p>
        </div>
        <button className="btn-primary" onClick={() => setShowModal(true)}>
          <Plus size={18} /> New Booking
        </button>
      </div>

      {/* Filters */}
      <div
        className="glass-card"
        style={{
          padding: "16px 20px",
          marginBottom: 20,
          display: "flex",
          gap: 12,
          alignItems: "center",
          flexWrap: "wrap",
        }}
      >
        <div style={{ position: "relative", flex: 1, minWidth: 200 }}>
          <Search
            size={16}
            style={{
              position: "absolute",
              left: 12,
              top: "50%",
              transform: "translateY(-50%)",
              color: "#64748b",
            }}
          />
          <input
            type="text"
            placeholder="Search by name, phone, or reference..."
            className="input-field"
            style={{ paddingLeft: 36 }}
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>
        <div style={{ display: "flex", gap: 6 }}>
          {statuses.map((s) => (
            <button
              key={s}
              onClick={() => setStatusFilter(s)}
              style={{
                padding: "8px 14px",
                borderRadius: 10,
                fontSize: "0.75rem",
                fontWeight: 600,
                border: "1px solid",
                cursor: "pointer",
                transition: "all 0.2s",
                ...(statusFilter === s
                  ? {
                      background: "rgba(47,123,255,0.15)",
                      color: "#569fff",
                      borderColor: "rgba(47,123,255,0.3)",
                    }
                  : {
                      background: "transparent",
                      color: "#64748b",
                      borderColor: "rgba(255,255,255,0.06)",
                    }),
              }}
            >
              {s === "ALL" ? "All" : s.replace("_", " ")}
            </button>
          ))}
        </div>
      </div>

      {/* Bookings Table */}
      <div className="glass-card" style={{ padding: 0, overflow: "hidden" }}>
        <div className="table-container">
          <table>
            <thead>
              <tr>
                <th>Reference</th>
                <th>Guest</th>
                <th>Room Type</th>
                <th>Room #</th>
                <th>Check In</th>
                <th>Check Out</th>
                <th>Guests</th>
                <th>Amount</th>
                <th>Source</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {bookings.map((booking) => (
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
                      <p style={{ fontWeight: 600, color: "#e2e8f0", fontSize: "0.85rem" }}>
                        {booking.guestName}
                      </p>
                      <p style={{ fontSize: "0.75rem", color: "#64748b" }}>
                        {booking.guestPhone}
                      </p>
                    </div>
                  </td>
                  <td style={{ color: "#94a3b8", fontSize: "0.85rem" }}>
                    {booking.category.name}
                  </td>
                  <td style={{ color: "#94a3b8", fontSize: "0.85rem" }}>
                    {booking.room?.roomNumber || "—"}
                  </td>
                  <td style={{ color: "#94a3b8", fontSize: "0.85rem" }}>
                    {formatDate(booking.checkInDate)}
                  </td>
                  <td style={{ color: "#94a3b8", fontSize: "0.85rem" }}>
                    {formatDate(booking.checkOutDate)}
                  </td>
                  <td style={{ color: "#94a3b8", textAlign: "center" }}>
                    {booking.numberOfGuests}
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
                        color: booking.source === "VAPI" ? "#a78bfa" : "#569fff",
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
                  <td>
                    <div style={{ display: "flex", gap: 4 }}>
                      {booking.status === "PENDING" && (
                        <>
                          <button
                            onClick={() =>
                              handleStatusUpdate(booking.id, "CONFIRMED")
                            }
                            title="Confirm"
                            style={{
                              padding: 6,
                              borderRadius: 8,
                              background: "rgba(16,185,129,0.1)",
                              border: "1px solid rgba(16,185,129,0.2)",
                              cursor: "pointer",
                              color: "#34d399",
                            }}
                          >
                            <CheckCircle size={16} />
                          </button>
                          <button
                            onClick={() =>
                              handleStatusUpdate(booking.id, "CANCELLED")
                            }
                            title="Cancel"
                            style={{
                              padding: 6,
                              borderRadius: 8,
                              background: "rgba(239,68,68,0.1)",
                              border: "1px solid rgba(239,68,68,0.2)",
                              cursor: "pointer",
                              color: "#f87171",
                            }}
                          >
                            <XCircle size={16} />
                          </button>
                        </>
                      )}
                      {booking.status === "CONFIRMED" && (
                        <button
                          onClick={() => handleCheckIn(booking)}
                          title="Check In"
                          style={{
                            padding: "6px 10px",
                            borderRadius: 8,
                            background: "rgba(47,123,255,0.1)",
                            border: "1px solid rgba(47,123,255,0.2)",
                            cursor: "pointer",
                            color: "#569fff",
                            fontSize: "0.75rem",
                            fontWeight: 600,
                            display: "flex",
                            alignItems: "center",
                            gap: 4,
                          }}
                        >
                          <LogIn size={14} /> In
                        </button>
                      )}
                      {booking.status === "CHECKED_IN" && (
                        <button
                          onClick={() =>
                            handleStatusUpdate(booking.id, "CHECKED_OUT")
                          }
                          title="Check Out"
                          style={{
                            padding: "6px 10px",
                            borderRadius: 8,
                            background: "rgba(139,92,246,0.1)",
                            border: "1px solid rgba(139,92,246,0.2)",
                            cursor: "pointer",
                            color: "#a78bfa",
                            fontSize: "0.75rem",
                            fontWeight: 600,
                            display: "flex",
                            alignItems: "center",
                            gap: 4,
                          }}
                        >
                          <LogOut size={14} /> Out
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
              {bookings.length === 0 && (
                <tr>
                  <td colSpan={11} style={{ textAlign: "center", padding: 40 }}>
                    <CalendarCheck
                      size={40}
                      style={{ color: "#3a4055", margin: "0 auto 12px" }}
                    />
                    <p style={{ color: "#64748b" }}>No bookings found</p>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* New Booking Modal */}
      {showModal && (
        <div className="modal-overlay" onClick={() => setShowModal(false)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                marginBottom: 24,
              }}
            >
              <h2 style={{ fontSize: "1.1rem", fontWeight: 700, color: "#fff" }}>
                New Booking
              </h2>
              <button
                onClick={() => setShowModal(false)}
                style={{
                  background: "none",
                  border: "none",
                  cursor: "pointer",
                  color: "#64748b",
                  padding: 4,
                }}
              >
                <X size={20} />
              </button>
            </div>
            <form onSubmit={handleCreate}>
              <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
                <div>
                  <label
                    style={{
                      fontSize: "0.8rem",
                      color: "#94a3b8",
                      marginBottom: 6,
                      display: "block",
                    }}
                  >
                    Guest Name *
                  </label>
                  <input
                    className="input-field"
                    required
                    value={formData.guestName}
                    onChange={(e) =>
                      setFormData({ ...formData, guestName: e.target.value })
                    }
                    placeholder="John Smith"
                  />
                </div>
                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
                  <div>
                    <label
                      style={{
                        fontSize: "0.8rem",
                        color: "#94a3b8",
                        marginBottom: 6,
                        display: "block",
                      }}
                    >
                      Email
                    </label>
                    <input
                      type="email"
                      className="input-field"
                      value={formData.guestEmail}
                      onChange={(e) =>
                        setFormData({ ...formData, guestEmail: e.target.value })
                      }
                      placeholder="john@email.com"
                    />
                  </div>
                  <div>
                    <label
                      style={{
                        fontSize: "0.8rem",
                        color: "#94a3b8",
                        marginBottom: 6,
                        display: "block",
                      }}
                    >
                      Phone *
                    </label>
                    <input
                      className="input-field"
                      required
                      value={formData.guestPhone}
                      onChange={(e) =>
                        setFormData({ ...formData, guestPhone: e.target.value })
                      }
                      placeholder="+1-555-0100"
                    />
                  </div>
                </div>
                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
                  <div>
                    <label
                      style={{
                        fontSize: "0.8rem",
                        color: "#94a3b8",
                        marginBottom: 6,
                        display: "block",
                      }}
                    >
                      Check-in Date *
                    </label>
                    <input
                      type="date"
                      className="input-field"
                      required
                      value={formData.checkInDate}
                      onChange={(e) =>
                        setFormData({ ...formData, checkInDate: e.target.value })
                      }
                    />
                  </div>
                  <div>
                    <label
                      style={{
                        fontSize: "0.8rem",
                        color: "#94a3b8",
                        marginBottom: 6,
                        display: "block",
                      }}
                    >
                      Check-out Date *
                    </label>
                    <input
                      type="date"
                      className="input-field"
                      required
                      value={formData.checkOutDate}
                      onChange={(e) =>
                        setFormData({ ...formData, checkOutDate: e.target.value })
                      }
                    />
                  </div>
                </div>
                <div style={{ display: "grid", gridTemplateColumns: "2fr 1fr", gap: 12 }}>
                  <div>
                    <label
                      style={{
                        fontSize: "0.8rem",
                        color: "#94a3b8",
                        marginBottom: 6,
                        display: "block",
                      }}
                    >
                      Room Category *
                    </label>
                    <select
                      className="input-field"
                      required
                      value={formData.categoryId}
                      onChange={(e) =>
                        setFormData({ ...formData, categoryId: e.target.value })
                      }
                    >
                      <option value="">Select a category</option>
                      {categories.map((cat) => (
                        <option key={cat.id} value={cat.id}>
                          {cat.name} (${cat.basePrice}/night)
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label
                      style={{
                        fontSize: "0.8rem",
                        color: "#94a3b8",
                        marginBottom: 6,
                        display: "block",
                      }}
                    >
                      Guests
                    </label>
                    <input
                      type="number"
                      className="input-field"
                      min="1"
                      max="10"
                      value={formData.numberOfGuests}
                      onChange={(e) =>
                        setFormData({
                          ...formData,
                          numberOfGuests: e.target.value,
                        })
                      }
                    />
                  </div>
                </div>
                <div>
                  <label
                    style={{
                      fontSize: "0.8rem",
                      color: "#94a3b8",
                      marginBottom: 6,
                      display: "block",
                    }}
                  >
                    Special Requests
                  </label>
                  <textarea
                    className="input-field"
                    rows={3}
                    value={formData.specialRequests}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        specialRequests: e.target.value,
                      })
                    }
                    placeholder="Any special requirements..."
                  />
                </div>
                <button type="submit" className="btn-primary" style={{ width: "100%", justifyContent: "center" }}>
                  <CalendarCheck size={18} /> Create Booking
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Room Assignment Modal */}
      {showAssignModal && selectedBooking && (
        <div className="modal-overlay" onClick={() => setShowAssignModal(false)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                marginBottom: 24,
              }}
            >
              <h2 style={{ fontSize: "1.1rem", fontWeight: 700, color: "#fff" }}>
                Assign Room & Check In
              </h2>
              <button
                onClick={() => setShowAssignModal(false)}
                style={{
                  background: "none",
                  border: "none",
                  cursor: "pointer",
                  color: "#64748b",
                  padding: 4,
                }}
              >
                <X size={20} />
              </button>
            </div>
            <p
              style={{
                color: "#94a3b8",
                fontSize: "0.85rem",
                marginBottom: 20,
              }}
            >
              Assign a {selectedBooking.category.name} to{" "}
              <strong style={{ color: "#e2e8f0" }}>
                {selectedBooking.guestName}
              </strong>
            </p>
            {availableRooms.length === 0 ? (
              <p
                style={{
                  color: "#f87171",
                  fontSize: "0.85rem",
                  textAlign: "center",
                  padding: 20,
                }}
              >
                No available rooms in this category. Please free a room first.
              </p>
            ) : (
              <div
                style={{
                  display: "flex",
                  flexDirection: "column",
                  gap: 8,
                }}
              >
                {availableRooms.map((room) => (
                  <button
                    key={room.id}
                    onClick={() =>
                      handleStatusUpdate(
                        selectedBooking.id,
                        "CHECKED_IN",
                        room.id
                      )
                    }
                    style={{
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "space-between",
                      padding: "14px 16px",
                      borderRadius: 12,
                      background: "rgba(255,255,255,0.03)",
                      border: "1px solid rgba(255,255,255,0.06)",
                      cursor: "pointer",
                      transition: "all 0.2s",
                      color: "#e2e8f0",
                    }}
                    onMouseOver={(e) => {
                      e.currentTarget.style.background = "rgba(47,123,255,0.1)";
                      e.currentTarget.style.borderColor = "rgba(47,123,255,0.3)";
                    }}
                    onMouseOut={(e) => {
                      e.currentTarget.style.background = "rgba(255,255,255,0.03)";
                      e.currentTarget.style.borderColor = "rgba(255,255,255,0.06)";
                    }}
                  >
                    <span style={{ fontWeight: 600 }}>
                      Room {room.roomNumber}
                    </span>
                    <LogIn size={16} color="#569fff" />
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
