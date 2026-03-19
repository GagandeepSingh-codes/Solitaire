const API_URL = "http://127.0.0.1:8000/get-data";

let selectedHelmet = "helmet_1";
let labels = [];
let sirenPlaying = false;

// Initialize Map
const map = L.map('map').setView([28.6139, 77.2090], 13); // Default Delhi
L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
    attribution: '&copy; OpenStreetMap contributors'
}).addTo(map);

let marker = L.marker([28.6139, 77.2090]).addTo(map);

// Charts
function createChart(id, label, color) {
    return new Chart(document.getElementById(id), {
        type: "line",
        data: {
            labels: [],
            datasets: [{
                label: label,
                data: [],
                borderColor: color,
                backgroundColor: color.replace("1)", "0.2)"),
                tension: 0.4
            }]
        },
        options: {
            responsive: true,
            scales: { y: { beginAtZero: true } }
        }
    });
}

const heartChart = createChart("heartChart", "Heart Rate", "rgba(56,189,248,1)");
const coChart = createChart("coChart", "CO Level", "rgba(239,68,68,1)");
const methaneChart = createChart("methaneChart", "Methane Level", "rgba(250,204,21,1)");

// Helmet Switch
document.getElementById("helmetSelect").addEventListener("change", (e) => {
    selectedHelmet = e.target.value;

    heartChart.data.labels = [];
    coChart.data.labels = [];
    methaneChart.data.labels = [];

    heartChart.data.datasets[0].data = [];
    coChart.data.datasets[0].data = [];
    methaneChart.data.datasets[0].data = [];

    heartChart.update();
    coChart.update();
    methaneChart.update();
});

async function fetchData() {

    const workerInfo = document.getElementById("workerInfo");
    const alertBanner = document.getElementById("alertBanner");
    const alertCount = document.getElementById("alertCount");
    const avgHeart = document.getElementById("avgHeart");
    const riskScore = document.getElementById("riskScore");
    const lastUpdated = document.getElementById("lastUpdated");
    const siren = document.getElementById("siren");

    try {
        const response = await fetch(API_URL);
        const data = await response.json();

        const helmets = {
            helmet_1: Object.values(data)[0],
            helmet_2: Object.values(data)[0],
            helmet_3: Object.values(data)[0]
        };

        const helmet = helmets[selectedHelmet];
        if (!helmet) return;

        let status = "safe";
        let alerts = 0;
        let risk = 0;

        if (helmet.fall_detected || helmet.co > 10 || helmet.methane > 7) {
            status = "danger";
            alerts = 1;
            risk = 80;
        }

        workerInfo.innerHTML = `
            <h3>${selectedHelmet.toUpperCase()}</h3>
            <p><strong>Heart Rate:</strong> ${helmet.heart_rate} bpm</p>
            <p><strong>SpO₂:</strong> ${helmet.spo2}%</p>
            <p><strong>CO:</strong> ${helmet.co}</p>
            <p><strong>Methane:</strong> ${helmet.methane}</p>
            <p><strong>Fall Detected:</strong> ${helmet.fall_detected}</p>
            <p><strong>Location:</strong> ${helmet.location}</p>
            <p><strong>Timestamp:</strong> ${helmet.timestamp}</p>
        `;

        // Fake location movement (demo purpose)
        const lat = 28.6139 + (Math.random() - 0.5) * 0.01;
        const lng = 77.2090 + (Math.random() - 0.5) * 0.01;

        marker.setLatLng([lat, lng]);
        map.setView([lat, lng]);

        if (heartChart.data.labels.length >= 20) {
            heartChart.data.labels.shift();
            heartChart.data.datasets[0].data.shift();
            coChart.data.datasets[0].data.shift();
            methaneChart.data.datasets[0].data.shift();
        }

        const now = new Date().toLocaleTimeString();

        heartChart.data.labels.push(now);
        coChart.data.labels.push(now);
        methaneChart.data.labels.push(now);

        heartChart.data.datasets[0].data.push(helmet.heart_rate);
        coChart.data.datasets[0].data.push(helmet.co);
        methaneChart.data.datasets[0].data.push(helmet.methane);

        avgHeart.textContent = helmet.heart_rate;
        alertCount.textContent = alerts;
        riskScore.textContent = risk + "%";
        lastUpdated.textContent = now;

        if (alerts > 0) {
            alertBanner.style.display = "block";
            if (!sirenPlaying) {
                siren.loop = true;
                siren.play().catch(()=>{});
                sirenPlaying = true;
            }
        } else {
            alertBanner.style.display = "none";
            siren.pause();
            siren.currentTime = 0;
            sirenPlaying = false;
        }

        heartChart.update();
        coChart.update();
        methaneChart.update();

    } catch (error) {
        document.getElementById("systemStatus").className = "status offline";
        document.getElementById("systemStatus").innerText = "● System Offline";
    }
}

setInterval(fetchData, 2000);
fetchData();