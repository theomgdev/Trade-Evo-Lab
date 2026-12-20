'use strict';

const columns = ['Period','Open','High','Low','Close'];
const tableHead = document.querySelector('thead tr');
const tableBody = document.querySelector('tbody');
const search = document.querySelector('input[type=search]');
const rows = sample.map(([id,...prices]) => [id+1,...prices]);
let sortKey = 0;
let order = 1;

function renderTable() {
    tableBody.replaceChildren();
    const sorted = rows.filter(row=>row.some(v=>String(v).includes(search.value.trim())))
        .sort((a,b)=>order*(a[sortKey]-b[sortKey]));
    document.getElementById('empty').hidden = sorted.length !== 0;
    for (const [period,...prices] of sorted) {
        const row = tableBody.insertRow();
        const button = row.insertCell().appendChild(document.createElement('button'));
        button.textContent = period;
        button.setAttribute('aria-label','Show period '+period);
        button.onclick = () => chart.select(period-1,true);
        for (const price of prices) row.insertCell().textContent = price;
    }
    Array.from(tableHead.cells).forEach((cell,i) => {
        cell.setAttribute('aria-sort', i===sortKey ? (order===1?'ascending':'descending') : 'none');
        cell.firstChild.textContent = columns[i]+(i===sortKey ? (order===1?' ↑':' ↓') : '');
    });
}

columns.forEach((label,i) => {
    const cell = tableHead.appendChild(document.createElement('th'));
    const button = cell.appendChild(document.createElement('button'));
    button.onclick = () => {
        order = sortKey===i ? -order : 1;
        sortKey = i;
        renderTable();
    };
});
search.oninput = renderTable;
document.getElementById('csv').onclick = () => {
    const file = new Blob([[columns,...rows].map(row=>row.join(',')).join('\n')],{type:'text/csv'});
    const link = document.createElement('a');
    link.href = URL.createObjectURL(file);
    link.download = 'trade-evo-sample.csv';
    link.click();
    setTimeout(()=>URL.revokeObjectURL(link.href),1000);
};
renderTable();
if (location.hash==='#sample') document.getElementById('sample').open = true;
document.querySelector('a[href="#sample"]').onclick = () => { document.getElementById('sample').open = true; };
