"use client";

import { useEffect, useState } from "react";
import { DollarSign, Save, Tag } from "lucide-react";
import { formatCurrency } from "@/lib/utils";

interface RoomCategory {
  id: string;
  name: string;
  description: string;
  basePrice: number;
  capacity: number;
  amenities: string;
  _count: { rooms: number; bookings: number };
}

export default function PricingPage() {
  const [categories, setCategories] = useState<RoomCategory[]>([]);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editPrice, setEditPrice] = useState("");
  const [loading, setLoading] = useState(true);
  const [saveMessage, setSaveMessage] = useState("");

  const fetchCategories = () => {
    fetch("/api/categories")
      .then((res) => res.json())
      .then((data) => {
        setCategories(data);
        setLoading(false);
      });
  };

  useEffect(() => {
    fetchCategories();
  }, []);

  const handleSavePrice = async (id: string) => {
    await fetch(`/api/categories/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ basePrice: editPrice }),
    });
    setEditingId(null);
    setSaveMessage("Price updated successfully!");
    setTimeout(() => setSaveMessage(""), 3000);
    fetchCategories();
  };

  return (
    <div>
      {/* Header */}
      <div style={{ marginBottom: 32 }}>
        <h1
          className="glow-text"
          style={{ fontSize: "1.75rem", fontWeight: 800, marginBottom: 4 }}
        >
          Pricing
        </h1>
        <p style={{ color: "#64748b", fontSize: "0.9rem" }}>
          Manage room category pricing
        </p>
      </div>

      {/* Success Message */}
      {saveMessage && (
        <div
          style={{
            padding: "12px 20px",
            borderRadius: 12,
            background: "rgba(16,185,129,0.1)",
            border: "1px solid rgba(16,185,129,0.2)",
            color: "#34d399",
            fontSize: "0.85rem",
            fontWeight: 500,
            marginBottom: 20,
            animation: "slideUp 0.3s ease",
          }}
        >
          ✅ {saveMessage}
        </div>
      )}

      {/* Pricing Cards */}
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fill, minmax(320px, 1fr))",
          gap: 20,
        }}
      >
        {categories.map((cat) => {
          const amenities = JSON.parse(cat.amenities || "[]");
          return (
            <div
              key={cat.id}
              className="glass-card glass-card-hover"
              style={{ padding: 28, position: "relative", overflow: "hidden" }}
            >
              {/* Gradient accent */}
              <div
                style={{
                  position: "absolute",
                  top: 0,
                  left: 0,
                  right: 0,
                  height: 3,
                  background:
                    "linear-gradient(90deg, var(--color-brand-500), var(--color-accent-500))",
                }}
              />

              {/* Category Header */}
              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "flex-start",
                  marginBottom: 16,
                }}
              >
                <div>
                  <h3
                    style={{
                      fontSize: "1.1rem",
                      fontWeight: 700,
                      color: "#fff",
                      marginBottom: 4,
                    }}
                  >
                    {cat.name}
                  </h3>
                  <p style={{ fontSize: "0.8rem", color: "#64748b" }}>
                    {cat._count.rooms} rooms · Up to {cat.capacity} guests
                  </p>
                </div>
                <div
                  style={{
                    width: 40,
                    height: 40,
                    borderRadius: 12,
                    background: "linear-gradient(135deg, #2f7bff, #8b5cf6)",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                  }}
                >
                  <Tag size={20} color="#fff" />
                </div>
              </div>

              <p
                style={{
                  fontSize: "0.8rem",
                  color: "#94a3b8",
                  lineHeight: 1.5,
                  marginBottom: 16,
                }}
              >
                {cat.description}
              </p>

              {/* Price */}
              <div
                style={{
                  padding: "16px",
                  borderRadius: 12,
                  background: "rgba(255,255,255,0.03)",
                  border: "1px solid rgba(255,255,255,0.06)",
                  marginBottom: 16,
                }}
              >
                {editingId === cat.id ? (
                  <div
                    style={{
                      display: "flex",
                      alignItems: "center",
                      gap: 8,
                    }}
                  >
                    <DollarSign size={20} color="#fbbf24" />
                    <input
                      type="number"
                      className="input-field"
                      value={editPrice}
                      onChange={(e) => setEditPrice(e.target.value)}
                      style={{
                        flex: 1,
                        fontSize: "1.25rem",
                        fontWeight: 700,
                      }}
                      autoFocus
                    />
                    <button
                      onClick={() => handleSavePrice(cat.id)}
                      className="btn-primary"
                      style={{ padding: "8px 14px" }}
                    >
                      <Save size={16} />
                    </button>
                    <button
                      onClick={() => setEditingId(null)}
                      className="btn-secondary"
                      style={{ padding: "8px 14px" }}
                    >
                      ✕
                    </button>
                  </div>
                ) : (
                  <div
                    style={{
                      display: "flex",
                      justifyContent: "space-between",
                      alignItems: "center",
                    }}
                  >
                    <div>
                      <p
                        style={{
                          fontSize: "0.7rem",
                          color: "#64748b",
                          textTransform: "uppercase",
                          letterSpacing: "0.05em",
                          marginBottom: 4,
                        }}
                      >
                        Price per night
                      </p>
                      <p
                        style={{
                          fontSize: "1.5rem",
                          fontWeight: 800,
                          color: "#fbbf24",
                        }}
                      >
                        {formatCurrency(cat.basePrice)}
                      </p>
                    </div>
                    <button
                      onClick={() => {
                        setEditingId(cat.id);
                        setEditPrice(cat.basePrice.toString());
                      }}
                      className="btn-secondary"
                      style={{ padding: "8px 14px", fontSize: "0.75rem" }}
                    >
                      Edit Price
                    </button>
                  </div>
                )}
              </div>

              {/* Amenities */}
              <div>
                <p
                  style={{
                    fontSize: "0.7rem",
                    color: "#64748b",
                    textTransform: "uppercase",
                    letterSpacing: "0.05em",
                    marginBottom: 8,
                  }}
                >
                  Amenities
                </p>
                <div
                  style={{
                    display: "flex",
                    flexWrap: "wrap",
                    gap: 6,
                  }}
                >
                  {amenities.map((a: string) => (
                    <span
                      key={a}
                      style={{
                        padding: "4px 10px",
                        borderRadius: 8,
                        background: "rgba(47,123,255,0.08)",
                        border: "1px solid rgba(47,123,255,0.15)",
                        color: "#8cc1ff",
                        fontSize: "0.7rem",
                        fontWeight: 500,
                      }}
                    >
                      {a}
                    </span>
                  ))}
                </div>
              </div>

              {/* Stats */}
              <div
                style={{
                  display: "flex",
                  gap: 16,
                  marginTop: 16,
                  paddingTop: 16,
                  borderTop: "1px solid rgba(255,255,255,0.04)",
                  fontSize: "0.75rem",
                  color: "#64748b",
                }}
              >
                <span>{cat._count.rooms} rooms</span>
                <span>{cat._count.bookings} bookings</span>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
