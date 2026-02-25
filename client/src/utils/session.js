/**
 * Generate or retrieve a session ID from localStorage.
 */
export function getOrCreateSessionId() {
    let sessionId = localStorage.getItem('supportSessionId');
    if (!sessionId) {
        sessionId = generateUUID();
        localStorage.setItem('supportSessionId', sessionId);
    }
    return sessionId;
}

/**
 * Create a brand-new session ID and store it.
 */
export function createNewSession() {
    const sessionId = generateUUID();
    localStorage.setItem('supportSessionId', sessionId);
    return sessionId;
}

/**
 * Simple UUID v4 generator.
 */
function generateUUID() {
    return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, (c) => {
        const r = (Math.random() * 16) | 0;
        const v = c === 'x' ? r : (r & 0x3) | 0x8;
        return v.toString(16);
    });
}
