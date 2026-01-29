const API_URL = "http://localhost:5000/api/pharmacy";
const token = localStorage.getItem("token");

document.addEventListener("DOMContentLoaded", () => {
    if (!token) window.location.href = "login.html";

    loadLocations();
    loadDashboard();

    // Handle Profile Update
    document.getElementById("profile-form").addEventListener("submit", updateProfile);
    
    // Handle Add Medicine
    document.getElementById("add-med-form").addEventListener("submit", addMedicine);

    // Logout
    document.getElementById("logout-btn").onclick = () => {
        localStorage.clear();
        window.location.href = "login.html";
    };
});

// 1. Load Districts and Towns
async function loadLocations() {
    const res = await fetch(`${API_URL}/locations`);
    const locations = await res.json();
    
    const districtSelect = document.getElementById("district-select");
    const townSelect = document.getElementById("town-select");

    const districts = [...new Set(locations.map(l => l.district))];
    districtSelect.innerHTML += districts.map(d => `<option value="${d}">${d}</option>`).join("");

    districtSelect.onchange = () => {
        const filtered = locations.filter(l => l.district === districtSelect.value);
        townSelect.innerHTML = '<option value="">Select Town</option>' + 
            filtered.map(t => `<option value="${t.id}">${t.town}</option>`).join("");
    };
}

// 2. Load Dashboard Data
async function loadDashboard() {
    const res = await fetch(`${API_URL}/dashboard-data`, {
        headers: { "Authorization": `Bearer ${token}` }
    });
    const data = await res.json();

    if (data) {
        document.getElementById("welcome-text").innerText = `Welcome, ${data.name}`;
        document.getElementById("profile-name").value = data.name || "";
        document.getElementById("profile-phone").value = data.phone || "";
        
        // Load Medicine List (Assuming your backend returns an array or you call a separate route)
        fetchMedicines();
    }
}

// 3. Update Profile (Saves to the new Pharmacies table)
async function updateProfile(e) {
    e.preventDefault();
    const profileData = {
        name: document.getElementById("profile-name").value,
        location_id: document.getElementById("town-select").value
    };

    const res = await fetch(`${API_URL}/update-profile`, {
        method: "POST",
        headers: { 
            "Content-Type": "application/json",
            "Authorization": `Bearer ${token}`
        },
        body: JSON.stringify(profileData)
    });
    if (res.ok) alert("Profile updated!");
}