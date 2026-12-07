const form = document.getElementById('ref-form');
const list = document.getElementById('ref-list');

// Cargar referencias desde el servidor (incluyendo el botón Read PDF)
async function loadReferences() {
    const res = await fetch('/api/references');
    const data = await res.json();
    list.innerHTML = data.map(ref => `
        <div class="card">
            <div>
                <strong>${ref.title}</strong> - ${ref.author} (${ref.year})
            </div>
            <div style="display: flex; gap: 8px;">
                ${ref.pdf_url ? `<a href="${ref.pdf_url}" target="_blank" style="background: #10b981; color: white; padding: 8px 14px; border-radius: 6px; text-decoration: none; font-size: 0.85rem; font-weight: bold;">Read PDF</a>` : ''}
                <button class="delete-btn" onclick="deleteReference(${ref.id})">Delete</button>
            </div>
        </div>
    `).join('');
}

// Enviar nueva referencia
form.addEventListener('submit', async (e) => {
    e.preventDefault();
    const title = document.getElementById('title').value;
    const author = document.getElementById('author').value;
    const year = document.getElementById('year').value;

    await fetch('/api/references', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ title, author, year })
    });

    form.reset();
    loadReferences();
});

// Borrar referencia
async function deleteReference(id) {
    await fetch(`/api/references/${id}`, { method: 'DELETE' });
    loadReferences();
}

loadReferences();