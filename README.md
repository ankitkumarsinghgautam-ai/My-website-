# My PDF Library

A simple public PDF upload and download website, designed for phones and computers.

## Features
- Public PDF listing
- Upload up to 10 PDFs at once
- 25 MB maximum per PDF
- Search by filename
- Download uploaded PDFs
- Files stored on the server in the `uploads/` directory

## Run locally
Requires Node.js 18 or newer.

```bash
npm install
npm start
```

Open http://localhost:3000

## Deploy online
Deploy this folder to a Node.js hosting provider that supports persistent disk storage.
Set the start command to `npm start`. Set `DATA_DIR` to a persistent storage directory if your host provides one.

**Important:** The site is public. Anyone who can access it can upload files and download every listed PDF. There is currently no login, moderation, virus scanning, upload approval, or per-user privacy. Add those safeguards before using it for sensitive or confidential documents. Do not upload patient records or other private information.

Some free hosting services delete local files when the app restarts or redeploys. Use persistent storage or an object-storage service for reliable long-term hosting.
