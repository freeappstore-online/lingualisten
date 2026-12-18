// @vitest-environment happy-dom
import { afterEach, expect, it, vi } from 'vitest';
import { startPwa, mountPwaUpdates, getPwaUpdateAvailable } from '@freeappstore/sdk/pwa';
const cleanups: (() => void)[] = [];
afterEach(() => {
  cleanups.splice(0).forEach(dispose => dispose());
  vi.useRealTimers();
  vi.unstubAllGlobals();
  document.body.innerHTML = '';
});
async function setup(options: { waiting?: boolean; autoReload?: boolean } = {}) {
  const worker = Object.assign(new EventTarget(), { state: 'installed', postMessage: vi.fn() });
  const sw = Object.assign(new EventTarget(), { controller: {}, register: vi.fn() });
  const registration = Object.assign(new EventTarget(), { waiting: options.waiting === false ? null : worker, installing: null });
  sw.register.mockResolvedValue(registration);
  Object.defineProperty(navigator, 'serviceWorker', { configurable: true, value: sw });
  const reload = vi.fn();
  const onError = vi.fn();
  const pwa = startPwa({ reloadOnActivate: options.autoReload ?? true, reload, onError });
  cleanups.push(pwa.dispose);
  const settings = document.createElement("section");
  document.body.append(settings);
  cleanups.push(mountPwaUpdates(settings));
  await pwa.ready;
  const activate = () => {
    worker.state = 'activated';
    worker.dispatchEvent(new Event('statechange'));
    sw.controller = {};
    sw.dispatchEvent(new Event('controllerchange'));
  };
  return { pwa, worker, sw, reload, onError, activate };
}
it('accepts an update once and reloads only after activation, with duplicate signals deduplicated', async () => {
  const { pwa, worker, reload, activate } = await setup();
  document.querySelector('button')!.click();
  expect(worker.postMessage).toHaveBeenCalledWith({ type: 'SKIP_WAITING' });
  expect(reload).not.toHaveBeenCalled();
  activate();
  expect(reload).toHaveBeenCalledOnce();
  pwa.dispose();
  activate();
  expect(reload).toHaveBeenCalledOnce();
});
it('retains the default SDK two-step flow when automatic reload is disabled', async () => {
  const { pwa, reload, activate } = await setup({ autoReload: false });
  pwa.activate();
  activate();
  expect(reload).not.toHaveBeenCalled();
  expect(pwa.reload()).toBe(true);
  expect(reload).toHaveBeenCalledOnce();
});
it('does not reload without an update or after another tab activates', async () => {
  const { pwa, sw, reload } = await setup({ waiting: false });
  expect(pwa.activate()).toBe(false);
  sw.controller = {};
  sw.dispatchEvent(new Event('controllerchange'));
  expect(reload).not.toHaveBeenCalled();
});
it('checks busy guards before activation and again before reload without later surprise reload', async () => {
  const { pwa, worker, reload, activate } = await setup();
  let busy = true;
  pwa.addBusyGuard(() => busy);
  expect(pwa.activate()).toBe(false);
  expect(worker.postMessage).not.toHaveBeenCalled();
  busy = false;
  expect(pwa.activate()).toBe(true);
  busy = true;
  activate();
  expect(reload).not.toHaveBeenCalled();
  expect(document.body.textContent).toContain('Reload app');
  busy = false;
  expect(reload).not.toHaveBeenCalled();
  expect(pwa.reload()).toBe(true);
});
it('reports stalled activation and allows retry without an unsolicited late reload', async () => {
  vi.useFakeTimers();
  const { pwa, reload, worker, onError, activate } = await setup();
  pwa.activate();
  vi.advanceTimersByTime(10_000);
  expect(onError).toHaveBeenCalledOnce();
  expect(document.body.textContent).toContain('The update did not start');
  expect(document.querySelector('button')?.disabled).toBe(false);
  expect(reload).not.toHaveBeenCalled();
  expect(pwa.activate()).toBe(true);
  // The original accepted request retries twice before exposing a retry action.
  expect(worker.postMessage).toHaveBeenCalledTimes(4);
  activate();
  expect(reload).toHaveBeenCalledOnce();
});
it('shows a send failure and permits another attempt', async () => {
  const { pwa, worker, onError, reload } = await setup();
  worker.postMessage.mockImplementationOnce(() => { throw new Error('worker gone'); });
  expect(pwa.activate()).toBe(false);
  expect(onError).toHaveBeenCalledOnce();
  expect(document.body.textContent).toContain('The update could not start');
  expect(reload).not.toHaveBeenCalled();
  expect(pwa.activate()).toBe(true);
});
it('does not reload after a timed-out attempt later activates without another accepted click', async () => {
  vi.useFakeTimers();
  const { pwa, reload, activate } = await setup();
  pwa.activate();
  vi.advanceTimersByTime(10_000);
  activate();
  expect(reload).not.toHaveBeenCalled();
  expect(pwa.reload()).toBe(true);
});


it('clears a stale timeout when the worker later activates without an unsolicited reload', async () => {
  vi.useFakeTimers();
  const { pwa, worker, reload } = await setup();
  pwa.activate();
  vi.advanceTimersByTime(10_000);
  expect(document.body.textContent).toContain('The update did not start');
  worker.state = 'activated';
  worker.dispatchEvent(new Event('statechange'));
  expect(reload).not.toHaveBeenCalled();
  expect(document.body.textContent).not.toContain('The update did not start');
  expect(document.querySelector('button')?.textContent).toBe('Reload app');
  expect(pwa.reload()).toBe(true);
});

it('keeps the update indicator active while controls are confined to Settings', async () => {
  await setup();
  expect(getPwaUpdateAvailable()).toBe(true);
  expect(document.querySelector('section aside')).not.toBeNull();
  document.querySelector('section')!.remove();
  expect(document.querySelector('aside')).toBeNull();
  expect(getPwaUpdateAvailable()).toBe(true);
});


it('finishes an accepted update when lifecycle events were missed during suspension', async () => {
  vi.useFakeTimers();
  const { pwa, worker, reload } = await setup();
  expect(pwa.activate()).toBe(true);
  worker.state = 'activated'; // A resumed iPhone page may miss both worker events.
  vi.advanceTimersByTime(500);
  expect(reload).toHaveBeenCalledOnce();
  expect(document.body.textContent).not.toContain('The update did not start');
  vi.advanceTimersByTime(10_000);
  expect(reload).toHaveBeenCalledOnce();
});
