# Motobond Industries — Inventory Management System

A full-stack web application designed to manage adhesive tape products, inventory rolls, stock movements, vendors, and purchase records for Motobond Industries.

## 1. Project Overview

The Motobond Inventory Management System helps the company manage bulk adhesive tape rolls and track individual roll lengths during stock receiving and tape-cutting operations.

The application provides three main areas:

- **Company Landing Page:** Company overview, products, industries, capabilities, and contact information.
- **Employee Portal:** Inventory viewing, stock receiving, tape cutting, and stock history.
- **Admin Portal:** Dashboard, product management, vendor management, purchase history, settings, and inventory monitoring.

## 2. Technology Stack

### Frontend
- React.js
- Vite
- JavaScript
- CSS
- Lucide React

### Backend
- Node.js
- Express.js
- REST API

### Database
- MongoDB
- Mongoose

## 3. Main Features

- Admin and Employee portal navigation
- Company landing page
- Product creation, updating, activation, and deactivation
- Inventory and individual roll tracking
- Multiple-roll stock receiving
- Vendor management
- Tape cutting with length validation
- Prevention of cutting beyond available roll length
- Stock transaction history
- Purchase history
- Dashboard inventory metrics
- Low-stock monitoring
- Application settings

## 4. Project Structure

```text
motobond-inventory/
│
├── client/
│   ├── public/
│   ├── src/
│   │   ├── App.jsx
│   │   ├── App.css
│   │   ├── index.css
│   │   └── main.jsx
│   ├── package.json
│   └── README.md
│
└── server/
    ├── middleware/
    ├── models/
    ├── routes/
    ├── .env
    ├── server.js
    └── package.json
```

## 5. Prerequisites

Install the following before running the application:

- Node.js
- npm
- MongoDB Atlas account or a compatible MongoDB deployment
- Visual Studio Code (recommended)

## 6. Installation

Clone or download the project and open its main folder in a terminal.

### Install frontend dependencies

```bash
cd client
npm install
```

### Install backend dependencies

```bash
cd ../server
npm install
```

## 7. Environment Configuration

Inside the `server` folder, create a `.env` file.

Add the following configuration:

```env
PORT=5000
MONGO_URI=your_mongodb_connection_string
```

Replace `your_mongodb_connection_string` with your own MongoDB connection string.

**Important:** Never upload your actual `.env` file or database credentials to a public repository.

## 8. Running the Application

Run the frontend and backend in separate terminals.

### Start the backend

```bash
cd server
npm run dev
```

The backend runs on:

`http://localhost:5000`

### Start the frontend

```bash
cd client
npm run dev
```

Open the local URL displayed by Vite in your browser. The default URL is:

`http://localhost:5173`

## 9. Production Build

To generate the frontend production build:

```bash
cd client
npm run build
```

The generated production files are placed in the `client/dist` directory.

## 10. Database

The application uses MongoDB with Mongoose models to manage:

- Products
- Inventory Rolls
- Stock Transactions
- Vendors

The backend exposes REST API routes for the application's data operations.

## 11. Business Rules

- Each inventory roll has a unique roll identifier.
- Each roll maintains its original and remaining length.
- Stock receiving records product, vendor, and purchase information.
- Tape cutting cannot exceed the remaining roll length.
- Stock movements are recorded in transaction history.
- Empty and damaged rolls are distinguished from available stock.

## 12. Project Purpose

This project demonstrates the development of a full-stack inventory management application for an adhesive tape manufacturing and supply business.

**Developed for: Motobond Industries**
