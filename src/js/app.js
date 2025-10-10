let teachers = [];
let filteredTeachers = [];
let page = 1;

let currentTablePage = 1;
const rowsPerPage = 10;

//Завантаження користувачів
async function fetchTeachers(count = 50, append = false) {
    const res = await fetch(`https://randomuser.me/api/?results=${count}&page=${page}`);
    const data = await res.json();

const courses = ["Math", "English", "Chemistry", "History", "Physics"];

const newTeachers = _.map(data.results, u => ({
    full_name: `${u.name.first} ${u.name.last}`,
    course: _.sample(courses), // вибір випадкового курсу
    country: u.location.country,
    city: u.location.city,
    email: u.email,
    phone: u.phone,
    age: u.dob.age,
    birthDate: u.dob.date,
    gender: _.upperFirst(u.gender), 
    picture_large: u.picture.large,
    note: "",
    favorite: _.random(1) === 0, // 30% випадкових
    location: u.location //  додаємо
    }));

    teachers = append ? [...teachers, ...newTeachers] : newTeachers;
    filteredTeachers = [...teachers];
    updateAll();
}

document.querySelectorAll(".chart-controls button").forEach(btn => {
    btn.addEventListener("click", () => {
        renderStatsChart(filteredTeachers, btn.dataset.type);
    });
});

let statsChart;
let currentStatType = "course"; // початковий режим

function renderStatsChart(users, type = currentStatType) {
    currentStatType = type; // зберігаємо вибір користувача

    const setting = document.getElementById('statsChart').getContext('2d');
    let labels = [];
    let counts = {};

    switch (type) {
        case "course":
            users.forEach(u => {
                counts[u.course] = (counts[u.course] || 0) + 1;
            });
            break;

        case "country":
            users.forEach(u => {
                counts[u.country] = (counts[u.country] || 0) + 1;
            });
            break;

        case "gender":
            users.forEach(u => {
                counts[u.gender] = (counts[u.gender] || 0) + 1;
            });
            break;

        case "age": 
            users.forEach(u => {
                let group;
                if (u.age < 30) group = "18-29";
                else if (u.age < 50) group = "30-49";
                else group = "50+";
                counts[group] = (counts[group] || 0) + 1;
            });
            break;
    }

    labels = Object.keys(counts);

    const data = {
        labels: labels,
        datasets: [{
            label: 'Teachers',
            data: Object.values(counts),
            backgroundColor: [
                'red',
                'green',
                'blue',
                'yellow',
                'purple',
                'orange'
            ]
        }]
    };

    const config = {
        type: 'pie',
        data: data,
        options: {
            responsive: true,
            plugins: {
                legend: { position: 'bottom' },
                title: {
                    display: true,
                    text: `Teachers by ${type.charAt(0).toUpperCase() + type.slice(1)}`
                }
            }
        }
    };

    if (statsChart) {
        statsChart.destroy(); // знищуємо попередній графік
    }
    statsChart = new Chart(setting, config);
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
    document.getElementById("popupNextBirthday").textContent = daysToNextBirthday(teacher.birthDate);
    document.getElementById("popupEmail").textContent = teacher.email || "N/A";
    document.getElementById("popupPhone").textContent = teacher.phone || "N/A";
    document.getElementById("popupNotes").textContent = teacher.note || "";


    popup.style.display = "flex";
    document.body.style.overflow = "hidden";

    if (teacher.location) {
  if (window._map) {
    window._map.remove(); // видаляємо попередню карту
  }

  window._map = L.map('popupMap').setView(
    [teacher.location.coordinates.latitude, teacher.location.coordinates.longitude],
    10
  );

  L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
    attribution: '&copy; <a href="http://www.openstreetmap.org/copyright">OpenStreetMap</a>'
  }).addTo(window._map);

  L.marker([
    teacher.location.coordinates.latitude,
    teacher.location.coordinates.longitude
  ])
    .addTo(window._map)
    .bindPopup(teacher.full_name);
}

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

    filteredTeachers = _.filter(teachers, t => {
        return (!country || t.country === country) &&
               (!age || (t.age >= _.toNumber(age.split("-")[0]) && t.age <= _.toNumber(age.split("-")[1]))) &&
               (!sex || t.gender === sex) &&
               (!onlyFavorites || t.favorite) &&
               (!onlyPhoto || t.picture_large) &&
               (!search || t.full_name.toLowerCase().includes(search) || 
                          (t.note && t.note.toLowerCase().includes(search)) ||
                          t.age.toString().includes(search));
    });
    

    currentTablePage = 1;
    updateAll();
}

[countryFilter, ageFilter, sexFilter, favoriteFilter, photoFilter].forEach(el => el.addEventListener("change", filterTeachers));
searchInput.addEventListener("input", filterTeachers);

//Додавання нового викладача
addPopup.addEventListener("submit", async e => {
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

//Валідація через Lodash
if (_.isEmpty(newTeacher.full_name)) {
    alert("Enter teacher name");
    return; 
}
if (!_.isNumber(newTeacher.age) || newTeacher.age <= 0) {
    alert("Enter valid age");
    return;
}
if (_.isEmpty(newTeacher.course)) {
    alert("Select a course");
    return;
}

  teachers.push(newTeacher);
  filteredTeachers = [...teachers];
  updateAll();
  addPopup.reset();
  addPopup.parentElement.style.display = "none";
  document.body.style.overflow = "";


});

//норм
function calculateAge(birthDate) {
    if (!birthDate) return 0;
    const birth = new Date(birthDate);
    const now = new Date();
    let age = now.getFullYear() - birth.getFullYear();
    const m = now.getMonth() - birth.getMonth();
    if (m < 0 || (m === 0 && now.getDate() < birth.getDate())) age--;
    return age;
}


//норм
function daysToNextBirthday(birthDate) {
    if (!birthDate) return "N/A";

    const now = dayjs();
    let nextBirthday = dayjs(birthDate).year(now.year());

    // Якщо день народження цього року вже пройшов — додаємо 1 рік
    if (nextBirthday.isBefore(now, 'day')) {
        nextBirthday = nextBirthday.add(1, 'year');
    }

    const diff = nextBirthday.diff(now, 'day');
    return `${diff} day(s) until next birthday`;
}



let task5;

function renderTask5(data, mode = "countries") {
  const task5Container = document.getElementById("task5Container");
  if (!task5Container) return;

  const task5Data = data.map(t => ({
    Name: t.full_name,
    Course: t.course,
    Age: t.age,
    Gender: t.gender,
    Country: t.country,
    City: t.city,
    Favorite: t.favorite ? "Yes" : "No"
  }));

  // Конфіг для різних режимів
  let reportConfig;
  if (mode === "countries") {
    reportConfig = {
      dataSource: { data: task5Data },
      slice: {
        rows: [{ uniqueName: "Country" }],
        measures: [{ uniqueName: "Name", aggregation: "count", caption: "Кількість викладачів" }]
      },
      options: {
        grid: { type: "classic" }
      }
    };
  } else if (mode === "flat") {
    reportConfig = {
      dataSource: { data: task5Data },
      slice: {},
      options: {
        grid: { type: "flat" } 
      },
      localization: {
        fields: {
          Name: "Ім’я",
          Course: "Спеціальність",
          Age: "Вік",
          Gender: "Стать",
          Country: "Країна",
          City: "Місто",
          Favorite: "Улюблений"
        }
      }
    };
  }

  if (!task5) {
    task5 = new WebDataRocks({
      container: task5Container,
      toolbar: true,
      report: reportConfig
    });
  } else {
    task5.setReport(reportConfig);
  }
}
//Перемикання між task5-режимами
document.getElementById("showCountries")?.addEventListener("click", () => {
    renderTask5(filteredTeachers, "countries");
  });
  
  document.getElementById("showFlat")?.addEventListener("click", () => {
    renderTask5(filteredTeachers, "flat");
  });
  
document.querySelector(".next-page")?.addEventListener("click", () => {
    page++;
    fetchTeachers(10, true);
});

//Оновлення
function updateAll() {
    renderTeachers(filteredTeachers);
    renderFavorites(filteredTeachers);
    renderStatsChart(filteredTeachers);
    renderTask5(filteredTeachers, "flat");
}


fetchTeachers();
