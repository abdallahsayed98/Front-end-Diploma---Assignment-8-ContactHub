var contacts = [];
var favoritesContacts = [];
var emergencyContacts = [];

var addContactModalLabel = document.getElementById("addContactModalLabel");
var contactPhotoPreview = document.getElementById("contactPhotoPreview");

var contactForm = document.getElementById("contactForm");
var photoInput = document.getElementById("photoInput");
var fullName = document.getElementById("fullName");
var phoneNumber = document.getElementById("phoneNumber");
var emailAddress = document.getElementById("emailAddress");
var address = document.getElementById("address");
var group = document.getElementById("group");
var notes = document.getElementById("notes");
var isFavorite = document.getElementById("isFavorite");
var isEmergency = document.getElementById("isEmergency");

var fullNameAlert = document.getElementById("fullNameAlert");
var phoneNumberAlert = document.getElementById("phoneNumberAlert");
var emailAddressAlert = document.getElementById("emailAddressAlert");

var addContactBtn = document.getElementById("addContactBtn");

var saveContactBtn = document.getElementById("saveContactBtn");
var updateContactBtn = document.getElementById("updateContactBtn");

var addContactModalElement = document.getElementById("addContactModal");
var modalInstance = bootstrap.Modal.getOrCreateInstance(addContactModalElement);

var contactsCount = document.getElementById("contactsCount");
var totalContacts = document.getElementById("totalContacts");
var favoritesCount = document.getElementById("favoritesCount");
var emergencyCount = document.getElementById("emergencyCount");
var rowData = document.getElementById("rowData");
var favoritesList = document.getElementById("favoritesList");
var emergencyList = document.getElementById("emergencyList");

var searchInput = document.getElementById("searchInput");

// Load Contacts from localstorage if exists
if (localStorage.getItem("contacts")) {
    contacts = JSON.parse(localStorage.getItem("contacts"));
    displayContacts();
}

var patterns = {
    fullName: /^[a-zA-Z ]{2,50}$/,
    phoneNumber: /^01[0125][0-9]{8}$/,
    emailAddress: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
};

var alertsElms = {
    fullName: fullNameAlert,
    phoneNumber: phoneNumberAlert,
    emailAddress: emailAddressAlert,
};

function showSuccess(title, message) {
    Swal.fire({
        icon: "success",
        title: title,
        text: message,
        showConfirmButton: false,
        timer: 2000
    });
}

// Fail / Error Alert
function showError(title, message) {
    Swal.fire({
        icon: "error",
        title: title,
        text: message,
        showConfirmButton: false,
        timer: 2000
    });
}

function isPhoneNumberExist(phoneNumber) {
    for (var i = 0; i < contacts.length; i++) {
        if (contacts[i]["phoneNumber"] === phoneNumber) {
            return contacts[i];
        }
    }
    return;
}

function validate(inputId) {
    var input = document.getElementById(inputId);
    var isValid = patterns[inputId].test(input.value);

    input.classList.toggle("is-invalid", !isValid);
    alertsElms[inputId].classList.toggle("d-none", isValid);

    return isValid;
}

function validateFullName() {
    if (!fullName.value.trim()) {
        return {
            valid: false,
            error: "Missing Name",
            message: "Please enter a name for the contact!",
        };
    } else if (!validate("fullName")) {
        return {
            valid: false,
            error: "Invalid Name",
            message:
                "Name should contain only letters and spaces (2-50 characters)",
        };
    }
    return { valid: true };
}

function validatePhone(update=false) {
    if (!phoneNumber.value.trim()) {
        return {
            valid: false,
            error: "Missing Phone",
            message: "Please enter a phone number!",
        };
    } else if (!validate("phoneNumber")) {
        return {
            valid: false,
            error: "Invalid Phone",
            message:
                "Please enter a valid Egyptian phone number (e.g., 01012345678 or +201012345678)",
        };
    } else if(!update){
        var contact = isPhoneNumberExist(phoneNumber.value);
        if (contact) {
            return {
                valid: false,
                error: "Duplicate Phone Number",
                message:
                    "A contact with this phone number already exists: " +
                    contact["fullName"],
            };
        }
    }
    return { valid: true };
}

function validateEmailAddress() {
    if (emailAddress.value.trim()) {
        if (!validate("emailAddress")) {
            return {
                valid: false,
                error: "Invalid Email",
                message: "Please enter a valid email address",
            };
        }
    }
    return { valid: true };
}

function validateForm(update=false) {
    var validFullName = validateFullName();
    var validPhone = validatePhone(update);
    var validEmailAddress = validateEmailAddress();
    if (!validFullName["valid"]) {
        return validFullName;
    } else if (!validPhone["valid"]) {
        return validPhone;
    } else if (!validEmailAddress["valid"]) {
        return validEmailAddress;
    }
    return { valid: true };
}

function updateContactsInLocalStorage() {
    localStorage.setItem("contacts", JSON.stringify(contacts));
    displayContacts();
}

function saveContact(contact) {
    contacts.push(contact);
    updateContactsInLocalStorage();
}

var currentUpdateIndex;

function updateContact(contact) {
    contacts[currentUpdateIndex] = contact;
    updateContactsInLocalStorage();
}

function imagePath() {
    var imagePath = "";
    var file = photoInput.files[0];
    if (file) {
        if (file.type.indexOf("image/") === 0) {
            imagePath = "images/" + file.name;
        }
    }
    return imagePath;
}

function getContact() {
    return {
        photo: imagePath(),
        fullName: contactForm.elements["fullName"].value,
        phoneNumber: contactForm.elements["phoneNumber"].value,
        emailAddress: contactForm.elements["emailAddress"].value,
        address: contactForm.elements["address"].value,
        group: contactForm.elements["group"].value,
        notes: contactForm.elements["notes"].value,
        isFavorite: contactForm.elements["isFavorite"].checked,
        isEmergency: contactForm.elements["isEmergency"].checked,
    };
}

async function setPhoto(photo){
    try {
        var response = await fetch(photo);
        var blob = await response.blob();

        var fileName = photo.split('/').pop() || 'image.jpg';

        var file = new File([blob], fileName, { type: 'image/'+ fileName.split('.')[-1] });

        var dataTransfer = new DataTransfer();
        dataTransfer.items.add(file);
        photoInput.files = dataTransfer.files;
    } catch (error) {
        console.error('Failed to load image from path:', error);
    }
}

function setContactFrom() {
    var contact = contacts[currentUpdateIndex];
    if(contact["photo"]) {
        setPhoto(contact["photo"]);
        contactPhotoPreview.innerHTML = `<img src='${contact["photo"]}' alt="Avatar"/>`
    } 
    fullName.value = contact["fullName"];
    phoneNumber.value = contact["phoneNumber"];
    emailAddress.value = contact["emailAddress"];
    address.value = contact["address"];
    group.value = contact["group"];
    notes.value = contact["notes"];
    isFavorite.checked = contact["isFavorite"];
    isEmergency.checked = contact["isEmergency"];
}

function clearContactForm() {
    photoInput.files = new DataTransfer().files;
    fullName.value = '';
    phoneNumber.value = '';
    emailAddress.value = '';
    address.value = '';
    group.value = '';
    notes.value = '';
    isFavorite.checked = false;
    isEmergency.checked = false;
}

addContactBtn.addEventListener("click", function() {
    saveContactBtn.disabled = false;
    saveContactBtn.classList.remove("d-none");
    updateContactBtn.classList.add("d-none");
    addContactModalLabel.innerText = 'Add New Contact';
    contactPhotoPreview.innerHTML = `<i class="fas fa-user"></i>`;
    clearContactForm();
})

saveContactBtn.addEventListener("click", function () {
    saveContactBtn.disabled = true;
    var validForm = validateForm();
    if (validForm["valid"]) {
        saveContact(getContact());
        modalInstance.hide();
        showSuccess("Added", "Contact has been added successfully.");
    } else {
        saveContactBtn.disabled = false;
        showError(validForm["error"], validForm["message"]);
    }
});

updateContactBtn.addEventListener("click", function () {
    updateContactBtn.disabled = true;
    var validForm = validateForm(true);
    if (validForm["valid"]) {
        updateContact(getContact());
        modalInstance.hide();
        showSuccess("Updated", "Contact has been updated successfully.");
    } else {
        updateContactBtn.disabled = false;
        showError(validForm["error"], validForm["message"]);
    }
});

photoInput.addEventListener('change', (event) => {
    console.log(event.target.files[0]);
    contactPhotoPreview.innerHTML = `<img src='${imagePath()}' alt="Avatar"/>`;
})

function removeContact(index) {
    contacts.splice(index,1);
    updateContactsInLocalStorage();
}

function onDeleteContactClicked(index) {
    Swal.fire({
    title: 'Delete Contact?',
    icon: 'warning',
    text: 'Are you sure you want to delete ss? This action cannot be undone.',
    showCancelButton: true,
    confirmButtonColor: '#C62222',
    cancelButtonColor: '#6B7280',
    confirmButtonText: 'Yes, delete it!'
    }).then((res) => { if (res.isConfirmed) removeContact(index); });
}

function openEditContactForm(index) {
    currentUpdateIndex = index;
    clearContactForm();
    setContactFrom();
    saveContactBtn.classList.add("d-none");
    updateContactBtn.classList.remove("d-none");
    updateContactBtn.disabled = false;
    addContactModalLabel.innerText = 'Edit Contact';
    modalInstance.show();
}

function toggleFavorite(index){
    contacts[index]['isFavorite'] = !contacts[index]['isFavorite'];
    updateContact(contacts[index]);
}

function toggleEmergency(index){
    contacts[index]['isEmergency'] = !contacts[index]['isEmergency'];
    updateContact(contacts[index]);
}

function displayContact(i) {
    return `<div class="col-md-6">
              <div class="contact-card">
                <div class="contact-header">
                  <div class="contact-avatar bg-danger overflow-hidden">
                    ${ contacts[i]['photo'] ? `<img src="${contacts[i]['photo']}" alt="${contacts[i]['fullName']}">` : contacts[i]['fullName'].substring(0, 2)}
                  </div>
                  <div class="contact-info">
                    <h4>${contacts[i]["fullName"]}</h4>
                  </div>
                </div>
                <div class="contact-details">
                  <div class="contact-detail phone">
                    <i class="fas fa-phone"></i>
                    <span>${contacts[i]["phoneNumber"]}</span>
                  </div>
                  ${contacts[i]["emailAddress"]? `<div class="contact-detail email">
                    <i class="fas fa-envelope"></i>
                    <span>${contacts[i]["emailAddress"]}</span>
                  </div>`: ''}
                  ${
                      contacts[i]["address"]
                          ? `<div class="contact-detail address">
                    <i class="fas fa-map-marker-alt"></i>
                    <span>${contacts[i]["address"]}</span>
                  </div>`: ""
                  }
                </div>
                ${contacts[i]["group"]? `<div class="contact-tags">
                  <span class="tag other">${contacts[i]["group"]}</span>
                </div>`: ''}
                <div class="contact-actions">
                  <a href="tel:+2${contacts[i]["phoneNumber"]}">
                    <button class="contact-action call" title="Call">
                        <i class="fas fa-phone"></i>
                    </button>
                  </a>
                  <a href="mailto:${contacts[i]["emailAddress"]}">
                    <button class="contact-action email" title="Email">
                        <i class="fas fa-envelope"></i>
                    </button>
                  </a>
                  <button
                    class="contact-action favorite ${contacts[i]["isFavorite"] ? "active" : ""}"
                    title="Favorite"
                    onclick="toggleFavorite(${i})"
                  >
                    <i class="fas fa-star"></i>
                  </button>
                  <button
                    class="contact-action emergency ${contacts[i]["isEmergency"] ? "active" : ""}"
                    title="Emergency"
                    onclick="toggleEmergency(${i})"
                  >
                    <i class="fas fa-heart"></i>
                  </button>
                  <button class="contact-action" title="Edit" onclick="openEditContactForm(${i})">
                    <i class="fas fa-edit"></i>
                  </button>
                  <button class="contact-action delete" title="Delete" onclick="onDeleteContactClicked(${i})">
                    <i class="fas fa-trash"></i>
                  </button>
                </div>
              </div>
                  </div>
`
}

function displayContacts() {
    totalContacts.innerText = contacts.length;
    contactsCount.innerText = contacts.length;
    var totalFavirtes = 0;
    var totalEmergency = 0;
    var allContactsInnerHTML = "";
    var favoritesInnerHTML = "";
    var emergencyInnerHTML = "";
    for (var i = 0; i < contacts.length; i++) {
        allContactsInnerHTML += displayContact(i);
        if(contacts[i]['isFavorite']) {
            totalFavirtes++;
            favoritesInnerHTML += `<div class="sidebar-contact-card">
                  <div class="sidebar-contact-avatar" style="background: #3b82f6">
                    ${ contacts[i]['photo'] ? `<img src="${contacts[i]['photo']}" alt="${contacts[i]['fullName']}">` : contacts[i]['fullName'].substring(0, 2)}
                  </div>
                  <div class="sidebar-contact-info">
                    <h5>${contacts[i]['fullName']}</h5>
                    <p>${contacts[i]['phoneNumber']}</p>
                  </div>
                  <a href="tel:${contacts[i]['phoneNumber']}">
                    <button class="sidebar-call-btn favorites-call">
                        <i class="fas fa-phone"></i>
                    </button>
                  </a>
                </div>`;
        }

        if(contacts[i]['isEmergency']) {
            totalEmergency++;
            emergencyInnerHTML += `<div class="sidebar-contact-card">
                  <div class="sidebar-contact-avatar" style="background: #3b82f6">
                    ${ contacts[i]['photo'] ? `<img src="${contacts[i]['photo']}" alt="${contacts[i]['fullName']}">` : contacts[i]['fullName'].substring(0, 2)}
                  </div>
                  <div class="sidebar-contact-info">
                    <h5>${contacts[i]['fullName']}</h5>
                    <p>${contacts[i]['phoneNumber']}</p>
                  </div>
                  <a href="tel:${contacts[i]['phoneNumber']}">
                    <button class="sidebar-call-btn favorites-call">
                        <i class="fas fa-phone"></i>
                    </button>
                  </a>
                </div>`;
        }
    }
    emergencyCount.innerText = totalEmergency;
    favoritesCount.innerText = totalFavirtes;

    favoritesList.innerHTML = favoritesInnerHTML;
    emergencyList.innerHTML = emergencyInnerHTML;
    rowData.innerHTML = allContactsInnerHTML;
}

searchInput.addEventListener('input', function(event){
    searchQuery = event.target.value.trim();
    resultInnerHTML = "";
    if(searchQuery.length > 0) {
        for(var i=0;i< contacts.length;i++){
            var contact = contacts[i];
            if(contact['fullName'].includes(searchQuery) || contact['phoneNumber'].includes(searchQuery) || contact['emailAddress'].includes(searchQuery)){
                resultInnerHTML += displayContact(i);
            }
        }
        rowData.innerHTML = resultInnerHTML;
    }else {
        displayContacts();
    }
})