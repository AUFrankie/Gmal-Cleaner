const apiBase =
    "https://func-gmail-cleaner-33173.azurewebsites.net/api";

async function loadAccounts() {

    const response =
        await fetch(`${apiBase}/accounts`);

    const data =
        await response.json();

    const container =
        document.getElementById("accounts");

    container.innerHTML = "";

    data.accounts.forEach(account => {

        const card =
            document.createElement("div");

        card.className = "account";

        card.innerHTML = `
        
            <h3>${account.email}</h3>

            <div class="row">

                <div class="field">
                    <label>Enabled</label>
                    <input class="checkbox"
                           type="checkbox"
                           id="enabled_${account.email}"
                           ${account.enabled ? "checked" : ""}>
                </div>

                <div class="field">
                    <label>Retention Days</label>
                    <input type="number"
                           id="retention_${account.email}"
                           value="${account.retentionDays}">
                </div>

                <div class="field">
                    <label>Action</label>
                    <select id="action_${account.email}">
                        <option value="trash"
                            ${account.action === "trash" ? "selected" : ""}>
                            Trash
                        </option>
                    </select>
                </div>

            </div>

            <div class="row">

                <div class="field">
                    <label>Clear Spam</label>
                    <input class="checkbox"
                           type="checkbox"
                           id="spam_${account.email}"
                           ${account.clearSpamEnabled ? "checked" : ""}>
                </div>

                <div class="field">
                    <label>Empty Trash Permanently</label>
                    <input class="checkbox"
                           type="checkbox"
                           id="trash_${account.email}"
                           ${account.emptyTrashEnabled ? "checked" : ""}>
                </div>

            </div>

            <div class="row">

                <button class="success"
                    onclick="saveAccount('${account.email}')">
                    Save
                </button>

                <button class="danger"
                    onclick="deleteAccount('${account.email}')">
                    Delete Account
                </button>

            </div>

        `;

        container.appendChild(card);
    });
}

async function loadLogs() {

    const response =
        await fetch(`${apiBase}/logs`);

    const data =
        await response.json();

    const tbody =
        document.querySelector("#logsTable tbody");

    tbody.innerHTML = "";

    data.logs.forEach(log => {

        const row =
            document.createElement("tr");

        row.innerHTML = `
            <td>${new Date(log.runUtc).toLocaleString()}</td>
            <td>${log.email}</td>
            <td>${log.deletedCount}</td>
            <td class="status-success">${log.status}</td>
        `;

        tbody.appendChild(row);
    });
}

async function saveAccount(email) {

    const body = {

        email: email,

        enabled:
            document.getElementById(`enabled_${email}`).checked,

        retentionDays:
            parseInt(
                document.getElementById(`retention_${email}`).value
            ),

        action:
            document.getElementById(`action_${email}`).value,

        clearSpamEnabled:
            document.getElementById(`spam_${email}`).checked,

        emptyTrashEnabled:
            document.getElementById(`trash_${email}`).checked
    };

    await fetch(`${apiBase}/accounts/update`, {

        method: "POST",

        headers: {
            "Content-Type":"application/json"
        },

        body: JSON.stringify(body)
    });

    alert("Saved");
}

async function deleteAccount(email) {

    if(!confirm(`Delete ${email}?`))
        return;

    await fetch(`${apiBase}/accounts/delete`, {

        method:"POST",

        headers:{
            "Content-Type":"application/json"
        },

        body:JSON.stringify({
            email:email
        })
    });

    await loadAccounts();
}

function connectGmail() {

    window.location =
        `${apiBase}/google/login`;
}

async function runCleanup() {

    await fetch(
        `${apiBase}/cleanup/run`,
        {
            method:"POST"
        }
    );

    alert("Cleanup started");
}

loadAccounts();
loadLogs();

setInterval(loadLogs, 30000);