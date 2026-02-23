import { create } from "zustand";
import { persist } from "zustand/middleware";

/** Stages of the generation workflow */
export type ToolStage = "upload" | "configure" | "generating" | "result";

/** Base state shared by all tool stores */
export interface BaseToolState<TSettings> {
  readonly stage: ToolStage;
  readonly userImages: readonly string[];
  readonly settings: TSettings;
  readonly generatedImage: string | null;
  readonly taskId: string | null;
  readonly isProcessing: boolean;
  readonly error: string | null;
  readonly setStage: (stage: ToolStage) => void;
  readonly setUserImages: (images: string[]) => void;
  readonly updateSettings: (partial: Partial<TSettings>) => void;
  readonly setGeneratedImage: (url: string | null) => void;
  readonly setTaskId: (id: string | null) => void;
  readonly setProcessing: (v: boolean) => void;
  readonly setError: (err: string | null) => void;
  readonly reset: () => void;
}

/**
 * Factory function for creating tool-specific Zustand stores.
 * Settings are persisted to localStorage, workflow state is transient.
 */
export function createToolStore<TSettings extends object>(
  toolId: string,
  defaultSettings: TSettings,
) {
  return create<BaseToolState<TSettings>>()(
    persist(
      (set) => ({
        stage: "upload" as ToolStage,
        userImages: [],
        settings: defaultSettings,
        generatedImage: null,
        taskId: null,
        isProcessing: false,
        error: null,

        setStage: (stage) => set({ stage }),
        setUserImages: (userImages) => set({ userImages }),
        updateSettings: (partial) =>
          set((s) => ({ settings: { ...s.settings, ...partial } })),
        setGeneratedImage: (generatedImage) => set({ generatedImage }),
        setTaskId: (taskId) => set({ taskId }),
        setProcessing: (isProcessing) => set({ isProcessing }),
        setError: (error) => set({ error }),
        reset: () =>
          set({
            stage: "upload",
            userImages: [],
            generatedImage: null,
            taskId: null,
            isProcessing: false,
            error: null,
          }),
      }),
      {
        name: `${toolId}-storage`,
        version: 1,
        // Only persist settings, not transient workflow state
        partialize: (s) =>
          ({ settings: s.settings }) as unknown as BaseToolState<TSettings>,
      },
    ),
  );
}
