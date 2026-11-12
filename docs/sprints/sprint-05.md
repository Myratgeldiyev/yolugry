# Sprint 5 — Chat

**Goal:** a driver and each passenger of a trip can talk in real time, see when the other side is online, typing, or has read their message, and never miss a message on another page.

## Issues

1. **Conversations and messages** (#53) — one chat per trip and passenger, open while the passenger has a pending or accepted booking; read by the trip's two sides only; closed for sending when the trip is canceled. REST for the list, history (cursor `before=`), sending, reading and the unread total. Rules live in `apps/chat/services.py`.
2. **`ws/chat/{id}`** (#53) — messages with a `client_id` acknowledgement, typing, read receipts and presence; errors come back in the socket's language. New messages and reads are also relayed to both users' notification sockets, so badges update everywhere. Socket auth is shared with notifications (`apps/accounts/ws.py`).
3. **Online status** (#54) — `User.last_seen`, refreshed by socket connects and a 45 s ping on the notification socket; online means seen within 90 s. Trip passenger cards now return real `is_online` / `last_seen`.
4. **Chat UI** (#55) — `/messages` lists chats with route, last message, time and unread count; `/messages/{id}` is the thread: day separators, ✓/✓✓ read ticks, typing and online/last-seen in the header, earlier messages on demand, Enter to send (Shift+Enter for a new line), optimistic sending with retry, REST fallback while the socket reconnects. "Message the driver" on the trip page for passengers with a booking, a chat button per passenger for drivers, and unread badges in the desktop header and mobile nav.
5. **Demo** — the demo passenger and driver share a chat on tomorrow's Ashgabat → Mary trip, with one unread message for the passenger.

**Done when:** a message sent by one side appears on the other side's open thread without reloading, the other side's read shows as ✓✓, the badge counts unread chats on every page, outsiders cannot read or join a chat; pytest, lint, typecheck, i18n check and build pass.

Checked by hand on local uvicorn + `next dev`: the demo passenger in Chrome and a scripted driver on the socket exchanged messages both ways with typing, presence and read receipts; "Message the driver" reopened the existing chat; at 375 px the thread has no horizontal overflow and the composer stays visible.

## Left for later sprints
- No push notification for chat messages yet (in-app badge and live updates only).
- Online status lags up to 90 s after the last tab closes (by design of the heartbeat).
- The JWT is still in the socket URL (see Sprint 4 notes).
