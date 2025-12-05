// renderer.js – працює в браузерному середовищі Electron
// window.api визначено в preload.ts

const tablesDiv = document.getElementById("tables");
const newTableNameInput = document.getElementById("newTableName");
const createTableBtn = document.getElementById("createTableBtn");

const currentTableTitle = document.getElementById("currentTableTitle");
const recordsDiv = document.getElementById("records");

const recordForm = document.getElementById("recordForm");
const addRecordBtn = document.getElementById("addRecordBtn");

const filterSection = document.getElementById("filterSection");
const filterFieldNameInput = document.getElementById("filterFieldName");
const filterOperatorInput = document.getElementById("filterOperator");
const filterValueInput = document.getElementById("filterValue");
const filterBtn = document.getElementById("filterBtn");
const resetFilterBtn = document.getElementById("resetFilterBtn");

const sortSection = document.getElementById("sortSection");
const sortFieldNameInput = document.getElementById("sortFieldName");
const sortDirectionSelect = document.getElementById("sortDirection");
const sortBtn = document.getElementById("sortBtn");

let currentTable = null;

async function refreshTables() {
    const tables = await window.api.listTables();
    tablesDiv.innerHTML = "";
    tables.forEach(name => {
        const div = document.createElement("div");
        div.textContent = name;
        div.className = "table-item";
        div.onclick = () => selectTable(name);
        tablesDiv.appendChild(div);
    });
}

async function selectTable(name) {
    currentTable = name;
    currentTableTitle.textContent = `Таблиця: ${name}`;
    recordForm.style.display = "block";
    filterSection.style.display = "block";
    sortSection.style.display = "block";
    await loadRecords();
}

async function loadRecords() {
    if (!currentTable) return;
    const records = await window.api.getRecords(currentTable);
    renderRecords(records);
}

function renderRecords(records) {
    if (!records || records.length === 0) {
        recordsDiv.innerHTML = "<p>Записів поки немає.</p>";
        return;
    }

    const keys = Object.keys(records[0].data);

    let html = "<table><thead><tr>";
    html += "<th>ID</th>";
    keys.forEach(k => { html += `<th>${k}</th>`; });
    html += "</tr></thead><tbody>";

    records.forEach(r => {
        html += "<tr>";
        html += `<td>${r.id}</td>`;
        keys.forEach(k => {
            html += `<td>${r.data[k]}</td>`;
        });
        html += "</tr>";
    });

    html += "</tbody></table>";
    recordsDiv.innerHTML = html;
}

// створення таблиці (демо – фіксовані поля)
createTableBtn.onclick = async () => {
    const name = newTableNameInput.value.trim();
    if (!name) return alert("Введіть назву таблиці");
    try {
        await window.api.createTable(name, [
            { name: "id", type: "integer", isRequired: true },
            { name: "name", type: "string", isRequired: true },
            { name: "email", type: "email", isRequired: false },
        ]);
    newTableNameInput.value = "";
    await refreshTables();
    } catch (e) {
        alert(e.message || e);
    }
};

// додавання запису
addRecordBtn.onclick = async () => {
    if (!currentTable) return;
    const idVal = document.getElementById("field_id").value;
    const nameVal = document.getElementById("field_name").value;
    const emailVal = document.getElementById("field_email").value;

    try {
        await window.api.addRecord(currentTable, {
            id: Number(idVal),
            name: nameVal,
            email: emailVal,
        });
        document.getElementById("field_id").value = "";
        document.getElementById("field_name").value = "";
        document.getElementById("field_email").value = "";
        await loadRecords();
    } catch (e) {
        alert(e.message || e);
    }
};

// фільтрація
filterBtn.onclick = async () => {
    if (!currentTable) return;
    const fieldName = filterFieldNameInput.value.trim();
    const operator = filterOperatorInput.value.trim() || "=";
    const value = filterValueInput.value;

    if (!fieldName) return alert("Введіть поле для фільтрації");
    try {
        const records = await window.api.filterTable(currentTable, fieldName, operator, value);
        renderRecords(records);
    } catch (e) {
        alert(e.message || e);
    }
};

resetFilterBtn.onclick = async () => {
    filterFieldNameInput.value = "";
    filterOperatorInput.value = "";
    filterValueInput.value = "";
    await loadRecords();
};

// сортування
sortBtn.onclick = async () => {
    if (!currentTable) return;
    const fieldName = sortFieldNameInput.value.trim();
    if (!fieldName) return alert("Введіть поле для сортування");
    const asc = sortDirectionSelect.value === "asc";
    try {
        await window.api.sortTable(currentTable, fieldName, asc);
        await loadRecords();
    } catch (e) {
        alert(e.message || e);
    }
};

document.getElementById("saveDbBtn").onclick = async () => {
  const result = await window.api.saveDatabase();
  if (result.success) {
    alert("База даних успішно збережена у файл:\n" + result.file);
  }
};

document.getElementById("loadDbBtn").onclick = async () => {
  const result = await window.api.loadDatabase();
  if (result.success) {
    alert("Базу даних успішно завантажено:\n" + result.file);
    await refreshTables();
    recordsDiv.innerHTML = "";
    currentTableTitle.textContent = "Таблиця не вибрана";
  }
};

// початкове завантаження
refreshTables();
