document.addEventListener('DOMContentLoaded', () => {
    const tripForm = document.getElementById('tripForm');
    const tripsContainer = document.getElementById('tripsContainer');
    const tripCountEl = document.getElementById('trip-count');
    const totalBudgetEl = document.getElementById('total-budget-sum');

    let tripCount = 0;
    let totalBudget = 0;

    tripForm.addEventListener('submit', (e) => {
        e.preventDefault(); // FIX: Stops the page from refreshing!

        const dest = document.getElementById('dest-input').value;
        const date = document.getElementById('date-input').value;
        const budget = parseFloat(document.getElementById('budget-input').value) || 0;

        // Logic to create card and update stats goes here...
        const card = document.createElement('div');
        card.className = 'trip-card';
        card.innerHTML = `<h3>${dest}</h3><p>${date}</p><p>$${budget}</p>`;
        tripsContainer.appendChild(card);

        // Update Budget Summary (FR10)
        tripCount++;
        totalBudget += budget;
        tripCountEl.innerText = tripCount;
        totalBudgetEl.innerText = totalBudget.toLocaleString();

        tripForm.reset();
    });
});