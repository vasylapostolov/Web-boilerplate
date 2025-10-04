import { randomUserMock, additionalUsers } from './FE4U-Lab2-mock.js';
const courseList = [
  'Mathematics', 'Physics', 'English', 'Computer Science', 'Dancing', 'Chess', 'Biology', 'Chemistry', 'Law', 'Art', 'Medicine', 'Statistics'
];

function getRandomCourse() {
  return courseList[Math.floor(Math.random() * courseList.length)];
}



function getRandomColor() {
  const randomColor = Math.floor(Math.random() * 16777215).toString(16); 

  return `#${randomColor.padStart(6, '0')}`;
}



export function generateRandomEmail() {
  const characters = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';
  const domain = 'example.com';  
  let randomString = '';

  for (let i = 0; i < 10; i++) {
    randomString += characters.charAt(Math.floor(Math.random() * characters.length));
  }

  return `${randomString}@${domain}`;
}

// Завдання 1: форматування користувача
const formatUser = (user, id) => {
  return {
    id: id,
    gender: user.gender ? user.gender.charAt(0).toUpperCase() + user.gender.slice(1) : '',
    title: user.name?.title || user.title || "",
    full_name: user.full_name || `${user.name?.first || ""} ${user.name?.last || ""}`,
    city: user.location?.city || user.city || "",
    state: user.location?.state || user.state || "",
    country: user.location?.country || user.country || "",
    postcode: user.location?.postcode || user.postcode || "",
    coordinates: {
      latitude: user.location?.coordinates?.latitude || "",
      longitude: user.location?.coordinates?.longitude || ""
    },
    timezone: {
      offset: user.location?.timezone?.offset || user.offset || "",
      description: user.location?.timezone?.description || ""
    },
    email: user.email || generateRandomEmail(),
    b_date: user.dob?.date || user.b_day || "",
    age: user.dob?.age || user.age || "",
    phone: user.phone || "",
    picture_large: user.picture?.large || user.picture_large || "",
    picture_thumbnail: user.picture?.thumbnail || user.picture_thumbnail || "",
    favorite: Math.random() > 0.5,
    course: getRandomCourse(),
    bg_color: user.color || getRandomColor(),
    note: user.note || ""
  };
};



const mergeUsers = (users1, users2) => {
  const combined = [...users1, ...users2];
  const seenEmails = new Set();
  const uniqueUsers = [];

  for (let user of combined) {
    const email = user.email || generateRandomEmail();
    if (!seenEmails.has(email)) {
      seenEmails.add(email);
      if (!user.email) user.email = email;
      uniqueUsers.push(user);
    }
  }

  return uniqueUsers;
};





//Завдання 2
// Валідаційні функції
function isCapitalized(str) {
  return /^[A-ZА-Я]/.test(str);
}

function isValidEmail(email) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

function isValidPhone(phone) {
  const phoneRegex = /^[0-9\-+ ]+$/;
  return phoneRegex.test(phone);
  }


// Завдання 2: валідація користувача
 export function validateUser(user) {

  if (typeof user.full_name !== "string" || user.full_name.trim().length === 0) {
    console.log(`User ${user.id} invalid full_name`);
    return false;
  }


  const firstCharName = user.full_name.trim().charAt(0);

  if (/^[A-Za-zА-ЯІЇЄ]/.test(firstCharName) && !isCapitalized(user.full_name)) {
    console.log(`User ${user.id} full_name should start with capital letter`);
    return false;
  }



  if (typeof user.gender !== "string" || !isCapitalized(user.gender)) {
    console.log(`User ${user.id} invalid gender`);
    return false;
  }


  if (typeof user.note !== "string" || user.full_name.trim().length === 0) {
    console.log(`User ${user.id} invalid note`);
    return false;
  }

  if (typeof user.state !== "string" ) {
    console.log(`User ${user.id} invalid state`);
    return false;
  }




  const firstStateName = user.state.trim().charAt(0);

  if (/^[A-Za-zА-ЯІЇЄ]/.test(firstStateName) && !isCapitalized(user.state)) {
    console.log(`User ${user.id} state should start with capital letter`);
    return false;
  }

  if (typeof user.city !== "string") {
    console.log(`User ${user.id} invalid city`);
    return false;
  }

  const firstCityName = user.city.trim().charAt(0);

  if (/^[A-Za-zА-ЯІЇЄ]/.test(firstCityName) && !isCapitalized(user.city)) {
    console.log(`User ${user.id} city should start with capital letter`);
    return false;
  }



  if (typeof user.country !== "string") {
    console.log(`User ${user.id} invalid country`);
    return false;
  }


const firstCountryName = user.country.trim().charAt(0);

  if (/^[A-Za-zА-ЯІЇЄ]/.test(firstCountryName) && !isCapitalized(user.country)) {
    console.log(`User ${user.id} country should start with capital letter`);
    return false;
  }


  if (typeof user.age !== "number") {
    console.log(`User ${user.id} invalid age`);
    return false;
  }

  if (!isValidPhone(user.phone, user.country)) {
    console.log(`User ${user.id} invalid phone`);
    return false;
  }
  if (!isValidEmail(user.email)) {
    console.log(`User ${user.id} invalid email`);
    return false;
  }
  return true;
}


//Завдання 3
export const filterUsers = (users, filters) => {
    return users.filter(user => {
      return Object.entries(filters).every(([key, value]) => {
        if (value === undefined || value === null || value === "") return true;

        if (typeof value === "boolean") {
          return user[key] === value;
        }

        if (typeof value === "number") {
          return user[key] === value;
        }

        return String(user[key]).toLowerCase() === String(value).toLowerCase();
      });
    });
  };



//Завдання 4
export const sortUsers = (users, key, ascending = true) => {
    return [...users].sort((a, b) => {
      let valA = a[key];
      let valB = b[key];

      if (key === 'b_date') {
        valA = new Date(valA).getTime();
        valB = new Date(valB).getTime();
      }

      if (typeof valA === 'string' && typeof valB === 'string') {
        valA = valA.toLowerCase();
        valB = valB.toLowerCase();
      }

      if (valA < valB) return ascending ? -1 : 1;
      if (valA > valB) return ascending ? 1 : -1;
      return 0;
    });
  };




  export const findUserByParam = (users, key, value) => {
    const allowedKeys = ['full_name', 'notes', 'age'];
    if (!allowedKeys.includes(key)) {
      return undefined; 
    }

    return users.find(user => {
      if (user[key] === undefined) return false;

      if ((key === 'full_name' || key === 'notes') && typeof user[key] === 'string' && typeof value === 'string') {
        return user[key].toLowerCase().includes(value.toLowerCase());
      }

      if (key === 'age' && typeof user[key] === 'number' && typeof value === 'number') {
        return user[key] === value;
      }

      return false;
    });
  };



  const calculateMatchingPercentage = (users, key, condition) => {
    if (!Array.isArray(users) || users.length === 0) return 0;

    let matchCount = 0;

    users.forEach(user => {
      const value = user[key];

      if (typeof value === 'number' && typeof condition === 'string') {
        const match = eval(`${value} ${condition}`);
        if (match) matchCount++;
      } else if (typeof value === 'string' && typeof condition === 'string') {
        if (value.toLowerCase().includes(condition.toLowerCase())) {
          matchCount++;
        }
      }
    });

    return Math.round((matchCount / users.length) * 100);
  };




//  об'єднуємо сирі користувачі
const mergedUsers = mergeUsers(randomUserMock, additionalUsers);

// форматування (всі користувачі)
const formattedUsers = mergedUsers.map((user, index) => formatUser(user, index + 1));

// валідація — тільки валідні
let validUserCount = 0;
export const validUsers = formattedUsers.map(user => {
  if (validateUser(user)) {
    validUserCount++;
    return { ...user, id: validUserCount }; 
  }
  return null;
}).filter(user => user !== null);



// // // Вивід перших трьох для перевірки
// console.log("Перші 3 користувачі:", JSON.stringify(formattedUsers.slice(0, 3), null, 2));  


// //Завдання 1
// console.log("форматовані користувачі:", formattedUsers);


// //Завдання 2
// console.log("Валідовані користувачі:", validUsers);
// 


// // Завдання 3
// const filtered = filterUsers(validUsers, {
//     country: "France",
//     gender: "Male",
//   });
//   console.log("Результат фільтрації:", filtered);


// //Завдання 4
// console.log('Сортування за віком (спадання):');
// const sortedUsersByAge = sortUsers(validUsers, 'age', false);
// console.log(sortedUsersByAge);
// console.log("Перші 5 елементів після сортування:", JSON.stringify(sortedUsersByAge.slice(0, 5), null, 2));


// // //Завдання 5
// console.log("Пошук за ім'ям 'Elias':");
// const usersNamedElias = findUserByParam(validUsers, 'full_name', 'Elias');
// console.log(usersNamedElias);


// Вік більше 30
// const percentOver30 = calculateMatchingPercentage(validUsers, 'age', '>30');
// console.log(`Відсоток користувачів старших за 30: ${percentOver30}%`);

// Часткове співпадіння по імені
// const percentNamedElias = calculateMatchingPercentage(validUsers, 'full_name', 'Elias');
// console.log(`Відсоток користувачів з іменем "Elias": ${percentNamedElias}%`);

export { formattedUsers };