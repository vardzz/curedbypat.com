# Google Sheets Booking Database Setup

The `/book` Calendly-style booking flow reads existing bookings from and appends new bookings to a Google Sheet using the Google Sheets REST API v4.

## 1. Create the Google Sheet

1. Create a new Google Sheet.
2. Rename the first tab to **`Bookings`** (exact spelling).
3. Add the following header row in `A1:Q1`:

| Col | Header            |
| --- | ----------------- |
| A   | `referenceCode`   |
| B   | `createdAt`       |
| C   | `status`          |
| D   | `date`            |
| E   | `time`            |
| F   | `technicianId`    |
| G   | `technicianName`  |
| H   | `serviceId`       |
| I   | `serviceName`     |
| J   | `removalId`       |
| K   | `removalLabel`    |
| L   | `estimatedPrice`  |
| M   | `customerName`    |
| N   | `instagramHandle` |
| O   | `email`           |
| P   | `phone`           |
| Q   | `notes`           |

4. Copy the Sheet ID from the URL (`https://docs.google.com/spreadsheets/d/<GOOGLE_SHEET_ID>/edit`).

## 2. Create a Google Service Account

1. Go to [Google Cloud Console](https://console.cloud.google.com/) and enable the **Google Sheets API**.
2. Create a **Service Account** (`IAM & Admin -> Service Accounts`) and generate a **JSON key**.
3. Share your Google Sheet with the service account's `client_email` as **Editor**.

## 3. Configure Environment Variables

Add these variables to `.env.local` (for local dev) and **Vercel -> Project Settings -> Environment Variables**:

```env
GOOGLE_SHEET_ID=your_sheet_id_here
GOOGLE_SERVICE_ACCOUNT_EMAIL=your-service-account@your-project.iam.gserviceaccount.com
GOOGLE_PRIVATE_KEY="-----BEGIN PRIVATE KEY-----\n...\n-----END PRIVATE KEY-----\n"
```

> Setting `status` in column C to `cancelled` or `declined` automatically frees up that time slot on `/book`.
