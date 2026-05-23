// Local Storage Key Constant
const STORAGE_KEY = "ssrms_student_records";

document.addEventListener("DOMContentLoaded", () => {
    // Initial fetch from Local Storage instead of an API
    fetchStudents();

    // Elements
    const modal = document.getElementById("studentModal");
    const openModalBtn = document.getElementById("openModalBtn");
    const closeBtn = document.querySelector(".close-btn");
    const studentForm = document.getElementById("studentForm");
    const searchInput = document.getElementById("searchInput");
    const filterCourse = document.getElementById("filterCourse");
    const filterYear = document.getElementById("filterYear");

    // Open/Close Modal
    openModalBtn.onclick = () => {
        studentForm.reset();
        document.getElementById("studentId").disabled = false; // Enable ID input for new entries
        document.getElementById("modalTitle").innerText = "Add New Student";
        document.getElementById("formAction").value = "ADD";
        modal.style.display = "block";
    };
    closeBtn.onclick = () => modal.style.display = "none";
    window.onclick = (e) => { if(e.target == modal) modal.style.display = "none"; };

    // Search and Filters triggering logic
    searchInput.oninput = filterAndSearchData;
    filterCourse.onchange = filterAndSearchData;
    filterYear.onchange = filterAndSearchData;

    // Form Submission (Add or Update locally)
    studentForm.onsubmit = (e) => {
        e.preventDefault();
        
        // Grab values from disabled inputs correctly by using their current property value
        const studentId = document.getElementById("studentId").value.trim();
        const studentData = {
            studentId: studentId,
            fullName: document.getElementById("fullName").value.trim(),
            gender: document.getElementById("gender").value,
            course: document.getElementById("course").value,
            yearLevel: document.getElementById("yearLevel").value,
            contactNumber: document.getElementById("contactNumber").value.trim()
        };

        const action = document.getElementById("formAction").value;

        if (action === "ADD") {
            // Check if the Student ID already exists to maintain uniqueness
            const idExists = allStudents.some(s => s.studentId.toLowerCase() === studentId.toLowerCase());
            if (idExists) {
                alert("Error: A student with this ID already exists.");
                return;
            }
            allStudents.push(studentData);
        } else {
            // Find existing index and replace it
            const index = allStudents.findIndex(s => s.studentId === studentId);
            if (index !== -1) {
                allStudents[index] = studentData;
            }
        }

        // Save back to local storage and update view
        saveToLocalStorage();
        modal.style.display = "none";
        renderTable(allStudents);
    };
});

let allStudents = [];

// Fetch all elements from Local Storage
function fetchStudents() {
    try {
        const storedData = localStorage.getItem(STORAGE_KEY);
        // If data exists, parse it; otherwise start with an empty array
        allStudents = storedData ? JSON.parse(storedData) : [];
        renderTable(allStudents);
    } catch (err) {
        console.error("Error loading data from Local Storage", err);
        allStudents = [];
    }
}

// Utility helper to write to Local Storage
function saveToLocalStorage() {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(allStudents));
}

function renderTable(data) {
    const tbody = document.getElementById("studentTableBody");
    tbody.innerHTML = "";
    
    if (data.length === 0) {
        tbody.innerHTML = `<tr><td colspan="7" style="text-align: center; color: #888;">No student records found.</td></tr>`;
        return;
    }
    
    data.forEach(student => {
        const row = document.createElement("tr");
        row.innerHTML = `
            <td>${student.studentId}</td>
            <td>${student.fullName}</td>
            <td>${student.gender}</td>
            <td>${student.course}</td>
            <td>${student.yearLevel}</td>
            <td>${student.contactNumber}</td>
            <td>
                <button class="btn btn-edit" onclick="editStudent('${student.studentId}')">Edit</button>
                <button class="btn btn-danger" onclick="deleteStudent('${student.studentId}')">Delete</button>
            </td>
        `;
        tbody.appendChild(row);
    });
}

function filterAndSearchData() {
    const searchVal = document.getElementById("searchInput").value.toLowerCase();
    const courseVal = document.getElementById("filterCourse").value;
    const yearVal = document.getElementById("filterYear").value;

    const filtered = allStudents.filter(s => {
        const matchesSearch = s.fullName.toLowerCase().includes(searchVal) || s.studentId.toLowerCase().includes(searchVal);
        const matchesCourse = courseVal === "" || s.course === courseVal;
        const matchesYear = yearVal === "" || s.yearLevel === yearVal;
        return matchesSearch && matchesCourse && matchesYear;
    });

    renderTable(filtered);
}

function editStudent(id) {
    const student = allStudents.find(s => s.studentId === id);
    if(!student) return;

    document.getElementById("studentId").value = student.studentId;
    document.getElementById("studentId").disabled = true; // Lock identity field
    document.getElementById("fullName").value = student.fullName;
    document.getElementById("gender").value = student.gender;
    document.getElementById("course").value = student.course;
    document.getElementById("yearLevel").value = student.yearLevel;
    document.getElementById("contactNumber").value = student.contactNumber;

    document.getElementById("modalTitle").innerText = "Edit Student Profile";
    document.getElementById("formAction").value = "EDIT";
    document.getElementById("studentModal").style.display = "block";
}

function deleteStudent(id) {
    if(confirm(`Are you sure you want to delete record ${id}?`)) {
        // Filter out the deleted student
        allStudents = allStudents.filter(s => s.studentId !== id);
        saveToLocalStorage();
        
        // Refresh display matching any active filters/searches
        filterAndSearchData();
    }
}