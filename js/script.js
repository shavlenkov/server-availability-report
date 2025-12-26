const mockServerData = [
    {
        id: 1,
        name: "prod-app-01",
        ip: "192.168.1.10",
        status: "up",
        uptime: 99.99,
        cpu: 45,
        ram: 60,
        disk: 50,
        lastSeen: "Just now",
        os: "Ubuntu Server 22.04 LTS",
        location: "GB"
    },
    {
        id: 2,
        name: "prod-app-02",
        ip: "192.168.1.11",
        status: "up",
        uptime: 99.95,
        cpu: 52,
        ram: 65,
        disk: 80,
        lastSeen: "Just now",
        os: "Debian 12",
        location: "FR"
    },
    {
        id: 3,
        name: "prod-db-01",
        ip: "192.168.1.20",
        status: "up",
        uptime: 100.00,
        cpu: 25,
        ram: 80,
        disk: 72,
        lastSeen: "Just now",
        os: "Debian 12",
        location: "US"
    },
    {
        id: 4,
        name: "prod-db-02",
        ip: "192.168.1.21",
        status: "up",
        uptime: 98.50,
        cpu: 50,
        ram: 70,
        disk: 70,
        lastSeen: "Just now",
        os: "Windows Server 2019",
        location: "DE"
    },
    {
        id: 5,
        name: "prod-cache-01",
        ip: "10.0.0.5",
        status: "up",
        uptime: 95.20,
        cpu: 10,
        ram: 20,
        disk: 64,
        lastSeen: "Just now",
        os: "Windows Server 2022",
        location: "CA"
    },
    {
        id: 6,
        name: "prod-cache-02",
        ip: "10.0.0.12",
        status: "down",
        uptime: 99.10,
        cpu: null,
        ram: null,
        disk: null,
        lastSeen: "0 minutes ago",
        os: "Debian 11",
        location: "US"
    },
    {
        id: 7,
        name: "prod-monitor-01",
        ip: "192.168.5.55",
        status: "up",
        uptime: 92.00,
        cpu: 50,
        ram: 70,
        disk: 65,
        lastSeen: "Just now",
        os: "Ubuntu Server 20.04 LTS",
        location: "GB"
    },
    {
        id: 8,
        name: "prod-backup-01",
        ip: "192.168.1.100",
        status: "up",
        uptime: 99.99,
        cpu: 15,
        ram: 30,
        disk: 67,
        lastSeen: "Just now",
        os: "CentOS 8",
        location: "NL"
    }
];

let searchText = "";

function getStatusBadge(status) {
    return `<span class="badge badge--status-${status}">${status}</span>`;
}

function getResourceBar(percentage) {
    let levelModifier = '';

    if (percentage > 90) {
        levelModifier = 'progress-bar__fill--level-high';
    } else if (percentage > 70) {
        levelModifier = 'progress-bar__fill--level-med';
    }

    return `
            <div class="progress-bar">
                <div class="progress-bar__label">${percentage}%</div>
                <div class="progress-bar__track">
                    <div class="progress-bar__fill ${levelModifier}" style="width: ${percentage}%"></div>
                </div>
            </div>
        `;
}

function getUptimeClass(uptime) {
    if (uptime < 99.0) {
        return 'text-danger';
    }

    if (uptime < 99.9) {
        return 'text-warning';
    }

    return 'text-success';
}

function getRandomPercentage(min = 0, max = 100) {
    return Math.floor(Math.random() * (max - min + 1)) + min;
}

function updateServerStats() {
    mockServerData.forEach(server => {
        if (server.status === 'up' || server.status === 'maintenance') {
            server.cpu = getRandomPercentage(0, 100);
            server.ram = getRandomPercentage(0, 100);
            server.lastSeen = "Just now";

            const fluctuation = (Math.random() * 0.1 - 0.05);

            server.uptime = Math.min(100, Math.max(90, +(server.uptime + fluctuation).toFixed(2)));
        } else {
            server.cpu = null;
            server.ram = null;

            if (!server.downSince) {
                server.downSince = new Date();
            }

            const minutesDown = Math.floor((Date.now() - server.downSince) / 60000);

            server.lastSeen = `${minutesDown} minutes ago`;
        }
    });
}

function updateTime() {
    document.getElementById('lastUpdateTimestamp').textContent = `Last updated: ${new Date().toLocaleTimeString()}`;
}

setInterval(() => {
    updateTime();
    updateSummaryCards(mockServerData);
    updateServerStats();
    renderTable(mockServerData);
}, 1000);

function updateSummaryCards(data) {
    const total = data.length;
    const down = data.filter(s => s.status === 'down').length;
    const healthy = data.filter(s => s.status === 'up').length;
    const avgUptime = (data.reduce((acc, curr) => acc + curr.uptime, 0) / total).toFixed(2);

    document.getElementById('totalServersCount').textContent = total;
    document.getElementById('healthyServersCount').textContent = healthy;
    document.getElementById('downServersCount').textContent = down;
    document.getElementById('avgAvailability').textContent = avgUptime + '%';
    document.getElementById('lastUpdateTimestamp').textContent = `Last updated: ${new Date().toLocaleTimeString()}`;
}

function renderTable(data) {
    const tableBody = document.getElementById('serverTableBody');

    tableBody.innerHTML = '';

    if (data.length === 0) {
        tableBody.innerHTML = `<tr><td colspan="7" class="server-table__cell" style="text-align:center;">No servers found</td></tr>`;

        return;
    }

    data.filter(s => s.name.toLowerCase().includes(searchText) || s.ip.includes(searchText)).forEach(server => {
        const row = document.createElement('tr');

        row.className = 'server-table__row';
        row.innerHTML = `
                <td class="server-table__cell server-table__cell--important">${server.name}</td>
                <td class="server-table__cell"><code>${server.ip}</code></td>
                <td class="server-table__cell">${getStatusBadge(server.status)}</td>
                <td class="server-table__cell"><span class="${getUptimeClass(server.uptime)}">${server.uptime}%</span></td>
                ${server.cpu != null ? 
                    `<td class="server-table__cell">${getResourceBar(server.cpu)}</td>` : `<td class="server-table__cell">N/A</td>`}
                ${server.ram != null ? 
                    `<td class="server-table__cell">${getResourceBar(server.ram)}</td>` : `<td class="server-table__cell">N/A</td>`}
                ${server.disk!= null ? 
                    `<td class="server-table__cell">${getResourceBar(server.disk)}</td>` : `<td class="server-table__cell">N/A</td>`}
                <td class="server-table__cell">${server.os}</td>
                <td class="server-table__cell">${server.location}</td>
                <td class="server-table__cell">${server.lastSeen}</td>
            `;

        tableBody.appendChild(row);
    });
}

document.getElementById('searchInput').addEventListener('input', (e) => {
    searchText = e.target.value.toLowerCase();

    renderTable(mockServerData);
});

window.addEventListener('DOMContentLoaded', () => {
    updateSummaryCards(mockServerData);
    renderTable(mockServerData);
});