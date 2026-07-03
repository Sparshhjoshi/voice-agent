"use client";

import { useEffect, useState } from "react";
import { Save, Settings as SettingsIcon, Clock, Mail, Phone, MapPin, Building } from "lucide-react";

interface HotelSettings {
  id: string;
  hotelName: string;
  hotelAddress: string;
  hotelPhone: string;
  hotelEmail: string;
  checkInTime: string;
  checkOutTime: string;
  cancellationPolicy: string;
  welcomeMessage: string;
  currency: string;
  taxRate: number;
}

export default function SettingsPage() {
  const [settings, setSettings] = useState<HotelSettings | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [saveMessage, setSaveMessage] = useState("");

  useEffect(() => {
    fetch("/api/settings")
      .then((res) => res.json())
      .then((data) => {
        setSettings(data);
        setLoading(false);
      });
  }, []);

  const handleSave = async () => {
    if (!settings) return;
    setSaving(true);

    const { id, ...updateData } = settings;
    await fetch("/api/settings", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(updateData),
    });

    setSaving(false);
    setSaveMessage("Settings saved successfully!");
    setTimeout(() => setSaveMessage(""), 3000);
  };

  if (loading || !settings) {
    return (
      <div
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          height: "60vh",
          color: "#64748b",
        }}
      >
        Loading settings...
      </div>
    );
  }

  const update = (field: keyof HotelSettings, value: string | number) => {
    setSettings({ ...settings, [field]: value });
  };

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
            Settings
          </h1>
          <p style={{ color: "#64748b", fontSize: "0.9rem" }}>
            Configure hotel information and policies
          </p>
        </div>
        <button className="btn-primary" onClick={handleSave} disabled={saving}>
          <Save size={18} /> {saving ? "Saving..." : "Save Changes"}
        </button>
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
          }}
        >
          ✅ {saveMessage}
        </div>
      )}

      <div style={{ display: "flex", flexDirection: "column", gap: 24 }}>
        {/* Hotel Information */}
        <div className="glass-card" style={{ padding: 28 }}>
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: 12,
              marginBottom: 24,
            }}
          >
            <div
              style={{
                width: 36,
                height: 36,
                borderRadius: 10,
                background: "linear-gradient(135deg, #2f7bff, #569fff)",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              <Building size={18} color="#fff" />
            </div>
            <h2 style={{ fontSize: "1rem", fontWeight: 700, color: "#fff" }}>
              Hotel Information
            </h2>
          </div>

          <div
            style={{
              display: "grid",
              gridTemplateColumns: "1fr 1fr",
              gap: 20,
            }}
          >
            <div>
              <label
                style={{
                  fontSize: "0.8rem",
                  color: "#94a3b8",
                  marginBottom: 6,
                  display: "flex",
                  alignItems: "center",
                  gap: 6,
                }}
              >
                <Building size={14} /> Hotel Name
              </label>
              <input
                className="input-field"
                value={settings.hotelName}
                onChange={(e) => update("hotelName", e.target.value)}
              />
            </div>
            <div>
              <label
                style={{
                  fontSize: "0.8rem",
                  color: "#94a3b8",
                  marginBottom: 6,
                  display: "flex",
                  alignItems: "center",
                  gap: 6,
                }}
              >
                <Mail size={14} /> Email
              </label>
              <input
                type="email"
                className="input-field"
                value={settings.hotelEmail}
                onChange={(e) => update("hotelEmail", e.target.value)}
              />
            </div>
            <div>
              <label
                style={{
                  fontSize: "0.8rem",
                  color: "#94a3b8",
                  marginBottom: 6,
                  display: "flex",
                  alignItems: "center",
                  gap: 6,
                }}
              >
                <Phone size={14} /> Phone
              </label>
              <input
                className="input-field"
                value={settings.hotelPhone}
                onChange={(e) => update("hotelPhone", e.target.value)}
              />
            </div>
            <div>
              <label
                style={{
                  fontSize: "0.8rem",
                  color: "#94a3b8",
                  marginBottom: 6,
                  display: "flex",
                  alignItems: "center",
                  gap: 6,
                }}
              >
                <MapPin size={14} /> Address
              </label>
              <input
                className="input-field"
                value={settings.hotelAddress}
                onChange={(e) => update("hotelAddress", e.target.value)}
              />
            </div>
          </div>
        </div>

        {/* Check-in/Check-out Times */}
        <div className="glass-card" style={{ padding: 28 }}>
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: 12,
              marginBottom: 24,
            }}
          >
            <div
              style={{
                width: 36,
                height: 36,
                borderRadius: 10,
                background: "linear-gradient(135deg, #8b5cf6, #a78bfa)",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              <Clock size={18} color="#fff" />
            </div>
            <h2 style={{ fontSize: "1rem", fontWeight: 700, color: "#fff" }}>
              Check-in / Check-out Times
            </h2>
          </div>

          <div
            style={{
              display: "grid",
              gridTemplateColumns: "1fr 1fr 1fr 1fr",
              gap: 20,
            }}
          >
            <div>
              <label
                style={{
                  fontSize: "0.8rem",
                  color: "#94a3b8",
                  marginBottom: 6,
                  display: "block",
                }}
              >
                Check-in Time
              </label>
              <input
                type="time"
                className="input-field"
                value={settings.checkInTime}
                onChange={(e) => update("checkInTime", e.target.value)}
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
                Check-out Time
              </label>
              <input
                type="time"
                className="input-field"
                value={settings.checkOutTime}
                onChange={(e) => update("checkOutTime", e.target.value)}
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
                Currency
              </label>
              <select
                className="input-field"
                value={settings.currency}
                onChange={(e) => update("currency", e.target.value)}
              >
                <option value="USD">USD ($)</option>
                <option value="EUR">EUR (€)</option>
                <option value="GBP">GBP (£)</option>
                <option value="INR">INR (₹)</option>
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
                Tax Rate (%)
              </label>
              <input
                type="number"
                className="input-field"
                value={settings.taxRate}
                onChange={(e) => update("taxRate", parseFloat(e.target.value))}
                step="0.5"
              />
            </div>
          </div>
        </div>

        {/* Policies */}
        <div className="glass-card" style={{ padding: 28 }}>
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: 12,
              marginBottom: 24,
            }}
          >
            <div
              style={{
                width: 36,
                height: 36,
                borderRadius: 10,
                background: "linear-gradient(135deg, #f59e0b, #fbbf24)",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              <SettingsIcon size={18} color="#fff" />
            </div>
            <h2 style={{ fontSize: "1rem", fontWeight: 700, color: "#fff" }}>
              Policies & AI Config
            </h2>
          </div>

          <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
            <div>
              <label
                style={{
                  fontSize: "0.8rem",
                  color: "#94a3b8",
                  marginBottom: 6,
                  display: "block",
                }}
              >
                Cancellation Policy
              </label>
              <textarea
                className="input-field"
                rows={3}
                value={settings.cancellationPolicy}
                onChange={(e) =>
                  update("cancellationPolicy", e.target.value)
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
                AI Welcome Message
                <span
                  style={{
                    fontSize: "0.7rem",
                    color: "#64748b",
                    marginLeft: 8,
                    fontWeight: 400,
                  }}
                >
                  (Used as the Vapi assistant&apos;s opening message)
                </span>
              </label>
              <textarea
                className="input-field"
                rows={4}
                value={settings.welcomeMessage}
                onChange={(e) => update("welcomeMessage", e.target.value)}
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
