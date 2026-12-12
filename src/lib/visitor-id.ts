import FingerprintJS from "@fingerprintjs/fingerprintjs";

let agent: ReturnType<typeof FingerprintJS.load> | undefined;

// Browser only. A failed load is forgotten so that the next attempt retries.
export function loadVisitorAgent() {
  agent ??= FingerprintJS.load({ monitoring: false }).catch((error) => {
    agent = undefined;
    throw error;
  });
  return agent;
}

export async function getVisitorId() {
  try {
    const { visitorId } = await (await loadVisitorAgent()).get();
    return visitorId;
  } catch (error) {
    agent = undefined;
    throw error;
  }
}
