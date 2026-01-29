document.getElementById("search-btn").onclick = async () => {
    const medicine = document.getElementById("search-medicine").value;
    const district = document.getElementById("search-district").value;
    const town = document.getElementById("search-town").value;

    const query = new URLSearchParams({ medicine, district, town }).toString();
    const res = await fetch(`http://localhost:5000/api/search?${query}`);
    const results = await res.json();

    const resultsArea = document.getElementById("results-area");
    
    if (results.length === 0) {
        resultsArea.innerHTML = "<p style='color: red;'>No pharmacies found with this medicine in the selected area.</p>";
        return;
    }

    resultsArea.innerHTML = results.map(item => `
        <div class="result-card" style="border: 1px solid #ddd; padding: 15px; margin-bottom: 10px; background: white;">
            <h4>${item.pharmacy_name}</h4>
            <p><strong>Medicine:</strong> ${item.medicine_name}</p>
            <p><strong>Availability:</strong> ${item.quantity} units in stock</p>
            <p><strong>Location:</strong> ${item.town}, ${item.district}</p>
            <p><strong>Contact:</strong> ${item.phone}</p>
            <a href="tel:${item.phone}" class="btn-save" style="display:inline-block; text-decoration:none; padding: 5px 10px;">Call Pharmacy</a>
        </div>
    `).join("");
};