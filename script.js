let map = L.map('map').setView([44.0165, 20.9114], 7);
L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png').addTo(map);

let markers = [];
let devMode = false;

function openModal(id) {
    document.getElementById(id).style.display = "flex";
}
function closeModal(id) {
    document.getElementById(id).style.display = "none";
}

// Login/Register
function register() {
    let user = document.getElementById("registerUser").value;
    let pass = document.getElementById("registerPass").value;
    if (!user || !pass) return alert("Unesi sve podatke");
    let accounts = JSON.parse(localStorage.getItem("accounts")) || [];
    if (accounts.find(a => a.user === user)) return alert("Nalog već postoji");
    accounts.push({user, pass});
    localStorage.setItem("accounts", JSON.stringify(accounts));
    alert("Nalog kreiran");
    closeModal("registerModal");
}

function login() {
    let user = document.getElementById("loginUser").value;
    let pass = document.getElementById("loginPass").value;
    let accounts = JSON.parse(localStorage.getItem("accounts")) || [];
    if (accounts.find(a => a.user === user && a.pass === pass)) {
        alert("Uspešno logovanje");
        document.getElementById("logoutBtn").style.display = "inline-block";
        closeModal("loginModal");
    } else {
        alert("Pogrešni podaci");
    }
}

function logout() {
    alert("Odjavljen");
    document.getElementById("logoutBtn").style.display = "none";
}

// Dev Mode
function checkDevPass() {
    let pass = document.getElementById("devPass").value;
    if (pass === "balanka2021") {
        devMode = true;
        refreshAccounts();
        document.getElementById("liveEditor").value = document.body.innerHTML;
        openModal("devPanel");
        closeModal("devLoginModal");
    } else {
        alert("Pogrešna lozinka");
    }
}

function refreshAccounts() {
    let accounts = JSON.parse(localStorage.getItem("accounts")) || [];
    let list = document.getElementById("accountList");
    list.innerHTML = "";
    accounts.forEach((a, i) => {
        let li = document.createElement("li");
        li.textContent = a.user;
        let btn = document.createElement("button");
        btn.textContent = "Obriši";
        btn.onclick = () => {
            accounts.splice(i,1);
            localStorage.setItem("accounts", JSON.stringify(accounts));
            refreshAccounts();
        };
        li.appendChild(btn);
        list.appendChild(li);
    });
}

// Mapa i KML
function loadKML() {
    omnivore.kml('balanka.kml').on('ready', function() {
        map.fitBounds(this.getBounds());
    }).addTo(map);
}

function enableMarkerAdd() {
    map.on('click', function(e) {
        let m = L.marker(e.latlng).addTo(map);
        markers.push(m);
    });
}

function clearMarkers() {
    markers.forEach(m => map.removeLayer(m));
    markers = [];
}

function exportKML() {
    let kml = '<?xml version="1.0" encoding="UTF-8"?>\n<kml xmlns="http://www.opengis.net/kml/2.2">\n<Document>\n';
    markers.forEach(m => {
        let latlng = m.getLatLng();
        kml += `<Placemark><Point><coordinates>${latlng.lng},${latlng.lat},0</coordinates></Point></Placemark>\n`;
    });
    kml += '</Document>\n</kml>';
    let blob = new Blob([kml], {type: 'application/vnd.google-earth.kml+xml'});
    let url = URL.createObjectURL(blob);
    let a = document.createElement('a');
    a.href = url;
    a.download = 'map.kml';
    a.click();
}

// Live HTML Edit
function applyLiveCode() {
    document.body.innerHTML = document.getElementById("liveEditor").value;
function loadKML() {
    omnivore.kml('balanka.kml')
        .on('ready', function() {
            map.fitBounds(this.getBounds()); // zumira na KML tačke
        })
        .addTo(map);
}
}