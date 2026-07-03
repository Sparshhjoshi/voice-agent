"use client";

import { useEffect, useState } from "react";
import { BedDouble, Plus, X, Wrench, CheckCircle } from "lucide-react";
import { getStatusColor } from "@/lib/utils";

interface Room {
  id: string;
  roomNumber: string;
  floor: number;
  status: string;
  notes: string | null;
  category: { id: string; name: string; basePrice: number };
}

interface RoomCategory {
  id: string;
  name: string;
  basePrice: number;
}

export default function RoomsPage() {
  const [rooms, setRooms] = useState<Room[]>([]);
  const [categories, setCategories] = useState<RoomCategory[]>([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [showModal, setShowModal] = useState(false);
  const [formData, setFormData] = useState({
    roomNumber: "",
    floor: "1",
    categoryId: "",
  });

  const fetchRooms = () => {
    const params = new URLSearchParams();
    if (statusFilter !== "ALL") params.set("status", statusFilter);

    fetch(`/api/rooms?${params}`)
      .then((res) => res.json())
      .then((data) => {
        setRooms(data);
        setLoading(false);
      });
  };

  useEffect(() => {
    fetch("/api/categories")
      .then((res) => res.json())
      .then(setCategories);
  }, []);

  useEffect(() => {
    fetchRooms();
  }, [statusFilter]);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    await fetch("/api/rooms", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        ...formData,
        floor: parseInt(formData.floor),
      }),
    });
    setShowModal(false);
    setFormData({ roomNumber: "", floor: "1", categoryId: "" });
    fetchRooms();
  };

  const handleStatusToggle = async (room: Room) => {
    const newStatus =
      room.status === "AVAILABLE"
        ? "MAINTENANCE"
        : room.status === "MAINTENANCE"
          ? "AVAILABLE"
          : room.status;

    if (room.status === "OCCUPIED") return;

    await fetch(`/api/rooms/${room.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status: newStatus }),
    });
    fetchRooms();
  };

  const handleDelete = async (id: string) => {
    if (!confirm("Are you sure you want to delete this room?")) return;
    await fetch(`/api/rooms/${id}`, { method: "DELETE" });
    fetchRooms();
  };

  const statusIcon = (status: string) => {
    switch (status) {
      case "AVAILABLE":
        return <CheckCircle size={16} color="#34d399" />;
      case "OCCUPIED":
        return <BedDouble size={16} color="#f87171" />;
      case "MAINTENANCE":
        return <Wrench size={16} color="#fbbf24" />;
      default:
        return null;
    }
  };

  const groupedByFloor = rooms.reduce(
    (acc, room) => {
      const floor = room.floor;
      if (!acc[floor]) acc[floor] = [];
      acc[floor].push(room);
      return acc;
    },
    {} as Record<number, Room[]>
  );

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
            Rooms
          </h1>
          <p style={{ color: "#64748b", fontSize: "0.9rem" }}>
            Manage hotel rooms and their status
          </p>
        </div>
        <button className="btn-primary" onClick={() => setShowModal(true)}>
          <Plus size={18} /> Add Room
        </button>
      </div>

      {/* Status Filter */}
      <div
        className="glass-card"
        style={{
          padding: "16px 20px",
          marginBottom: 20,
          display: "flex",
          gap: 8,
        }}
      >
        {["ALL", "AVAILABLE", "OCCUPIED", "MAINTENANCE"].map((s) => (
          <button
            key={s}
            onClick={() => setStatusFilter(s)}
            style={{
              padding: "8px 16px",
              borderRadius: 10,
              fontSize: "0.8rem",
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
            {s === "ALL" ? `All (${rooms.length})` : s}
          </button>
        ))}
      </div>

      {/* Rooms Grid by Floor */}
      {Object.keys(groupedByFloor)
        .sort((a, b) => Number(a) - Number(b))
        .map((floor) => (
          <div key={floor} style={{ marginBottom: 28 }}>
            <h2
              style={{
                fontSize: "0.85rem",
                fontWeight: 700,
                color: "#64748b",
                textTransform: "uppercase",
                letterSpacing: "0.05em",
                marginBottom: 12,
                paddingLeft: 4,
              }}
            >
              Floor {floor}
            </h2>
            <div
              style={{
                display: "grid",
                gridTemplateColumns: "repeat(auto-fill, minmax(220px, 1fr))",
                gap: 14,
              }}
            >
              {groupedByFloor[Number(floor)].map((room) => (
                <div
                  key={room.id}
                  className="glass-card glass-card-hover"
                  style={{
                    padding: 20,
                    position: "relative",
                    cursor: room.status !== "OCCUPIED" ? "pointer" : "default",
                  }}
                >
                  {/* Status indicator */}
                  <div
                    style={{
                      position: "absolute",
                      top: 12,
                      right: 12,
                    }}
                  >
                    {statusIcon(room.status)}
                  </div>

                  <h3
                    style={{
                      fontSize: "1.5rem",
                      fontWeight: 800,
                      color: "#fff",
                      marginBottom: 4,
                    }}
                  >
                    {room.roomNumber}
                  </h3>
                  <p
                    style={{
                      fontSize: "0.8rem",
                      color: "#94a3b8",
                      marginBottom: 12,
                    }}
                  >
                    {room.category.name}
                  </p>

                  <div
                    style={{
                      display: "flex",
                      justifyContent: "space-between",
                      alignItems: "center",
                    }}
                  >
                    <span className={`badge ${getStatusColor(room.status)}`}>
                      {room.status}
                    </span>
                    <div style={{ display: "flex", gap: 4 }}>
                      {room.status !== "OCCUPIED" && (
                        <button
                          onClick={() => handleStatusToggle(room)}
                          title={
                            room.status === "AVAILABLE"
                              ? "Set Maintenance"
                              : "Set Available"
                          }
                          style={{
                            padding: "4px 8px",
                            borderRadius: 6,
                            background: "rgba(255,255,255,0.05)",
                            border: "1px solid rgba(255,255,255,0.08)",
                            cursor: "pointer",
                            color: "#94a3b8",
                            fontSize: "0.7rem",
                            fontWeight: 500,
                          }}
                        >
                          {room.status === "AVAILABLE" ? "🔧" : "✅"}
                        </button>
                      )}
                      <button
                        onClick={() => handleDelete(room.id)}
                        title="Delete"
                        style={{
                          padding: "4px 8px",
                          borderRadius: 6,
                          background: "rgba(239,68,68,0.08)",
                          border: "1px solid rgba(239,68,68,0.15)",
                          cursor: "pointer",
                          color: "#f87171",
                          fontSize: "0.7rem",
                        }}
                      >
                        ✕
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        ))}

      {rooms.length === 0 && !loading && (
        <div
          className="glass-card"
          style={{ padding: 60, textAlign: "center" }}
        >
          <BedDouble
            size={48}
            style={{ color: "#3a4055", margin: "0 auto 16px" }}
          />
          <p style={{ color: "#64748b" }}>No rooms found</p>
        </div>
      )}

      {/* Add Room Modal */}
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
                Add New Room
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
                      Room Number *
                    </label>
                    <input
                      className="input-field"
                      required
                      value={formData.roomNumber}
                      onChange={(e) =>
                        setFormData({ ...formData, roomNumber: e.target.value })
                      }
                      placeholder="e.g. 105"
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
                      Floor
                    </label>
                    <input
                      type="number"
                      className="input-field"
                      min="1"
                      value={formData.floor}
                      onChange={(e) =>
                        setFormData({ ...formData, floor: e.target.value })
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
                <button type="submit" className="btn-primary" style={{ width: "100%", justifyContent: "center" }}>
                  <Plus size={18} /> Add Room
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
