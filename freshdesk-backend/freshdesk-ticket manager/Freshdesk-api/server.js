// server.js
const express = require("express");
const cors = require("cors");
const fs = require("fs");

const app = express();
const PORT = 5000;
const DATA_FILE = "./tickets.json";

app.use(cors());
app.use(express.json());

// helper: read tickets from file
function readTickets() {
  const raw = fs.readFileSync(DATA_FILE, "utf-8");
  return JSON.parse(raw);
}

// helper: write tickets to file
function writeTickets(tickets) {
  fs.writeFileSync(DATA_FILE, JSON.stringify(tickets, null, 2));
}

// ---------- ROUTES ----------

// GET /api/tickets  → list all tickets
app.get("/api/tickets", (req, res) => {
  const tickets = readTickets();
  res.json(tickets);
});

// GET /api/tickets/:id  → get one ticket by id
app.get("/api/tickets/:id", (req, res) => {
  const id = parseInt(req.params.id);
  const tickets = readTickets();
  const ticket = tickets.find(t => t.id === id);
  if (!ticket) {
    return res.status(404).json({ error: "Ticket not found" });
  }
  res.json(ticket);
});

// POST /api/tickets  → create ticket
app.post("/api/tickets", (req, res) => {
  const { subject, description, status, priority, email } = req.body;
  if (!subject || !description || !email) {
    return res.status(400).json({ error: "Missing required fields" });
  }

  const tickets = readTickets();
  const newId = tickets.length ? Math.max(...tickets.map(t => t.id)) + 1 : 1;

  const newTicket = {
    id: newId,
    subject,
    description,
    status: status || 2,    // default: open
    priority: priority || 1,
    email
  };

  tickets.push(newTicket);
  writeTickets(tickets);

  res.status(201).json(newTicket);
});

// PUT /api/tickets/:id  → update ticket
app.put("/api/tickets/:id", (req, res) => {
  const id = parseInt(req.params.id);
  const tickets = readTickets();
  const index = tickets.findIndex(t => t.id === id);
  if (index === -1) {
    return res.status(404).json({ error: "Ticket not found" });
  }

  const existing = tickets[index];
  const updated = { ...existing, ...req.body, id }; // keep id same

  tickets[index] = updated;
  writeTickets(tickets);

  res.json(updated);
});

// DELETE /api/tickets/:id  → delete ticket
app.delete("/api/tickets/:id", (req, res) => {
  const id = parseInt(req.params.id);
  const tickets = readTickets();
  const index = tickets.findIndex(t => t.id === id);
  if (index === -1) {
    return res.status(404).json({ error: "Ticket not found" });
  }

  tickets.splice(index, 1);
  writeTickets(tickets);

  res.json({ success: true });
});

// ---------- START SERVER ----------
app.listen(PORT, () => {
  console.log(`Fake Freshdesk API running at http://localhost:${PORT}`);
});
