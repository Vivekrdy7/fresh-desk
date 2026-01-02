const express = require("express");
const fs = require("fs");
const cors = require("cors");
const path = require("path");

const app = express();
const PORT = 5000;

const ticketsFile = path.join(__dirname,"tickets.json");
const contactsFile = path.join(__dirname,"contacts.json");

app.use(cors());
app.use(express.json());

const read = f => {
  if(!fs.existsSync(f)) fs.writeFileSync(f,"[]");
  return JSON.parse(fs.readFileSync(f));
};
const write = (f,d)=>fs.writeFileSync(f,JSON.stringify(d,null,2));

/* CONTACTS */
app.get("/api/contacts",(req,res)=>res.json(read(contactsFile)));

app.post("/api/contacts",(req,res)=>{
  const data = read(contactsFile);
  data.push({ id:Date.now(), ...req.body });
  write(contactsFile,data);
  res.json({success:true});
});

app.delete("/api/contacts/:id",(req,res)=>{
  write(contactsFile, read(contactsFile).filter(c=>c.id!=req.params.id));
  res.json({success:true});
});

/* TICKETS */
app.get("/api/tickets",(req,res)=>res.json(read(ticketsFile)));

app.get("/api/tickets/:id",(req,res)=>{
  res.json(read(ticketsFile).find(t=>t.id==req.params.id));
});

app.post("/api/tickets",(req,res)=>{
  const data = read(ticketsFile);
  data.push({
    id:Date.now(),
    createdAt:new Date(),
    updatedAt:new Date(),
    status:"Open",
    priority:"Low",
    ...req.body
  });
  write(ticketsFile,data);
  res.json({success:true});
});

app.put("/api/tickets/:id",(req,res)=>{
  const data = read(ticketsFile);
  const i = data.findIndex(t=>t.id==req.params.id);
  data[i]={...data[i],...req.body,updatedAt:new Date()};
  write(ticketsFile,data);
  res.json({success:true});
});

app.delete("/api/tickets/:id",(req,res)=>{
  write(ticketsFile, read(ticketsFile).filter(t=>t.id!=req.params.id));
  res.json({success:true});
});

app.listen(PORT,()=>console.log("API running on http://localhost:5000"));

const crypto = require("crypto");
const usersFile = path.join(__dirname, "users.json");

function hashPassword(pwd) {
  return crypto.createHash("sha256").update(pwd).digest("hex");
}

app.post("/api/register", (req, res) => {
  const { name, email, password } = req.body;
  const users = read(usersFile);

  if (users.find(u => u.email === email)) {
    return res.status(400).json({ error: "User already exists" });
  }

  users.push({
    id: Date.now(),
    name,
    email,
    password: hashPassword(password)
  });

  write(usersFile, users);
  res.json({ success: true });
});

app.post("/api/login", (req, res) => {
  const { email, password } = req.body;
  const users = read(usersFile);

  const user = users.find(
    u => u.email === email && u.password === hashPassword(password)
  );

  if (!user) {
    return res.status(401).json({ error: "Invalid credentials" });
  }

  res.json({
    success: true,
    user: { id: user.id, name: user.name, email: user.email }
  });
});
