import { validUsers as teachers } from "./task2.js";


teachers.forEach(t => {
    if (t.favorite === undefined) {
        t.favorite = Math.random() < 0.3;
    }
});


const countryFilter = document.getElementById("country-filter");
const ageFilter = document.getElementById("age-filter");
const sexFilter = document.getElementById("sex-filter");
const photoFilter = document.getElementById("photo-filter");
const favoriteFilter = document.getElementById("favorite-filter");
const searchInput = document.querySelector(".search input");

const container = document.querySelector(".teachers-list");
const tableBody = document.querySelector(".statistics tbody");
const favoritesTrack = document.querySelector(".favorites .carousel-track");

//Popup для інформації про викладача
const popup = document.getElementById("teacherInfoPopup");
const closeBtn = popup.querySelector(".close");

function showTeacherInfo(teacher) {
    document.getElementById("popupPhoto").src = teacher.picture_large || "images/default.png";
    document.getElementById("popupName").textContent = teacher.full_name;
    document.getElementById("popupCourse").textContent = teacher.course;
    document.getElementById("popupPlace").textContent = teacher.city ? `${teacher.city}, ${teacher.country}` : teacher.country;
    document.getElementById("popupAgeGender").textContent = `${teacher.age} y.o., ${teacher.gender}`;
    document.getElementById("popupEmail").textContent = teacher.email || "N/A";
    document.getElementById("popupPhone").textContent = teacher.phone || "N/A";
    document.getElementById("popupNotes").textContent = teacher.note || "";

    popup.style.display = "flex";
    document.body.style.overflow = "hidden";
}

closeBtn.addEventListener("click", () => {
    popup.style.display = "none";
    document.body.style.overflow = "";
});

popup.addEventListener("click", (e) => {
    if (e.target === popup) {
        popup.style.display = "none";
        document.body.style.overflow = "";
    }
});

//Popup для додавання викладача
const addPopup = document.querySelector(".add-teacher-form");
const openAddBtn = document.querySelector(".add-teacher-btn");
const closeAddBtn = addPopup.querySelector(".close");

openAddBtn.addEventListener("click", () => {
    addPopup.parentElement.style.display = "flex";
    document.body.style.overflow = "hidden";
});

closeAddBtn.addEventListener("click", () => {
    addPopup.parentElement.style.display = "none";
    document.body.style.overflow = "";
});

addPopup.parentElement.addEventListener("click", e => {
    if (e.target === addPopup.parentElement) {
        addPopup.parentElement.style.display = "none";
        document.body.style.overflow = "";
    }
});

//Рендер карток
let filteredTeachers = [...teachers];

function renderTeachers(users) {
    container.innerHTML = "";
    users.forEach(user => {
        const card = document.createElement("div");
        card.classList.add("teacher-card");
        card.innerHTML = `
            <div class="teacher-pic">
                ${user.picture_large 
                    ? `<img src="${user.picture_large}" alt="${user.full_name}">`
                    : `<div class="initials-avatar">${user.full_name.split(" ").map(n => n[0]).join("")}</div>`}
            </div>
            <h3>${user.full_name.replace(" ", "<br>")}</h3>
            <p>${user.course}</p>
            <p>${user.country}</p>
        `;

        // Додаємо зірочку
        const star = document.createElement("span");
        star.classList.add("star");
        star.textContent = "★";
        if(user.favorite) star.classList.add("active"); 
        card.appendChild(star);

        // Подія на зірочку
        star.addEventListener("click", (e) => {
            e.stopPropagation();
            user.favorite = !user.favorite;
            star.classList.toggle("active");
            updateAll();
        });

        card.addEventListener("click", () => showTeacherInfo(user));
        container.appendChild(card);
    });
}

//Рендер таблиці
function renderTable(data) {
    tableBody.innerHTML = "";
    data.forEach(t => {
        const tr = document.createElement("tr");
        tr.innerHTML = `
            <td>${t.full_name}</td>
            <td>${t.course}</td>
            <td>${t.age}</td>
            <td>${t.gender}</td>
            <td>${t.country}</td>
        `;
        tableBody.appendChild(tr);
    });
}

//Рендер Favorites
function renderFavorites(users) {
  favoritesTrack.innerHTML = "";
  const favorites = users.filter(t => t.favorite);

  if (favorites.length === 0) {
      favoritesTrack.innerHTML = `<p>No favorite teachers yet.</p>`;
      return;
  }

  favorites.forEach(user => {
      const card = document.createElement("div");
      card.classList.add("favorite-teachers");
      card.innerHTML = `
          <div class="teacher-card">
              <div class="teacher-pic">
                  ${user.picture_large 
                      ? `<img src="${user.picture_large}" alt="${user.full_name}">`
                      : `<div class="initials-avatar">${user.full_name.split(" ").map(n => n[0]).join("")}</div>`}
              </div>
              <h3>${user.full_name}</h3>
              <p>${user.country}</p>
              <span class="star ${user.favorite ? "active" : ""}">★</span>
          </div>
      `;

      const favStar = card.querySelector(".star");
      favStar.addEventListener("click", (e) => {
          e.stopPropagation();
          user.favorite = !user.favorite;
          updateAll();
      });

      
      card.addEventListener("click", () => showTeacherInfo(user));

      favoritesTrack.appendChild(card);
  });
}


//Фільтри та пошук
function filterTeachers() {
    const country = countryFilter.value;
    const age = ageFilter.value;
    const sex = sexFilter.value;
    const onlyFavorites = favoriteFilter.checked;
    const onlyPhoto = photoFilter.checked;
    const search = searchInput.value.trim().toLowerCase();

    filteredTeachers = [...teachers];

    if (country) filteredTeachers = filteredTeachers.filter(t => t.country === country);
    if (age) {
        const [minAge, maxAge] = age.split("-").map(Number);
        filteredTeachers = filteredTeachers.filter(t => t.age >= minAge && t.age <= maxAge);
    }
    if (sex) filteredTeachers = filteredTeachers.filter(t => t.gender === sex);
    if (onlyFavorites) filteredTeachers = filteredTeachers.filter(t => t.favorite);
    if (onlyPhoto) filteredTeachers = filteredTeachers.filter(t => t.picture_large);

    if (search) {
        filteredTeachers = filteredTeachers.filter(t => 
            t.full_name.toLowerCase().includes(search) ||
            (t.note && t.note.toLowerCase().includes(search)) ||
            t.age.toString().includes(search)
        );
    }

    updateAll();
}

[countryFilter, ageFilter, sexFilter, favoriteFilter, photoFilter].forEach(el => el.addEventListener("change", filterTeachers));
searchInput.addEventListener("input", filterTeachers);

//Сортування таблиці
const table = document.querySelector(".statistics table");
const headers = table.querySelectorAll("th");
let sortDirection = {};

headers.forEach(header => {
    header.addEventListener("click", () => {
        const sortKey = header.dataset.sort;
        if (!sortKey) return;

        sortDirection[sortKey] = !sortDirection[sortKey];

        const sorted = [...filteredTeachers].sort((a, b) => {
            let valA, valB;
            switch(sortKey) {
                case "name": valA = a.full_name; valB = b.full_name; break;
                case "subject": valA = a.course; valB = b.course; break;
                case "age":
                valA = Number(a.age) || 0;
                valB = Number(b.age) || 0;
                break;
                case "gender":
                valA = a.gender || "";
                valB = b.gender || "";
                break;
                case "country": valA = a.country; valB = b.country; break;
                default: valA = ""; valB = ""; 
            }
            if(typeof valA === "string") {
                return sortDirection[sortKey] ? valA.localeCompare(valB) : valB.localeCompare(valA);
            } else {
                return sortDirection[sortKey] ? valA - valB : valB - valA;
            }
        });

        renderTable(sorted);
    });
});

//Додавання нового викладача
addPopup.addEventListener("submit", e => {
    e.preventDefault();
    const formData = new FormData(addPopup);
    const newTeacher = {
        full_name: formData.get("name"),
        course: formData.get("specialty"),
        country: formData.get("country"),
        city: formData.get("city") || "",
        email: formData.get("email") || "",
        phone: formData.get("phone") || "",
        age: calculateAge(formData.get("birth")),
        gender: formData.get("sex"),
        color: formData.get("color"),
        note: formData.get("notes"),
        favorite: false,
        picture_large: null
    };
    teachers.push(newTeacher);
    filteredTeachers = [...teachers];
    updateAll();
    addPopup.reset();
    addPopup.parentElement.style.display = "none";
    document.body.style.overflow = "";
});

function calculateAge(birthDate) {
    if (!birthDate) return 0;
    const birth = new Date(birthDate);
    const now = new Date();
    let age = now.getFullYear() - birth.getFullYear();
    const m = now.getMonth() - birth.getMonth();
    if (m < 0 || (m === 0 && now.getDate() < birth.getDate())) age--;
    return age;
}

//Оновлення
function updateAll() {
    renderTeachers(filteredTeachers);
    renderTable(filteredTeachers);
    renderFavorites(filteredTeachers);
}

//Початковий рендер
updateAll();
