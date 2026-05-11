# WA-Dual Auto Chat

2 sesi WhatsApp saling kirim pesan otomatis dengan pesan random natural.

## Quick Start

```bash
git clone https://github.com/mrfunntastiic/WA-Dual.git
cd WA-Dual
npm install
node server.js
```

Buka: `http://IP_VPS:3000`

## Cara Pakai

1. Klik **Login** Session 1 → scan QR nomor pertama
2. Klik **Login** Session 2 → scan QR nomor kedua
3. Klik **Mulai Auto Chat**
4. Kedua nomor saling kirim pesan otomatis

## Deploy dengan PM2

```bash
npm install -g pm2
pm2 start server.js --name wa-dual
pm2 save
```

## Tech Stack

- Node.js + Express
- Baileys (WhatsApp Web API)
- Vanilla HTML/CSS/JS frontend
