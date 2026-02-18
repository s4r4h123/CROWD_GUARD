const BASE_URL = "http://localhost:3000";

/* ================= LOGIN ================= */

async function login() {
    const email = document.getElementById("email").value;
    const password = document.getElementById("password").value;

    const response = await fetch(BASE_URL + "/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password })
    });

    const data = await response.json();

    if (data.token) {
        localStorage.setItem("token", data.token);

        if (data.role === "admin") {
            window.location.href = "admin.html";
        } else {
            window.location.href = "authority.html";
        }
    } else {
        alert("Login failed");
    }
}

/* ================= LOGOUT ================= */

function logout() {
    localStorage.removeItem("token");
    window.location.href = "login.html";
}

/* ================= SECTION SWITCHING ================= */

function showSection(sectionId) {
    document.querySelectorAll(".section").forEach(sec => {
        sec.classList.add("hidden");
    });

    document.getElementById(sectionId).classList.remove("hidden");

    // Load data when section opens
    if (sectionId === "dashboard") loadDashboard();
    if (sectionId === "crowd") loadCrowdView();
    if (sectionId === "sensor") loadSensorList();
    if (sectionId === "threshold") loadThresholds();
}

/* ================= DASHBOARD ================= */

async function loadDashboard() {
    const res = await fetch(BASE_URL + "/api/sensors");
    const sensors = await res.json();

    document.getElementById("totalNodes").innerText = sensors.length;

    const activeNodes = sensors.filter(s => s.currentCount > 0);
    document.getElementById("activeNodes").innerText = activeNodes.length;

    const table = document.getElementById("nodeTable");
    table.innerHTML = "";

    sensors.forEach(sensor => {
        table.innerHTML += `
            <tr>
                <td>${sensor._id}</td>
                <td>${sensor.location}</td>
                <td>${sensor.currentCount > 0 ? "Active" : "Idle"}</td>
            </tr>
        `;
    });
}

/* ================= CROWD VIEW ================= */

async function loadCrowdView() {
    const res = await fetch(BASE_URL + "/api/sensors");
    const sensors = await res.json();

    const container = document.getElementById("crowdCards");
    container.innerHTML = "";

    sensors.forEach(sensor => {

        let status = "Normal";
        if (sensor.currentCount > sensor.threshold) {
            status = "Overcrowded";
        }

        container.innerHTML += `
            <div class="card">
                <h3>${sensor.location}</h3>
                <p>Crowd Count: ${sensor.currentCount}</p>
                <p>Status: ${status}</p>
            </div>
        `;
    });
}

/* ================= SENSOR MANAGEMENT ================= */

async function loadSensorList() {
    const res = await fetch(BASE_URL + "/api/sensors");
    const sensors = await res.json();

    const list = document.getElementById("sensorList");
    list.innerHTML = "";

    sensors.forEach(sensor => {
        list.innerHTML += `
            <div class="card">
                ${sensor.name} - ${sensor.location}
                <button onclick="deleteSensor('${sensor._id}')">Delete</button>
            </div>
        `;
    });
}

async function addSensor() {
    const name = document.getElementById("sensorName").value;
    const location = document.getElementById("sensorLocation").value;
    const threshold = document.getElementById("sensorThreshold").value;

    await fetch(BASE_URL + "/api/sensors", {
        method: "POST",
        headers: {
            "Content-Type": "application/json"
        },
        body: JSON.stringify({ name, location, threshold })
    });

    loadSensorList();
    loadDashboard();
}

async function deleteSensor(id) {
    await fetch(BASE_URL + "/api/sensors/" + id, {
        method: "DELETE"
    });

    loadSensorList();
    loadDashboard();
}

/* ================= THRESHOLD CONFIG ================= */

async function loadThresholds() {
    const res = await fetch(BASE_URL + "/api/sensors");
    const sensors = await res.json();

    const container = document.getElementById("thresholdList");
    container.innerHTML = "";

    sensors.forEach(sensor => {
        container.innerHTML += `
            <div class="card">
                ${sensor.location} <br>
                Current Threshold: ${sensor.threshold}
                <input type="number" id="th-${sensor._id}" placeholder="New Threshold">
                <button onclick="updateThreshold('${sensor._id}')">Update</button>
            </div>
        `;
    });
}

async function updateThreshold(id) {
    const newThreshold = document.getElementById("th-" + id).value;

    await fetch(BASE_URL + "/api/sensors/" + id, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ threshold: newThreshold })
    });

    loadThresholds();
}

/* ================= REPORTS ================= */

async function loadCrowdReport() {
    const res = await fetch(BASE_URL + "/api/sensors");
    const sensors = await res.json();

    const container = document.getElementById("reportData");
    container.innerHTML = "<h3>Crowd Data Report</h3>";

    sensors.forEach(sensor => {
        container.innerHTML += `
            <div>
                ${sensor.location} - Crowd: ${sensor.currentCount}
            </div>
        `;
    });
}

async function loadAlertReport() {
    const res = await fetch(BASE_URL + "/api/alerts");
    const alerts = await res.json();

    const container = document.getElementById("reportData");
    container.innerHTML = "<h3>Alert Report</h3>";

    alerts.forEach(alert => {
        container.innerHTML += `
            <div>
                ${alert.location} - Crowd: ${alert.crowdCount} - Status: ${alert.status}
            </div>
        `;
    });
}
function showSection(sectionId, element) {
    // Hide all sections
    document.querySelectorAll('.section').forEach(sec => {
        sec.classList.add('hidden');
    });

    // Show selected section
    document.getElementById(sectionId).classList.remove('hidden');

    // Active menu highlight
    document.querySelectorAll('.sidebar li').forEach(li => {
        li.classList.remove('active');
    });
    element.classList.add('active');
}

function logout() {
    alert("Logged out successfully");
}