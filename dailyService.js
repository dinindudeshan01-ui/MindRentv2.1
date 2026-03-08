// ─── DAILY.CO VIDEO ROOM SERVICE ─────────────────────────────────────────────
// Move DAILY_API_KEY to .env as REACT_APP_DAILY_KEY before going to production

const DAILY_API_KEY = 'a96b721b56930d5b172248d553b6508b9677710e19f4e28871f84d21c622f240';
const DAILY_BASE    = 'https://api.daily.co/v1';
const SUBDOMAIN     = 'mindrent';

/**
 * Create a private Daily.co room for a booked session.
 * Returns { url, name } or null on failure.
 */
export async function createSessionRoom(bookingId, sessionDateStr, sessionTimeStr, durationMin) {
  try {
    // Calculate expiry: session start + duration + 30min buffer
    const [year, month, day] = sessionDateStr.split('-').map(Number);
    const [hour, min]        = sessionTimeStr.split(':').map(Number);
    const startMs = new Date(year, month - 1, day, hour, min).getTime();
    const expUnix = Math.floor((startMs + (durationMin + 30) * 60000) / 1000);

    const roomName = `mr-${bookingId.slice(-8).toLowerCase()}`;

    const res = await fetch(`${DAILY_BASE}/rooms`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${DAILY_API_KEY}`,
      },
      body: JSON.stringify({
        name: roomName,
        privacy: 'private',
        properties: {
          exp: expUnix,
          max_participants: 2,
          enable_chat: true,
          enable_screenshare: false,
          start_video_off: false,
          start_audio_off: false,
        },
      }),
    });

    if (!res.ok) {
      const err = await res.json();
      console.error('Daily.co room creation error:', err);
      return null;
    }

    const data = await res.json();
    return {
      url:  data.url,
      name: data.name,
    };
  } catch (e) {
    console.error('createSessionRoom error:', e);
    return null;
  }
}

/**
 * Create a meeting token for a participant (so room stays private).
 * Returns token string or null.
 */
export async function createMeetingToken(roomName, participantName, isOwner = false) {
  try {
    const res = await fetch(`${DAILY_BASE}/meeting-tokens`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${DAILY_API_KEY}`,
      },
      body: JSON.stringify({
        properties: {
          room_name:  roomName,
          user_name:  participantName,
          is_owner:   isOwner,
          enable_screenshare: false,
        },
      }),
    });

    if (!res.ok) return null;
    const data = await res.json();
    return data.token;
  } catch (e) {
    console.error('createMeetingToken error:', e);
    return null;
  }
}

/**
 * Delete a room (e.g. on cancellation).
 */
export async function deleteSessionRoom(roomName) {
  try {
    await fetch(`${DAILY_BASE}/rooms/${roomName}`, {
      method: 'DELETE',
      headers: { 'Authorization': `Bearer ${DAILY_API_KEY}` },
    });
  } catch (e) {
    console.error('deleteSessionRoom error:', e);
  }
}
