let teachers = [];
let filteredTeachers = [];
let page = 1;

let currentTablePage = 1;
const rowsPerPage = 10;

//Завантаження користувачів
async function fetchTeachers(count = 50, append = false) {
    const res = await fetch(`https://randomuser.me/api/?results=${count}&page=${page}`);
    const data = await res.json();

    const newTeachers = data.results.map(u => ({
        full_name: `${u.name.first} ${u.name.last}`,
        course: ["Math", "English", "Chemistry", "History", "Physics"][Math.floor(Math.random() * 5)],
        country: u.location.country,
        city: u.location.city,
        email: u.email,
        phone: u.phone,
        age: u.dob.age,
        gender: u.gender === "male" ? "Male" : "Female",
        picture_large: u.picture.large,
        note: "",
        favorite: Math.random() < 0.3
    }));

    teachers = append ? [...teachers, ...newTeachers] : newTeachers;
    filteredTeachers = [...teachers];
    updateAll();
}

//DOM
const countryFilter = document.getElementById("country-filter");
const ageFilter = document.getElementById("age-filter");
const sexFilter = document.getElementById("sex-filter");
const photoFilter = document.getElementById("photo-filter");
const favoriteFilter = document.getElementById("favorite-filter");
const searchInput = document.querySelector(".search input");

const container = document.querySelector(".teachers-list");
const tableBody = document.querySelector(".statistics tbody");
const pagesContainer = document.querySelector(".pages");

//Popup інформації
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

//Popup додавання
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
function renderTeachers(users) {
  container.innerHTML = "";
  users.forEach(user => {
      const card = document.createElement("div");
      card.classList.add("teacher-card");
      card.dataset.id = user.full_name;

      card.innerHTML = `
          <div class="teacher-pic">
              ${user.picture_large 
                  ? `<img src="${user.picture_large}" alt="${user.full_name}">`
                  : `<div class="initials-avatar">${user.full_name.split(" ").map(n => n[0]).join("")}</div>`}
          </div>
          <h3>${user.full_name.replace(" ", "<br>")}</h3>
          <p>${user.course}</p>
          <p>${user.country}</p>
          <span class="star ${user.favorite ? "active" : ""}">★</span>
      `;
      container.appendChild(card);
  });
}

container.addEventListener("click", (e) => {
  const card = e.target.closest(".teacher-card");
  if (!card) return;

  const teacher = filteredTeachers.find(t => t.full_name === card.dataset.id);
  if (!teacher) return;

  //Якщо клік на фото
  if (e.target.closest(".teacher-pic")) {
      showTeacherInfo(teacher);
      return;
  }

  //Якщо клік на зірочку
  if (e.target.classList.contains("star")) {
      teacher.favorite = !teacher.favorite;
      updateAll();
      return;
  }
});

//Рендер таблиці з пагінацією
function renderTable(data) {
    tableBody.innerHTML = "";

    const totalPages = Math.ceil(data.length / rowsPerPage);
    if (currentTablePage > totalPages) currentTablePage = totalPages || 1;

    const start = (currentTablePage - 1) * rowsPerPage;
    const end = start + rowsPerPage;
    const pageData = data.slice(start, end);

    pageData.forEach(t => {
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

    renderPagination(totalPages);
}

function renderPagination(totalPages) {
    pagesContainer.innerHTML = "";

    for (let i = 1; i <= totalPages; i++) {
        const link = document.createElement("a");
        link.href = "#";
        link.textContent = i;
        if (i === currentTablePage) link.classList.add("active");
        link.addEventListener("click", e => {
            e.preventDefault();
            currentTablePage = i;
            renderTable(filteredTeachers);
        });
        pagesContainer.appendChild(link);
    }
}

//Favorites
const favoritesContainer = document.querySelector(".favorites-list");
const favoritesTrack = favoritesContainer.querySelector(".carousel-track");
const leftArrow = favoritesContainer.querySelector(".left-arrow");
const rightArrow = favoritesContainer.querySelector(".right-arrow");
const scrollAmount = 300;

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
        card.dataset.id = user.full_name;

        card.innerHTML = `
            <div class="teacher-card">
                <div class="teacher-pic">
                    ${user.picture_large 
                        ? `<img src="${user.picture_large}" alt="${user.full_name}">`
                        : `<div class="initials-avatar">${user.full_name.split(" ").map(n => n[0]).join("")}</div>`}
                </div>
                <h3>${user.full_name.replace(" ", "<br>")}</h3>
                <p>${user.country}</p>
                <span class="star ${user.favorite ? "active" : ""}">★</span>
            </div>
        `;
        favoritesTrack.appendChild(card);
    });}


favoritesContainer.addEventListener("click", (e) => {
    const card = e.target.closest(".favorite-teachers");
    if (!card) return;

    const teacher = filteredTeachers.find(t => t.full_name === card.dataset.id);
    if (!teacher) return;

    if (e.target.classList.contains("star")) {
        teacher.favorite = !teacher.favorite;
        updateAll();
        return;
    }

    if (e.target.closest(".teacher-pic")) {
        showTeacherInfo(teacher);
    }
});



leftArrow.addEventListener("click", () => {
    favoritesTrack.scrollBy({ left: -scrollAmount, behavior: "smooth" });
});
rightArrow.addEventListener("click", () => {
    favoritesTrack.scrollBy({ left: scrollAmount, behavior: "smooth" });
});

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

    currentTablePage = 1;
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

        filteredTeachers.sort((a, b) => {
            let valA, valB;
            switch(sortKey) {
                case "name": valA = a.full_name; valB = b.full_name; break;
                case "subject": valA = a.course; valB = b.course; break;
                case "age": valA = a.age; valB = b.age; break;
                case "gender": valA = a.gender; valB = b.gender; break;
                case "country": valA = a.country; valB = b.country; break;
                default: valA = ""; valB = ""; 
            }
            if(typeof valA === "string") {
                return sortDirection[sortKey] ? valA.localeCompare(valB) : valB.localeCompare(valA);
            } else {
                return sortDirection[sortKey] ? valA - valB : valB - valA;
            }
        });

        currentTablePage = 1;
        renderTable(filteredTeachers);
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
    currentTablePage = 1;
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



document.querySelector(".next-page")?.addEventListener("click", () => {
    page++;
    fetchTeachers(10, true);
});

//Оновлення
function updateAll() {
    renderTeachers(filteredTeachers);
    renderTable(filteredTeachers);
    renderFavorites(filteredTeachers);
}


fetchTeachers();
