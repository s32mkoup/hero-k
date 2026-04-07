import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useSettings } from "../hooks/useSettings";
import { logBodyWeight } from "../services/bodyWeightService";
import { getTodayDate } from "../services/sessionService";

export default function Settings() {
  const navigate = useNavigate();
  const { settings, updateSettings, isLoading } = useSettings();

  const [bodyWeightInput, setBodyWeightInput] = useState("");
  const [bwSaved, setBwSaved] = useState(false);

  useEffect(() => {
    if (settings?.currentBodyWeight) {
      setBodyWeightInput(String(settings.currentBodyWeight));
    }
  }, [settings]);

  if (isLoading || !settings) {
    return (
      <div className="min-h-screen bg-[#F8F7FF] flex items-center justify-center">
        <p className="text-[#6B7280]">Loading…</p>
      </div>
    );
  }

  async function handleSaveBodyWeight() {
    const val = parseFloat(bodyWeightInput);
    if (isNaN(val) || val <= 0) return;
    await logBodyWeight(getTodayDate(), val, settings!.unit);
    await updateSettings({ currentBodyWeight: val });
    setBwSaved(true);
    setTimeout(() => setBwSaved(false), 2000);
  }

  return (
    <div className="min-h-screen bg-[#F8F7FF] pb-20">
      {/* Header */}
      <div className="px-5 pt-12 pb-4 flex items-center gap-3">
        <button
          onClick={() => navigate(-1)}
          className="w-10 h-10 flex items-center justify-center rounded-full bg-white border border-[#E5E7EB]"
        >
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#1E1B4B" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <polyline points="15 18 9 12 15 6" />
          </svg>
        </button>
        <h1 className="text-xl font-bold text-[#1E1B4B]">Settings</h1>
      </div>

      <div className="px-5 flex flex-col gap-4">
        {/* Weight unit */}
        <div className="bg-white rounded-2xl border border-[#E5E7EB] overflow-hidden">
          <div className="px-4 py-4 flex items-center justify-between">
            <div>
              <p className="font-semibold text-[#1E1B4B]">Weight unit</p>
              <p className="text-sm text-[#6B7280] mt-0.5">Used for all weights</p>
            </div>
            <div className="flex rounded-xl border border-[#E5E7EB] overflow-hidden">
              {(["kg", "lbs"] as const).map((unit) => (
                <button
                  key={unit}
                  onClick={() => updateSettings({ unit })}
                  className={`px-4 py-2 text-sm font-semibold min-h-[40px] transition-colors ${
                    settings.unit === unit
                      ? "bg-[#7C3AED] text-white"
                      : "bg-white text-[#6B7280]"
                  }`}
                >
                  {unit}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Default rest timer */}
        <div className="bg-white rounded-2xl border border-[#E5E7EB] px-4 py-4">
          <p className="font-semibold text-[#1E1B4B]">Default rest time</p>
          <p className="text-sm text-[#6B7280] mt-0.5 mb-3">Seconds between sets</p>
          <div className="flex items-center gap-3">
            {[60, 90, 120, 180].map((s) => (
              <button
                key={s}
                onClick={() => updateSettings({ defaultRestSeconds: s })}
                className={`flex-1 min-h-[44px] rounded-xl text-sm font-semibold transition-colors ${
                  settings.defaultRestSeconds === s
                    ? "bg-[#7C3AED] text-white"
                    : "bg-[#F8F7FF] text-[#6B7280] border border-[#E5E7EB]"
                }`}
              >
                {s}s
              </button>
            ))}
          </div>
          <div className="mt-3">
            <label className="text-xs text-[#6B7280]">Custom (seconds)</label>
            <input
              type="number"
              value={settings.defaultRestSeconds}
              onChange={(e) => {
                const v = parseInt(e.target.value, 10);
                if (!isNaN(v) && v > 0) updateSettings({ defaultRestSeconds: v });
              }}
              inputMode="numeric"
              className="w-full mt-1 min-h-[44px] px-4 rounded-xl border border-[#E5E7EB] text-[#1E1B4B] text-base text-center focus:outline-none focus:border-[#7C3AED]"
            />
          </div>
        </div>

        {/* Current body weight */}
        <div className="bg-white rounded-2xl border border-[#E5E7EB] px-4 py-4">
          <p className="font-semibold text-[#1E1B4B]">Current body weight</p>
          <p className="text-sm text-[#6B7280] mt-0.5 mb-3">Logs to your weight history</p>
          <div className="flex gap-3">
            <input
              type="number"
              value={bodyWeightInput}
              onChange={(e) => setBodyWeightInput(e.target.value)}
              placeholder={`Weight in ${settings.unit}`}
              inputMode="decimal"
              className="flex-1 min-h-[48px] px-4 rounded-xl border border-[#E5E7EB] text-[#1E1B4B] text-base focus:outline-none focus:border-[#7C3AED]"
            />
            <button
              onClick={handleSaveBodyWeight}
              className={`px-4 min-h-[48px] rounded-xl font-semibold text-sm transition-colors ${
                bwSaved ? "bg-green-500 text-white" : "bg-[#7C3AED] text-white"
              }`}
            >
              {bwSaved ? "Saved!" : "Save"}
            </button>
          </div>
        </div>

        {/* Reminders */}
        <div className="bg-white rounded-2xl border border-[#E5E7EB] px-4 py-4">
          <div className="flex items-center justify-between mb-3">
            <div>
              <p className="font-semibold text-[#1E1B4B]">Daily reminder</p>
              <p className="text-sm text-[#6B7280] mt-0.5">Push notification (iOS 16.4+ required)</p>
            </div>
            <button
              onClick={() => updateSettings({ reminderEnabled: !settings.reminderEnabled })}
              className={`w-12 h-7 rounded-full transition-colors relative ${
                settings.reminderEnabled ? "bg-[#7C3AED]" : "bg-[#E5E7EB]"
              }`}
            >
              <span
                className={`absolute top-1 w-5 h-5 rounded-full bg-white shadow transition-transform ${
                  settings.reminderEnabled ? "left-6" : "left-1"
                }`}
              />
            </button>
          </div>

          {settings.reminderEnabled && (
            <div>
              <label className="text-xs text-[#6B7280]">Reminder time</label>
              <input
                type="time"
                value={settings.reminderTime}
                onChange={(e) => updateSettings({ reminderTime: e.target.value })}
                className="w-full mt-1 min-h-[48px] px-4 rounded-xl border border-[#E5E7EB] text-[#1E1B4B] text-base focus:outline-none focus:border-[#7C3AED]"
              />
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
