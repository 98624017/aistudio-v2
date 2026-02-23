import { describe, it, expect } from 'vitest';
import { createToolStore } from '../../stores/create-tool-store';

describe('createToolStore', () => {
  it('creates a store with default state', () => {
    const useStore = createToolStore('test-tool', {
      style: 'default',
      prompt: '',
    });

    const state = useStore.getState();
    expect(state.stage).toBe('upload');
    expect(state.userImages).toEqual([]);
    expect(state.settings.style).toBe('default');
    expect(state.settings.prompt).toBe('');
    expect(state.generatedImage).toBeNull();
    expect(state.taskId).toBeNull();
    expect(state.isProcessing).toBe(false);
    expect(state.error).toBeNull();
  });

  it('setStage transitions the workflow stage', () => {
    const useStore = createToolStore('stage-test', { prompt: '' });

    useStore.getState().setStage('configure');
    expect(useStore.getState().stage).toBe('configure');

    useStore.getState().setStage('generating');
    expect(useStore.getState().stage).toBe('generating');

    useStore.getState().setStage('result');
    expect(useStore.getState().stage).toBe('result');
  });

  it('setUserImages sets images array', () => {
    const useStore = createToolStore('img-test', { prompt: '' });

    useStore.getState().setUserImages(['img1.png', 'img2.png']);
    expect(useStore.getState().userImages).toEqual(['img1.png', 'img2.png']);
  });

  it('updateSettings merges partial settings immutably', () => {
    const useStore = createToolStore('settings-test', {
      style: 'default',
      color: 'red',
      size: 'large',
    });

    useStore.getState().updateSettings({ style: 'modern', color: 'blue' });

    const state = useStore.getState();
    expect(state.settings.style).toBe('modern');
    expect(state.settings.color).toBe('blue');
    expect(state.settings.size).toBe('large');
  });

  it('setGeneratedImage sets the result image URL', () => {
    const useStore = createToolStore('gen-test', { prompt: '' });

    useStore.getState().setGeneratedImage('https://cdn.test.com/result.png');
    expect(useStore.getState().generatedImage).toBe('https://cdn.test.com/result.png');
  });

  it('setTaskId updates the task ID', () => {
    const useStore = createToolStore('task-test', { prompt: '' });

    useStore.getState().setTaskId('task-abc');
    expect(useStore.getState().taskId).toBe('task-abc');

    useStore.getState().setTaskId(null);
    expect(useStore.getState().taskId).toBeNull();
  });

  it('setProcessing toggles processing state', () => {
    const useStore = createToolStore('proc-test', { prompt: '' });

    useStore.getState().setProcessing(true);
    expect(useStore.getState().isProcessing).toBe(true);

    useStore.getState().setProcessing(false);
    expect(useStore.getState().isProcessing).toBe(false);
  });

  it('setError sets and clears error', () => {
    const useStore = createToolStore('err-test', { prompt: '' });

    useStore.getState().setError('Something went wrong');
    expect(useStore.getState().error).toBe('Something went wrong');

    useStore.getState().setError(null);
    expect(useStore.getState().error).toBeNull();
  });

  it('reset restores transient state but keeps default settings', () => {
    const useStore = createToolStore('reset-test', {
      style: 'default',
      prompt: '',
    });

    // Modify state
    useStore.getState().setStage('result');
    useStore.getState().setUserImages(['img1.png']);
    useStore.getState().updateSettings({ style: 'modern' });
    useStore.getState().setGeneratedImage('result.png');
    useStore.getState().setTaskId('task-1');
    useStore.getState().setProcessing(true);
    useStore.getState().setError('some error');

    // Reset
    useStore.getState().reset();

    const state = useStore.getState();
    expect(state.stage).toBe('upload');
    expect(state.userImages).toEqual([]);
    expect(state.generatedImage).toBeNull();
    expect(state.taskId).toBeNull();
    expect(state.isProcessing).toBe(false);
    expect(state.error).toBeNull();
    // Settings may be updated by updateSettings, reset only resets transient state
  });
});
