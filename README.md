# Laxmi Imperial - AI Hotel Receptionist & Dashboard

A comprehensive, full-stack hotel management system powered by Next.js and integrated with a real-time, conversational AI Voice Receptionist using Vapi. This project allows hotel administrators to manage rooms, bookings, and pricing via a modern dashboard, while allowing guests to call and speak to an AI receptionist (Aria) to check availability and book rooms naturally over the phone.

## 🌟 Features

### 🏨 Admin Dashboard
*   **Real-time Analytics**: View occupancy rates, total revenue, and daily bookings.
*   **Booking Management**: View, approve, or cancel upcoming reservations.
*   **Room Management**: Manage room inventory, statuses (Available, Occupied, Maintenance), and details.
*   **Dynamic Pricing**: Adjust base prices for different room categories (Standard, Deluxe, Executive, Family).
*   **Hotel Settings**: Configure hotel details, check-in/out times, and cancellation policies.

### 🎙️ AI Voice Assistant (Powered by Vapi)
*   **Conversational Booking**: Guests can simply call the hotel and speak to the AI receptionist to book a room.
*   **Availability Checking**: The AI queries the local database in real-time to check if rooms are available for requested dates.
*   **Instant Cancellations**: Guests can provide their booking reference to securely cancel reservations over the phone.
*   **Contextual Intelligence**: The AI knows the hotel's policies, pricing, and amenities and can answer guest FAQs seamlessly.

## 🛠️ Tech Stack

*   **Frontend**: Next.js 15 (App Router), React, Tailwind CSS, Lucide Icons
*   **Backend**: Next.js API Routes (Serverless)
*   **Database**: MySQL (via XAMPP locally)
*   **ORM**: Prisma
*   **AI Integration**: [Vapi](https://vapi.ai) (Voice AI Platform)
*   **Local Tunnelling**: ngrok / localtunnel

## 🚀 Getting Started

### Prerequisites
*   Node.js (v18+)
*   XAMPP (or any local MySQL server)
*   A Vapi Account (for the voice assistant)
*   ngrok or localtunnel (for exposing local API routes to Vapi)

### 1. Setup the Database
1.  Start your Apache and MySQL modules in the XAMPP Control Panel.
2.  Clone the repository and install dependencies:
    ```bash
    git clone https://github.com/Sparshhjoshi/voice-agent.git
    cd voice-agent
    npm install
    ```
3.  The `.env` file should contain your database credentials (default for local XAMPP is root with no password):
    ```env
    DATABASE_URL="mysql://root:@localhost:3306/hotel_ai_assistant"
    DB_HOST="localhost"
    DB_PORT="3306"
    DB_USER="root"
    DB_PASSWORD=""
    DB_NAME="hotel_ai_assistant"
    ```
4.  Run the database setup and seed script:
    ```bash
    npm run db:setup
    ```

### 2. Start the Development Server
```bash
npm run dev
```
Open [http://localhost:3000](http://localhost:3000) with your browser to see the admin dashboard.

### 3. Connect the AI Assistant (Vapi)
Because Vapi needs to securely communicate with your local Next.js server, you must expose your local server to the internet using a tunnel.

1.  Start a local tunnel on port 3000:
    ```bash
    ngrok http 3000
    # OR
    npx localtunnel --port 3000
    ```
2.  Copy the public URL provided by ngrok/localtunnel (e.g., `https://your-url.ngrok-free.app`).
3.  Go to your Vapi Dashboard and create a new Assistant.
4.  Add the following **API Request** tools, replacing `YOUR_TUNNEL_URL` with your public URL:
    *   **check_availability**: `YOUR_TUNNEL_URL/api/vapi/check-availability` (POST)
    *   **book_room**: `YOUR_TUNNEL_URL/api/vapi/book-room` (POST)
    *   **hotel_info**: `YOUR_TUNNEL_URL/api/vapi/hotel-info` (GET)
    *   **cancel_booking**: `YOUR_TUNNEL_URL/api/vapi/cancel-booking` (POST)
5.  Call your assistant and test it out!

## 📸 Database Management
You can view and edit your database visually using Prisma Studio:
```bash
npx prisma studio
```
This will open a local interface at [http://localhost:5555](http://localhost:5555).

## 📄 License
This project is open source and available under the [MIT License](LICENSE).
