// App State Configurations
let currentRole = "GUEST";
let ownerPin = "1234"; // Default 4-digit setup password
let uploadedFiles = [];

// DOM elements
const landingPage = document.getElementById('landing-page');
const dashboardPage = document.getElementById('dashboard-page');
const passwordModal = document.getElementById('password-modal');
const changePinModal = document.getElementById('change-pin-modal');
const pinInput = document.getElementById('pin-input');
const errorMsg = document.getElementById('error-msg');
const userRoleDisplay = document.getElementById('user-role-display');

const uploadRestrictionMsg = document.getElementById('upload-restriction-msg');
const uploadControls = document.getElementById('upload-controls');
const changePinBtn = document.getElementById('change-pin-btn');
const fileGrid = document.getElementById('file-grid');

// 1. Navigation Flow
function enterAsGuest() {
    currentRole = "GUEST";
    setupDashboard();
}

function showPasswordModal() {
    passwordModal.style.display = "flex";
    pinInput.focus();
}

function closePasswordModal() {
    passwordModal.style.display = "none";
    pinInput.value = "";
    errorMsg.innerText = "";
}

function verifyOwnerPin() {
    if (pinInput.value === ownerPin) {
        currentRole = "OWNER";
        closePasswordModal();
        setupDashboard();
    } else {
        errorMsg.innerText = "ACCESS DENIED: INVALID PIN";
        pinInput.value = "";
    }
}

// 2. Dashboard Logic Switch
function setupDashboard() {
    landingPage.classList.remove('active');
    dashboardPage.classList.add('active');
    userRoleDisplay.innerText = currentRole;

    if (currentRole === "OWNER") {
        uploadRestrictionMsg.style.display = "none";
        uploadControls.style.display = "block";
        changePinBtn.style.display = "inline-block";
    } else {
        uploadRestrictionMsg.style.display = "block";
        uploadControls.style.display = "none";
        changePinBtn.style.display = "none";
    }
    renderFiles();
}

function logout() {
    dashboardPage.classList.remove('active');
    landingPage.classList.add('active');
}

// 3. Password Management (Owner Only)
function showChangePinModal() {
    changePinModal.style.display = "flex";
}

function closeChangePinModal() {
    changePinModal.style.display = "none";
    document.getElementById('old-pin-input').value = "";
    document.getElementById('new-pin-input').value = "";
    document.getElementById('change-error-msg').innerText = "";
}

function submitNewPin() {
    const oldPin = document.getElementById('old-pin-input').value;
    const newPin = document.getElementById('new-pin-input').value;
    const changeError = document.getElementById('change-error-msg');

    if (oldPin !== ownerPin) {
        changeError.innerText = "Current PIN is incorrect.";
        return;
    }
    if (newPin.length !== 4 || isNaN(newPin)) {
        changeError.innerText = "New PIN must be exactly 4 digits.";
        return;
    }

    ownerPin = newPin;
    alert("PIN successfully changed!");
    closeChangePinModal();
}

// 4. File Management System
function handleFileUpload(event) {
    const files = event.target.files;
    
    for (let i = 0; i < files.length; i++) {
        const file = files[i];
        
        // Convert real file object to an interactive simulated URL block
        const fileReader = new FileReader();
        fileReader.onload = function(e) {
            uploadedFiles.push({
                name: file.name,
                type: file.type,
                size: (file.size / 1024).toFixed(1) + " KB",
                dataUrl: e.target.result // Base64 asset representation 
            });
            renderFiles();
        };
        fileReader.readAsDataURL(file);
    }
    event.target.value = ""; // Reset input
}

function renderFiles() {
    if (uploadedFiles.length === 0) {
        fileGrid.innerHTML = '<p class="empty-msg">No files uploaded yet.</p>';
        return;
    }

    fileGrid.innerHTML = "";
    uploadedFiles.forEach((file, index) => {
        let iconClass = "fa-file-shield"; // Default file layout
        if (file.type.includes('pdf')) iconClass = "fa-file-pdf";
        else if (file.type.includes('word') || file.name.endsWith('.doc') || file.name.endsWith('.docx')) iconClass = "fa-file-word";
        else if (file.type.includes('image')) iconClass = "fa-file-image";

        const card = document.createElement('div');
        card.className = "file-card";
        card.innerHTML = `
            <div class="file-icon"><i class="fa-solid ${iconClass}"></i></div>
            <div class="file-name" title="${file.name}">${file.name}</div>
            <div class="card-actions">
                <a href="${file.dataUrl}" download="${file.name}"><i class="fa-solid fa-download"></i> Get</a>
                <button class="wa-btn" onclick="shareToWhatsApp('${file.name}')"><i class="fa-brands fa-whatsapp"></i> Share</button>
            </div>
        `;
        fileGrid.appendChild(card);
    });
}

// 5. WhatsApp API Sharing Integration
function shareToWhatsApp(fileName) {
    // Generates a deep link to WhatsApp with text payload
    const textMessage = encodeURIComponent(`Check out this file from the Crypt Vault: "${fileName}"`);
    const whatsappUrl = `https://api.whatsapp.com/send?text=${textMessage}`;
    window.open(whatsappUrl, '_blank');
}