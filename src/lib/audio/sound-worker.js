import { performEdit } from './edits';

// Messages out: { ready } once the code has loaded, then { share } while it works, and { outcome } or { error } at the end.
// Message in: { name, sound, values, save }, see performEdit.
self.onmessage = async ({ data: { name, sound, values, save } }) => {
  try {
    const outcome = await performEdit(name, sound, values, save, share => self.postMessage({ share }));
    self.postMessage({ outcome }, [...new Set(outcome.sound?.channels.map(channel => channel.buffer))]);
  } catch (error) {
    self.postMessage({ error: error.message ?? String(error) });
  }
};
self.postMessage({ ready: true });
