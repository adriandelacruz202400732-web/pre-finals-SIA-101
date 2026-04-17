const express = require("express");
const cors = require("cors");
const path = require("path");

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());

app.use(express.static(path.join(__dirname, "public")));

app.get("/", (req, res) => {
  res.sendFile(path.join(__dirname, "public", "index.html"));
});



let rooms = [
  { id: 1, type: "Single Room", price: 1200, available: true },
  { id: 2, type: "Double Room", price: 2000, available: true },
  { id: 3, type: "Deluxe Room", price: 3500, available: true },
  { id: 4, type: "Suite", price: 5000, available: true },
  { id: 5, type: "Family Room", price: 4000, available: true },
];

let bookings = [];


app.get("/rooms", (req, res) => {
  res.json(rooms);
});


app.get("/rooms/:id", (req, res) => {
  const room = rooms.find((r) => r.id === Number(req.params.id));
  if (!room) return res.status(404).json({ message: "Room not found" });
  res.json(room);
});


app.post("/rooms", (req, res) => {
  const { type, price } = req.body;

  if (!type || !price) {
    return res.status(400).json({ message: "Missing fields" });
  }

  const newRoom = {
    id: Date.now(),
    type,
    price,
    available: true,
  };

  rooms.push(newRoom);
  res.status(201).json(newRoom);
});


app.put("/rooms/:id", (req, res) => {
  const room = rooms.find((r) => r.id === Number(req.params.id));
  if (!room) return res.status(404).json({ message: "Not found" });

  const { type, price, available } = req.body;

  if (type) room.type = type;
  if (price) room.price = price;
  if (available !== undefined) room.available = available;

  res.json(room);
});


app.delete("/rooms/:id", (req, res) => {
  const index = rooms.findIndex((r) => r.id === Number(req.params.id));
  if (index === -1) return res.status(404).json({ message: "Not found" });

  rooms.splice(index, 1);
  res.json({ message: "Room deleted" });
});




app.get("/bookings", (req, res) => {
  res.json(bookings);
});


app.post("/bookings", (req, res) => {
  const { roomId, guestName, date } = req.body;

  if (!roomId || !guestName || !date) {
    return res.status(400).json({ message: "Missing fields" });
  }

  const room = rooms.find((r) => r.id === Number(roomId));

  if (!room) return res.status(404).json({ message: "Room not found" });

  if (!room.available) {
    return res.status(400).json({ message: "Room already booked" });
  }

  const booking = {
    id: Date.now(),
    roomId,
    guestName,
    date,
  };

  bookings.push(booking);
  room.available = false;

  res.status(201).json(booking);
});


app.delete("/bookings/:id", (req, res) => {
  const index = bookings.findIndex((b) => b.id === Number(req.params.id));
  if (index === -1) return res.status(404).json({ message: "Not found" });

  const booking = bookings[index];

  const room = rooms.find((r) => r.id === booking.roomId);
  if (room) room.available = true;

  bookings.splice(index, 1);

  res.json({ message: "Booking cancelled" });
});


app.get("/search", (req, res) => {
  const type = (req.query.type || "").toLowerCase();

  res.json(
    rooms.filter((r) => r.type.toLowerCase().includes(type))
  );
});


app.get("/random", (req, res) => {
  res.json(rooms[Math.floor(Math.random() * rooms.length)]);
});


app.get("/stats", (req, res) => {
  const stats = {
    totalRooms: rooms.length,
    availableRooms: rooms.filter((r) => r.available).length,
    bookedRooms: rooms.filter((r) => !r.available).length,
  };

  res.json(stats);
});


app.get("/top-rooms", (req, res) => {
  res.json([...rooms].sort((a, b) => a.price - b.price).slice(0, 3));
});


app.get("/health", (req, res) => {
  res.json({ status: "Hotel API running" });
});

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});