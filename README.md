# SmartPark — timed parking bookings

This is an update to the existing Smart Parking project. It keeps the React/Vite frontend, Express API and MongoDB storage. Customers can book and view their booking history without creating an account.

## What this version does

### Guest bookings and parking timer
- Customers can view availability, book and open the **My bookings** tab without signing in.
- Booking starts immediately when the customer confirms a slot.
- Durations include quick choices plus a custom duration from 1 minute to 12 hours.
- A confirmation popup shows the booking reference and reminds customers to cancel if leaving early. Clicking an available slot also shows a selection message.
- Customers can enter a custom parking duration in whole minutes (1 to 720).
- Customers can extend an active booking by 30 minutes, 1 hour or 2 hours.
- Customers can end parking early; the slot is then released immediately.
- If the timer reaches its end, the backend expires the booking and releases the slot automatically. The backend also checks for expired bookings on API reads and every 15 seconds.
- Guest booking credentials are stored as a hash in MongoDB; the one-time guest token is kept in that browser's local storage so the guest can extend or end their booking.
- Booking history is stored in the same browser using local storage. It is available from the **My bookings** tab in the top navigation. Clearing browser data or changing browsers/devices will remove or hide this local history.

### Availability rules
- There is no camera-based vehicle detection, IoT sensor or staff occupancy update.
- A slot is marked booked while it has an active SmartPark booking.
- When the customer ends the booking or its timer expires, the slot becomes available again.
- The initial demo seed starts with every slot available. Existing demo data is normalized at backend startup: old randomly occupied slots are cleared, while slots belonging to active confirmed bookings remain booked.
- Initial property layouts should be checked with each property before a real public rollout.

## Requirements
- Node.js 20 or later (Node 26 is fine).
- A MongoDB Atlas cluster or reachable MongoDB server.
- VS Code / PowerShell.

## 1. Configure MongoDB

1. Create a MongoDB Atlas cluster.
2. Create a database user and password in **Database Access**.
3. In **Network Access**, allow the IP address of the computer running the backend. Avoid opening access to everyone unless you understand the security trade-off.
4. In Atlas, select **Connect → Drivers**, copy the connection string and replace the username/password placeholders. Use a database name such as `smartpark`.

## 2. Configure the backend

Open a PowerShell terminal in the `smart-parking-system` folder:

```powershell
cd backend
Copy-Item .env.example .env
```

Open `backend/.env` and set:
- `MONGODB_URI` to your real Atlas connection string.
- `JWT_SECRET` to a random secret of at least 32 characters.
- `FRONTEND_URL` to `http://localhost:5173` for local development.

Then run:

```powershell
npm install
npm run dev
```

Wait for `Connected to MongoDB.` and `Smart Parking API listening on http://localhost:5000`.

If the backend reports `querySrv ENOTFOUND`, check that the Atlas hostname in `MONGODB_URI` is copied exactly, your computer has internet/DNS access, and the Atlas network access list allows your current IP address.

## 3. Configure the frontend

Open a second PowerShell terminal in the project root:

```powershell
cd frontend
Copy-Item .env.example .env
npm install
npm run dev
```

Open the Vite URL, usually `http://localhost:5173`.

## 4. Test the project

1. Open the website and check that the three demo properties load.
2. Select a property. Confirm the dashboard shows total, available and booked spaces.
3. Select an available slot and book for 30 minutes. You should receive a booking reference without logging in.
4. In the guest booking card, test `+30 min`, then `End parking`. Confirm the slot becomes available again.
5. Book again and allow the booking timer to expire. The backend should release the slot automatically.
6. Register or log in in the same browser. Guest bookings saved in that browser should be linked to the account and visible in **My bookings**.
7. Log in using the admin account from `backend/.env` to manage properties and download entrance QR codes.
8. Open the same site in two browser sessions and verify a booked slot appears unavailable in the other session after the next refresh.
9. From the frontend folder, run `npm run build`.

## Deployment notes

For deployment, host the frontend and backend over HTTPS. Set the frontend `VITE_API_URL` to the deployed backend API URL and `VITE_PUBLIC_APP_URL` to the public frontend URL before building. Set backend `FRONTEND_URL` to the exact deployed frontend origin, `NODE_ENV=production`, `MONGODB_URI`, and a strong `JWT_SECRET`. Configure secrets in the hosting provider's environment settings; never upload `.env` files or credentials to GitHub.

## Demo limitations

- Availability is booking-based, not sensor-verified physical occupancy. If a customer leaves but does not press **End parking**, their slot stays reserved until the timer expires.
- The timer starts immediately after booking confirmation. This version does not support future-dated reservations.
- Booking history is browser-specific because this demo does not use customer accounts. Use the same browser and device to view it.
- The initial property slot layouts are illustrative and need approval/verification by each property before public use.
- Before real public/commercial use, add payment handling if required, stronger audit logging, operational monitoring, backups, verified property data and a formal security review.


## Hero artwork
- The homepage hero uses the supplied dark navy SmartPark parking artwork (`frontend/public/parking-hero.png`).
- Clicking the artwork triggers a layered blue ripple-wave animation. The animation respects reduced-motion accessibility preferences.


## Browser push notifications

SmartPark supports Chrome/Edge Web Push reminders for active bookings. The backend sends reminders approximately 5 minutes and 1 minute before expiry, plus an expiry notification. The browser must first enable notifications from Settings.

1. In `backend/.env`, add `VAPID_PUBLIC_KEY`, `VAPID_PRIVATE_KEY`, and `VAPID_SUBJECT`. Generate a key pair from the backend folder with `npx web-push generate-vapid-keys`. Keep the private key secret and never commit `.env`.
2. From `backend`, run `npm install` so `web-push` and `node-cron` are installed from `package.json`.
3. Start the backend and frontend. On localhost, browser push is supported for development; deployed sites must use HTTPS.
4. In SmartPark, open Settings and select Enable under Browser notifications, then allow the browser permission prompt.

Push subscriptions are stored in MongoDB. New bookings are associated with the browser that created them; when notifications are enabled, existing guest bookings saved in that browser are also associated. Extending a booking resets its reminder milestones. Cancelled and ended bookings do not receive future reminders. The backend process must stay running (or be deployed as a continuously running service) for scheduled reminders to be sent. Browser/OS settings determine whether notifications appear while the browser is fully closed.
