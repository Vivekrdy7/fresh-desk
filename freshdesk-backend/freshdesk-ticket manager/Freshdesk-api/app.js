const API="http://localhost:5000/api";
let editId=null;

/* LOGOUT – FIXED */
function logout(){
  localStorage.removeItem("fd_loggedIn");
  window.location.href="login.html";
}

/* CONTACTS */
async function loadContacts(){
  const data=await fetch(`${API}/contacts`).then(r=>r.json());

  contactsTable.innerHTML=data.map((c,i)=>`
    <tr>
      <td>${i+1}</td>
      <td>${c.name}</td>
      <td><a href="mailto:${c.email}">${c.email}</a></td>
      <td><a href="tel:${c.phone}">${c.phone}</a></td>
      <td>
        <button onclick="viewContact(${c.id})" class="btn btn-sm btn-info">View</button>
        <button onclick="deleteContact(${c.id})" class="btn btn-sm btn-danger">Delete</button>
      </td>
    </tr>
  `).join("");

  ticketEmail.innerHTML=
    `<option>Select Contact</option>`+
    data.map(c=>`<option value="${c.email}">${c.email}</option>`).join("");
}

async function addContact(){
  await fetch(`${API}/contacts`,{
    method:"POST",
    headers:{'Content-Type':'application/json'},
    body:JSON.stringify({
      name:cName.value,
      email:cEmail.value,
      phone:cPhone.value
    })
  });
  cName.value=cEmail.value=cPhone.value="";
  loadContacts();
}

async function viewContact(id){
  const data=await fetch(`${API}/contacts`).then(r=>r.json());
  const c=data.find(x=>x.id===id);

  contactDetails.innerHTML=`
    <tr><th>Name</th><td>${c.name}</td></tr>
    <tr><th>Email</th><td>${c.email}</td></tr>
    <tr><th>Phone</th><td>${c.phone}</td></tr>
  `;
}

async function deleteContact(id){
  await fetch(`${API}/contacts/${id}`,{method:"DELETE"});
  loadContacts();
}

/* TICKETS */
async function loadTickets(){
  const data=await fetch(`${API}/tickets`).then(r=>r.json());

  ticketsTable.innerHTML=data.map((t,i)=>`
    <tr>
      <td>${i+1}</td>
      <td>${t.subject}</td>
      <td>${t.email}</td>
      <td>
        <button onclick="viewTicket(${t.id})" class="btn btn-sm btn-info">View</button>
        <button onclick="editTicket(${t.id})" class="btn btn-sm btn-warning">Edit</button>
        <button onclick="deleteTicket(${t.id})" class="btn btn-sm btn-danger">Delete</button>
      </td>
    </tr>
  `).join("");
}

async function saveTicket(){
  const payload={
    email:ticketEmail.value,
    subject:ticketSubject.value,
    description:ticketDesc.value
  };

  if(editId){
    await fetch(`${API}/tickets/${editId}`,{
      method:"PUT",
      headers:{'Content-Type':'application/json'},
      body:JSON.stringify(payload)
    });
    editId=null;
  }else{
    await fetch(`${API}/tickets`,{
      method:"POST",
      headers:{'Content-Type':'application/json'},
      body:JSON.stringify(payload)
    });
  }
  ticketSubject.value=ticketDesc.value="";
  loadTickets();
}

async function viewTicket(id){
  const t=await fetch(`${API}/tickets/${id}`).then(r=>r.json());
  ticketDetails.innerHTML=`
    <tr><th>Email</th><td>${t.email}</td></tr>
    <tr><th>Subject</th><td>${t.subject}</td></tr>
    <tr><th>Description</th><td>${t.description}</td></tr>
  `;
}

async function editTicket(id){
  const t=await fetch(`${API}/tickets/${id}`).then(r=>r.json());
  editId=id;
  ticketEmail.value=t.email;
  ticketSubject.value=t.subject;
  ticketDesc.value=t.description;
}

async function deleteTicket(id){
  await fetch(`${API}/tickets/${id}`,{method:"DELETE"});
  loadTickets();
}

/* INIT */
document.addEventListener("DOMContentLoaded",()=>{
  loadContacts();
  loadTickets();
});
