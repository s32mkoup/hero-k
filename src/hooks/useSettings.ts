import { useLiveQuery } from "dexie-react-hooks";
import { db } from "../db/db";
import type { UserSettings } from "../models/types";

export const useSettings = () => {
  const settings = useLiveQuery(() => db.settings.get(1));

  const updateSettings = async (
    updates: Partial<Omit<UserSettings, "id">>
  ): Promise<void> => {
    await db.settings.update(1, updates);
  };

  return {
    settings,
    updateSettings,
    isLoading: settings === undefined,
  };
};
