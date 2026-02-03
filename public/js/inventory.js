(() => {
    const state = {
        items: [],
    };

    const csrfToken = document
        .querySelector('meta[name="csrf-token"]')
        .getAttribute('content');
    const form = document.getElementById('inventory-form');
    const tableBody = document.querySelector('#inventory-table tbody');
    const sumTotal = document.getElementById('sum-total');
    const statusMessage = document.getElementById('status-message');

    const currencyFormatter = new Intl.NumberFormat('en-US', {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
    });

    function setStatus(message, tone = 'muted') {
        statusMessage.textContent = message;
        statusMessage.className = `small text-${tone}`;
    }

    function formatCurrency(value) {
        return `$${currencyFormatter.format(value)}`;
    }

    function formatDatetime(value) {
        const date = new Date(value);
        if (Number.isNaN(date.getTime())) {
            return value;
        }
        return date.toLocaleString();
    }

    function buildRow(item) {
        const totalValue = item.quantity_in_stock * item.price_per_item;
        const row = document.createElement('tr');
        row.dataset.id = item.id;

        const name = document.createElement('td');
        name.textContent = item.product_name;

        const quantity = document.createElement('td');
        quantity.textContent = item.quantity_in_stock;

        const price = document.createElement('td');
        price.textContent = formatCurrency(item.price_per_item);

        const datetime = document.createElement('td');
        datetime.textContent = formatDatetime(item.submitted_at);

        const total = document.createElement('td');
        total.textContent = formatCurrency(totalValue);

        const action = document.createElement('td');
        action.className = 'text-end';
        const editBtn = document.createElement('button');
        editBtn.type = 'button';
        editBtn.className = 'btn btn-sm btn-outline-secondary';
        editBtn.dataset.action = 'edit';
        editBtn.setAttribute('aria-label', 'Edit');
        editBtn.title = 'Edit';
        editBtn.innerHTML = '<i class="fa-solid fa-pen"></i><span class="visually-hidden">Edit</span>';
        const delBtn = document.createElement('button');
        delBtn.type = 'button';
        delBtn.className = 'btn btn-sm btn-outline-danger ms-2';
        delBtn.dataset.action = 'delete';
        delBtn.setAttribute('aria-label', 'Delete');
        delBtn.title = 'Delete';
        delBtn.innerHTML = '<i class="fa-solid fa-trash"></i><span class="visually-hidden">Delete</span>';
        action.append(editBtn, delBtn);

        row.append(
            name,
            quantity,
            price,
            datetime,
            total,
            action
        );

        return row;
    }

    function buildEditRow(item) {
        const row = document.createElement('tr');
        row.dataset.id = item.id;
        row.classList.add('table-warning');

        const name = document.createElement('td');
        const nameInput = document.createElement('input');
        nameInput.className = 'form-control form-control-sm';
        nameInput.name = 'product_name';
        nameInput.value = item.product_name;
        name.appendChild(nameInput);

        const quantity = document.createElement('td');
        const quantityInput = document.createElement('input');
        quantityInput.className = 'form-control form-control-sm';
        quantityInput.type = 'number';
        quantityInput.min = '0';
        quantityInput.step = '1';
        quantityInput.name = 'quantity_in_stock';
        quantityInput.value = item.quantity_in_stock;
        quantity.appendChild(quantityInput);

        const price = document.createElement('td');
        const priceInput = document.createElement('input');
        priceInput.className = 'form-control form-control-sm';
        priceInput.type = 'number';
        priceInput.min = '0';
        priceInput.step = '0.01';
        priceInput.name = 'price_per_item';
        priceInput.value = item.price_per_item;
        price.appendChild(priceInput);

        const datetime = document.createElement('td');
        datetime.textContent = formatDatetime(item.submitted_at);

        const total = document.createElement('td');
        total.textContent = formatCurrency(item.quantity_in_stock * item.price_per_item);

        const action = document.createElement('td');
        action.className = 'text-end';
        const saveBtn = document.createElement('button');
        saveBtn.type = 'button';
        saveBtn.className = 'btn btn-sm btn-success';
        saveBtn.dataset.action = 'save';
        saveBtn.setAttribute('aria-label', 'Save');
        saveBtn.title = 'Save';
        saveBtn.innerHTML = '<i class="fa-solid fa-floppy-disk"></i><span class="visually-hidden">Save</span>';
        const cancelBtn = document.createElement('button');
        cancelBtn.type = 'button';
        cancelBtn.className = 'btn btn-sm btn-outline-secondary ms-2';
        cancelBtn.dataset.action = 'cancel';
        cancelBtn.setAttribute('aria-label', 'Cancel');
        cancelBtn.title = 'Cancel';
        cancelBtn.innerHTML = '<i class="fa-solid fa-xmark"></i><span class="visually-hidden">Cancel</span>';
        action.append(saveBtn, cancelBtn);

        row.append(
            name,
            quantity,
            price,
            datetime,
            total,
            action
        );

        return row;
    }

    function renderTable(items) {
        tableBody.innerHTML = '';

        if (!items.length) {
            const row = document.createElement('tr');
            row.innerHTML = `
                <td colspan="6" class="text-center text-muted py-4">
                    No inventory entries yet. Add the first item above.
                </td>
            `;
            tableBody.appendChild(row);
            sumTotal.textContent = formatCurrency(0);
            return;
        }

        let Tot = 0;
        items.forEach((item) => {
            Tot += item.quantity_in_stock * item.price_per_item;
            tableBody.appendChild(buildRow(item));
        });

        sumTotal.textContent = formatCurrency(Tot);
    }

    async function fetchItems() {
        const response = await fetch('/inventory/items', {
            headers: { 'Accept': 'application/json' },
        });

        if (!response.ok) {
            throw new Error('Failed to fetch inventory data.');
        }

        const data = await response.json();
        state.items = Array.isArray(data.items) ? data.items : [];
        renderTable(state.items);
    }

    async function createItem(payload) {
        const response = await fetch('/inventory/items', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Accept': 'application/json',
                'X-CSRF-TOKEN': csrfToken,
            },
            body: JSON.stringify(payload),
        });

        if (!response.ok) {
            const error = await response.json();
            throw new Error(error.message || 'Unable to save inventory item.');
        }

        const data = await response.json();
        state.items.unshift(data.item);
        renderTable(state.items);
    }

    async function updateItem(id, payload) {
        const response = await fetch(`/inventory/items/${id}`, {
            method: 'PUT',
            headers: {
                'Content-Type': 'application/json',
                'Accept': 'application/json',
                'X-CSRF-TOKEN': csrfToken,
            },
            body: JSON.stringify(payload),
        });

        if (!response.ok) {
            const error = await response.json();
            throw new Error(error.message || 'Unable to update inventory item.');
        }

        const data = await response.json();
        state.items = state.items.map((item) =>
            item.id === id ? data.item : item
        );
        renderTable(state.items);
    }

    async function deleteItem(id) {
        const response = await fetch(`/inventory/items/${id}`, {
            method: 'DELETE',
            headers: {
                'Accept': 'application/json',
                'X-CSRF-TOKEN': csrfToken,
            },
        });

        if (!response.ok) {
            const error = await response.json();
            throw new Error(error.message || 'Unable to delete inventory item.');
        }

        await response.json();
        state.items = state.items.filter((item) => item.id !== id);
        renderTable(state.items);
    }

    form.addEventListener('submit', async (event) => {
        event.preventDefault();
        setStatus('Saving...', 'muted');

        const payload = {
            product_name: form.product_name.value.trim(),
            quantity_in_stock: Number(form.quantity_in_stock.value),
            price_per_item: Number(form.price_per_item.value),
        };

        try {
            await createItem(payload);
            form.reset();
            setStatus('Saved! Add another item when ready.', 'success');
        } catch (error) {
            setStatus(error.message, 'danger');
        }
    });

    tableBody.addEventListener('click', (event) => {
        const button = event.target.closest('button[data-action]');
        if (!button) return;

        const action = button.dataset.action;
        const row = button.closest('tr');
        const id = row?.dataset.id;
        if (!id) return;

        const item = state.items.find((entry) => entry.id === id);
        if (!item) return;

        if (action === 'edit') {
            row.replaceWith(buildEditRow(item));
        }

        if (action === 'cancel') {
            row.replaceWith(buildRow(item));
        }

        if (action === 'save') {
            const updatedPayload = {
                product_name: row.querySelector('[name="product_name"]').value.trim(),
                quantity_in_stock: Number(row.querySelector('[name="quantity_in_stock"]').value),
                price_per_item: Number(row.querySelector('[name="price_per_item"]').value),
            };

            setStatus('Updating...', 'muted');
            updateItem(id, updatedPayload)
                .then(() => setStatus('Update saved.', 'success'))
                .catch((error) => setStatus(error.message, 'danger'));
        }

        if (action === 'delete') {
            if (!window.confirm('Delete this inventory item?')) {
                return;
            }

            setStatus('Deleting...', 'muted');
            deleteItem(id)
                .then(() => setStatus('Item deleted.', 'success'))
                .catch((error) => setStatus(error.message, 'danger'));
        }
    });

    fetchItems().catch((error) => {
        setStatus(error.message, 'danger');
    });
})();
