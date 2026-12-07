import {getUsers} from "../services/userService.js";
const USER_API = "http://localhost:3001/users";

let allUser = [];

// DOM
const loginForm = document.querySelector("#loginForm");
const registerForm = document.querySelector("#registerForm");

const showRegisterBtn = document.querySelector("#showRegister");
const showLoginBtn = document.querySelector("#showLogin");

const authTitle = document.querySelector("#authTitle");
const authDescription = document.querySelector("#authDescription");

// Switch Login / Register
showRegisterBtn.addEventListener("click", () => {
    loginForm.classList.add("hidden");
    registerForm.classList.remove("hidden");

    authTitle.textContent = "Create account";
    authDescription.textContent =
        "Join our pet lovers community today.";
});

showLoginBtn.addEventListener("click", () => {
    registerForm.classList.add("hidden");
    loginForm.classList.remove("hidden");

    authTitle.textContent = "Welcome back!";
    authDescription.textContent =
        "Login to continue your pet shopping journey.";
});

// Show / Hide Password
document.querySelectorAll(".toggle-password").forEach(button => {
    button.addEventListener("click", () => {
        const target = document.getElementById(button.dataset.target);
        const icon = button.querySelector("i");

        const isPassword = target.type === "password";

        target.type = isPassword ? "text" : "password";

        icon.classList.toggle("fa-eye", !isPassword);
        icon.classList.toggle("fa-eye-slash", isPassword);
    });
});

// Message
function showMessage(element, message, type) {
    element.textContent = message;
    element.className = `form-message ${type}`;
}

initAuth();
//init auth
async function initAuth(){
    allUser = await getUsers();

    login();
    register();
}

//Login  
function login(){
    
    loginForm.addEventListener("submit", function(e){
        e.preventDefault();

        const email = document.getElementById("loginEmail").value.trim().toLowerCase();
    
        const password = document.getElementById("loginPassword").value.trim();

        const message = document.querySelector("#registerMessage");
        //
        const user = allUser.find(u =>
            u.email === email &&
            u.password === password
        );

        if(!user){
            alert("Email or password incorrect");
            return;
        }

        // làm phân remember me
        const currentUser = {
            id: user.id,
            name: user.name,
            email: user.email,
            role: user.role,
            avatar: user.avatar,
            cart: user.cart,
        };

        const rememberMe = document.querySelector("#rememberMe");
        
        const storage = rememberMe ? localStorage : sessionStorage;

        // lam moi
        localStorage.removeItem("currentUser");
        sessionStorage.removeItem("currentUser");

        storage.setItem("currentUser", JSON.stringify(currentUser));

        showMessage(message, "Login successful !", "success");

        setTimeout(() => {
            if(user.role === "admin"){
                window.location.href = "../pages/admin/dashboard.html"
            }else{
                window.location.href = "../index.html";
            }
        }, 700);
        
    })
}

//Register
function register(){
    registerForm.addEventListener("submit", async (e) => {
        e.preventDefault();
    
        // lay du lieu register
        const name = document.querySelector("#registerName").value.trim();
    
        const email = document.querySelector("#registerEmail").value.trim().toLowerCase();
    
        const password = document.querySelector("#registerPassword").value;
    
        const confirmPassword = document.querySelector("#confirmPassword").value;
    
        const message = document.querySelector("#registerMessage");
    
        // kiem tra password
        if(password.length < 6){
            showMessage(message, "Password must contain ai least 6 characters", "error");
            return;
        }
    
        if(password != confirmPassword){
            showMessage(message, "Passwords do not match !", "error");
            return;
        }
    
        //
        try {
            //kiem tra user
            const user = allUser.find(u =>
                email === u.email
            )
    
            if(user){
                showMessage(message, "This email is already registered!", "error");
                return;
            }
    
            //them user moi
            const newUser = {
                name,
                email,
                password,
                role: "user",
                avatar: "",
                cart: [],
                wishlist: []
            };
    
            const response = await fetch(USER_API, {
                method: "POST", 
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify(newUser)
            });
    
            if(!response.ok){
                alert("No register");
                throw new Error("Registration failes");
            }
    
            showMessage(message, "Registration successful! Please login.", "success");
    
            registerForm.reset();
    
            setTimeout(() => {
                // showLoginBtn.click();
                document.querySelector("#loginEmail").value = email;
            }, 1000);
    
        } catch (error) {
            console.log("Error register");
            showMessage(message, "Unable to reigister. Please try again.", "error");
        }
    });
}

