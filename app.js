const API_BASE_URL = "https://talentscore-backend.onrender.com/api";

function toggleViewContext() {
    const contextType = document.getElementById("activeRoleSession").value;
    const adminPanel = document.getElementById("adminWorkspaceStage");
    const userPanel = document.getElementById("userWorkspaceStage");
    const scopeBox = document.getElementById("userScopeInputBox");

    if (contextType === "ADMIN") {
        adminPanel.style.display = "block";
        userPanel.style.display = "none";
        scopeBox.style.display = "none";
        loadAdminWorkspaceData();
    } else {
        adminPanel.style.display = "none";
        userPanel.style.display = "block";
        scopeBox.style.display = "block";
        loadUserContextDashboard();
    }
}

// ==========================================
// ADMINISTRATOR OPERATIONS (FULL REST CRUD)
// ==========================================

async function loadAdminWorkspaceData() {
    await refreshAdminEmployeesTable();
    await refreshAdminLedgerTable();
}

async function refreshAdminEmployeesTable() {
    const tbody = document.querySelector("#adminEmpGrid tbody");
    tbody.innerHTML = "<tr><td colspan='7'>Syncing active registry profiles...</td></tr>";
    try {
        const response = await fetch(`${API_BASE_URL}/admin/employees`);
        const collection = await response.json();
        tbody.innerHTML = "";
        collection.forEach(emp => {
            const tr = document.createElement("tr");
            tr.innerHTML = `
                <td><strong>${emp.id}</strong></td>
                <td>${emp.name}</td>
                <td>${emp.email}</td>
                <td><code>${emp.primaryRole}</code></td>
                <td><span style="color:${emp.roleType === 'ADMIN' ? '#ef4444':'#6366f1'}">${emp.roleType}</span></td>
                <td><b style="color:#818cf8">${emp.lifetimeCredits.toFixed(2)}</b></td>
                <td>
                    <div class="action-btn-layout">
                        <button style="background:#f59e0b; color:black;" onclick="initiateEmployeeEdit(${JSON.stringify(emp).replace(/"/g, '&quot;')})">Edit</button>
                        <button style="background:#ef4444; color:white;" onclick="executeEmployeePurge(${emp.id})">Purge</button>
                    </div>
                </td>
            `;
            tbody.appendChild(tr);
        });
    } catch (err) { console.error(err); }
}

async function refreshAdminLedgerTable() {
    const tbody = document.querySelector("#adminLedgerGrid tbody");
    tbody.innerHTML = "<tr><td colspan='7'>Loading main system core transaction logs...</td></tr>";
    try {
        const response = await fetch(`${API_BASE_URL}/admin/entries`);
        const dataset = await response.json();
        tbody.innerHTML = "";
        dataset.forEach(entry => {
            const tr = document.createElement("tr");
            tr.innerHTML = `
                <td>#${entry.id}</td>
                <td>${entry.employeeId}</td>
                <td><b>${entry.employeeName}</b></td>
                <td><span style="color:${entry.creditPoints >= 0 ? '#10b981':'#ef4444'}">${entry.creditPoints.toFixed(2)}</span></td>
                <td><small>${entry.category}</small></td>
                <td><i>"${entry.reason}"</i></td>
                <td>
                    <div class="action-btn-layout">
                        <button style="background:#f59e0b; color:black;" onclick="initiateEntryEdit(${JSON.stringify(entry).replace(/"/g, '&quot;')})">Edit</button>
                        <button style="background:#ef4444; color:white;" onclick="executeEntryPurge(${entry.id})">Delete</button>
                    </div>
                </td>
            `;
            tbody.appendChild(tr);
        });
    } catch (err) { console.error(err); }
}

// Profile Handling Submit Lifecycle Hook
document.getElementById("adminEmpForm").addEventListener("submit", async (e) => {
    e.preventDefault();
    const targetId = document.getElementById("editEmpId").value;
    const payload = {
        name: document.getElementById("empName").value,
        email: document.getElementById("empEmail").value,
        primaryRole: document.getElementById("empRole").value,
        roleType: document.getElementById("empRoleType").value
    };

    const url = targetId ? `${API_BASE_URL}/admin/employees/${targetId}` : `${API_BASE_URL}/admin/employees`;
    const method = targetId ? "PUT" : "POST";

    try {
        const res = await fetch(url, {
            method: method,
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(payload)
        });
        if(res.ok) {
            alert(targetId ? "Employee metrics configuration modified." : "Candidate onboarded successfully.");
            resetEmployeeForm();
            loadAdminWorkspaceData();
        }
    } catch(err) { console.error(err); }
});

function initiateEmployeeEdit(emp) {
    document.getElementById("formTitle").innerText = `Updating Workspace Details for ID: ${emp.id}`;
    document.getElementById("editEmpId").value = emp.id;
    document.getElementById("empName").value = emp.name;
    document.getElementById("empEmail").value = emp.email;
    document.getElementById("empRole").value = emp.primaryRole;
    document.getElementById("empRoleType").value = emp.roleType;
    document.getElementById("empFormBtn").innerText = "Commit Structural Changes";
    document.getElementById("empResetBtn").style.display = "block";
}

function resetEmployeeForm() {
    document.getElementById("formTitle").innerText = "Onboard / Edit Candidate Profile";
    document.getElementById("editEmpId").value = "";
    document.getElementById("adminEmpForm").reset();
    document.getElementById("empFormBtn").innerText = "Onboard Corporate Asset";
    document.getElementById("empResetBtn").style.display = "none";
}

async function executeEmployeePurge(id) {
    if(confirm(`Confirm destructive purge execution over identification profile entity reference node: #${id}?`)) {
        const res = await fetch(`${API_BASE_URL}/admin/employees/${id}`, { method: "DELETE" });
        if(res.ok) { alert("Identity structure deleted."); loadAdminWorkspaceData(); }
    }
}

// Transaction Logging Entry Submit Lifecycle Hook
document.getElementById("adminEntryForm").addEventListener("submit", async (e) => {
    e.preventDefault();
    const targetTxId = document.getElementById("editEntryId").value;
    const payload = {
        employeeId: parseInt(document.getElementById("entryEmpId").value),
        creditPoints: parseFloat(document.getElementById("entryPoints").value),
        category: document.getElementById("entryCategory").value,
        reason: document.getElementById("entryReason").value
    };

    const url = targetTxId ? `${API_BASE_URL}/admin/entries/${targetTxId}` : `${API_BASE_URL}/admin/entries`;
    const method = targetTxId ? "PUT" : "POST";

    try {
        const res = await fetch(url, {
            method: method,
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(payload)
        });
        if(res.ok) {
            alert(targetTxId ? "Append-log record calculation overridden." : "Transaction committed to ledger.");
            resetEntryForm();
            loadAdminWorkspaceData();
        }
    } catch(err) { console.error(err); }
});

function initiateEntryEdit(entry) {
    document.getElementById("entryFormTitle").innerText = `Modifying Log Element: Tx #${entry.id}`;
    document.getElementById("editEntryId").value = entry.id;
    document.getElementById("entryEmpId").value = entry.employeeId;
    document.getElementById("entryPoints").value = entry.creditPoints;
    document.getElementById("entryCategory").value = entry.category;
    document.getElementById("entryReason").value = entry.reason;
    document.getElementById("entryFormBtn").innerText = "Override Ledger Balance Data";
    document.getElementById("entryResetBtn").style.display = "block";
}

function resetEntryForm() {
    document.getElementById("entryFormTitle").innerText = "Log / Modify Performance Metric";
    document.getElementById("editEntryId").value = "";
    document.getElementById("adminEntryForm").reset();
    document.getElementById("entryFormBtn").innerText = "Commit Evaluation Points";
    document.getElementById("entryResetBtn").style.display = "none";
}

async function executeEntryPurge(id) {
    if(confirm(`Execute retraction operation block across append ledger entry element sequence node: Tx #${id}?`)) {
        const res = await fetch(`${API_BASE_URL}/admin/entries/${id}`, { method: "DELETE" });
        if(res.ok) { alert("Transaction dropped. Profile records re-indexed."); loadAdminWorkspaceData(); }
    }
}

// ==========================================
// USER DASHBOARD PROFILE EXPERIENCE METHODS
// ==========================================

async function loadUserContextDashboard() {
    const id = document.getElementById("viewUserId").value;
    if(!id) return;

    try {
        // Fetch target standalone profile metadata payload mapping DTO architectures
        const profileRes = await fetch(`${API_BASE_URL}/users/profile/${id}`);
        if(!profileRes.ok) {
            document.getElementById("userDashboardHeading").innerText = "⚠️ Simulation Focus Profile Node Missing";
            return;
        }
        const emp = await profileRes.json();

        document.getElementById("userDashboardHeading").innerText = `Operational Control Console: ${emp.name}`;
        document.getElementById("userContextName").innerHTML = `<strong>Legal Name Entity:</strong> ${emp.name}`;
        document.getElementById("userContextEmail").innerHTML = `<strong>Network Domain Node Mail:</strong> ${emp.email}`;
        document.getElementById("userContextRole").innerHTML = `<strong>Engineering Domain Track:</strong> <code>${emp.primaryRole}</code>`;
        document.getElementById("userContextScoreBadge").innerText = emp.lifetimeCredits.toFixed(2);

        // Populate and display individual personal milestone items lists
        const entriesRes = await fetch(`${API_BASE_URL}/users/profile/${id}/performance`);
        const records = await entriesRes.json();

        const tbody = document.querySelector("#userIndividualPerformanceGrid tbody");
        tbody.innerHTML = "";
        if(records.length === 0) {
            tbody.innerHTML = "<tr><td colspan='4'>No evaluations logged across this node reference.</td></tr>";
            return;
        }

        records.forEach(rec => {
            const tr = document.createElement("tr");
            tr.innerHTML = `
                <td>Tx #${rec.id}</td>
                <td><b style="color:${rec.creditPoints >=0 ? '#10b981':'#ef4444'}">${rec.creditPoints.toFixed(2)}</b></td>
                <td><code>${rec.category}</code></td>
                <td>"${rec.reason}"</td>
            `;
            tbody.appendChild(tr);
        });

    } catch(err) { console.error(err); }
}

// Bootstrap Application Load Initialization Hook Execution
window.onload = () => { loadAdminWorkspaceData(); };