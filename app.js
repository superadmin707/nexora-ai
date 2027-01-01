const tools = [
 {id:"writer",name:"AI Content Writer",category:"Productivity",icon:"✎",desc:"Turn a rough idea into a clear, engaging first draft."},
 {id:"email",name:"Email Generator",category:"Productivity",icon:"✉",desc:"Draft polished emails for work, clients or everyday life."},
 {id:"caption",name:"Social Caption Maker",category:"Productivity",icon:"◎",desc:"Create platform-ready captions that sound like you."},
 {id:"grammar",name:"Grammar Checker",category:"Productivity",icon:"✓",desc:"Make your writing clearer, smoother and more confident."},
 {id:"summary",name:"PDF & Text Summariser",category:"Students",icon:"▤",desc:"Extract the key points from long notes and reading."},
 {id:"quiz",name:"Quiz Generator",category:"Students",icon:"◇",desc:"Turn a topic or your notes into practice questions."},
 {id:"study",name:"Study Assistant",category:"Students",icon:"✧",desc:"Break down difficult topics into easier explanations."},
 {id:"timetable",name:"Timetable Planner",category:"Students",icon:"▦",desc:"Build a practical study plan around your priorities."},
 {id:"proposal",name:"Proposal Generator",category:"Freelancers",icon:"⌘",desc:"Create a tailored first draft for a client project."},
 {id:"invoice",name:"Invoice Details Helper",category:"Freelancers",icon:"▧",desc:"Organise project, service and payment details."},
 {id:"client",name:"Client Message Writer",category:"Freelancers",icon:"↗",desc:"Write clear, professional messages to clients."},
 {id:"resume",name:"Resume Bullet Improver",category:"Freelancers",icon:"▣",desc:"Make experience descriptions more specific and impactful."}
];
let saved = JSON.parse(localStorage.getItem("nexoraSaved") || "[]");
let activeTool = null;
const $ = s => document.querySelector(s);
const $$ = s => [...document.querySelectorAll(s)];
function card(t) {
    return `<article class="tool-card">
        <div class="tool-top">
            <span class="tool-icon">${t.icon}</span>
            <button class="save-btn ${saved.includes(t.id) ? "saved" : ""}"
                data-save="${t.id}">
                ${saved.includes(t.id) ? "★" : "☆"}
            </button>
        </div>
        <h3>${t.name}</h3>
        <p>${t.desc}</p>
        <button class="tool-arrow" data-open="${t.id}">↗</button>
    </article>`;
}
function render() {
    $("#popularGrid").innerHTML =
        tools.slice(0, 6).map(card).join("");

    $("#allToolsGrid").innerHTML =
        tools.map(card).join("");

    $("#favouritesGrid").innerHTML =
        tools.filter(t => saved.includes(t.id)).map(card).join("") ||
        `<p class="muted">No favourite tools yet. Select the star on any tool to save it here.</p>`;
}

async function loadAIHistory() {
    const historyList = $("#historyList");

    historyList.innerHTML = "<p>Loading your AI history...</p>";

    try {
        const { data: { user }, error: authError } =
            await window.supabaseClient.auth.getUser();

        if (authError) throw authError;

        if (!user) {
            historyList.innerHTML = "<p>Please sign in to view your history.</p>";
            return;
        }

        const { data, error } = await window.supabaseClient
            .from("ai_history")
            .select("*")
            .eq("user_id", user.id)
            .order("created_at", { ascending: false });

        if (error) throw error;

        if (!data || data.length === 0) {
            historyList.innerHTML = "<p>No AI history yet. Start generating to see your conversations here.</p>";
            return;
        }

        historyList.innerHTML = data.map(item => `
            <div class="history-card">
                <h3>${escapeHTML(item.tool_name)}</h3>
                <p><strong>Prompt:</strong> ${escapeHTML(item.prompt)}</p>
                <p class="history-answer">${escapeHTML(item.answer)}</p>
                <small>${new Date(item.created_at).toLocaleString()}</small>
                <button class="history-reuse" data-history-reuse="${item.id}">Use Again ↗</button>
<button class="history-delete" data-history-delete="${item.id}">Delete</button>
            </div>
        `).join("");

    } catch (error) {
        console.error("History loading failed:", error);
        historyList.innerHTML = "<p>Unable to load history. Please try again.</p>";
    }
}
document.addEventListener("click", async (e) => {
    const deleteButton = e.target.closest("[data-history-delete]");

    const reuseButton = e.target.closest("[data-history-reuse]");

if (reuseButton) {
    const historyId = reuseButton.dataset.historyReuse;

    const { data, error } = await window.supabaseClient
        .from("ai_history")
        .select("prompt, tool_name, answer")
        .eq("id", historyId)
        .single();

    if (error) {
        alert("Could not retrieve this prompt.");
        return;
    }

    const matchingTool = tools.find(
        t => t.name === data.tool_name
    );

    if (!matchingTool) {
        alert("The original AI tool could not be found.");
        return;
    }

    showView("tools");
    openTool(matchingTool.id, data.prompt);
    $("#resultText").textContent = data.answer;
$("#resultBox").classList.remove("hidden");
    return;
}
if (!deleteButton) return;

    const historyId = deleteButton.dataset.historyDelete;

    if (!confirm("Are you sure you want to delete this history?")) {
        return;
    }

    deleteButton.disabled = true;
    deleteButton.textContent = "Deleting...";

    const { error } = await window.supabaseClient
        .from("ai_history")
        .delete()
        .eq("id", historyId);

    if (error) {
        console.error("History deletion failed:", error);
        alert("Could not delete this history. Please try again.");
        deleteButton.disabled = false;
        deleteButton.textContent = "Delete";
        return;
    }

    loadAIHistory();
});
function escapeHTML(value) {
    return String(value).replace(/[&<>"']/g, char => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;"
    })[char]);
}
function showView(view) {
    ["home", "tools", "saved", "admin","favourites"].forEach(v => {
        const section = $("#" + v + "View");
        if (section) {
            section.classList.toggle("hidden", v !== view);
        }
    });

    $$(".nav-item[data-view]").forEach(button => {
        button.classList.toggle("active", button.dataset.view === view);
    });

    $("#crumb").textContent =
        view === "home" ? "Overview" :
        view === "tools" ? "All AI tools" :
        view === "saved" ? "AI History" :
        "Control Centre";

    $("#sidebar").classList.remove("open");

    if (view === "saved") {
        loadAIHistory();
    }
}
function openTool(id, previousPrompt = "") {
    activeTool = tools.find(t => t.id === id);
    if (!activeTool) return;

    $("#modalCategory").textContent = activeTool.category.toUpperCase() + " TOOL";
    $("#modalTitle").textContent = activeTool.name;
    $("#modalDescription").textContent = activeTool.desc;

    $("#inputLabel").textContent =
        activeTool.category === "Students"
        ? "Enter a topic, question or notes"
        : "Describe what you want to create";

    $("#promptInput").value = previousPrompt;
    $("#resultBox").classList.add("hidden");
    $("#toolModal").classList.remove("hidden");
    document.body.style.overflow = "hidden";
}
function toggleSave(id){saved=saved.includes(id)?saved.filter(x=>x!==id):[...saved,id];localStorage.setItem("nexoraSaved",JSON.stringify(saved));render();}
document.addEventListener("click",e=>{const open=e.target.closest("[data-open]");const save=e.target.closest("[data-save]");const cat=e.target.closest("[data-category]");const nav=e.target.closest("[data-view]");if(open)openTool(open.dataset.open);if(save)toggleSave(save.dataset.save);if(nav)showView(nav.dataset.view);if(cat){showView("tools");$$(".filter-chip").forEach(b=>b.classList.toggle("selected",b.dataset.filter===cat.dataset.category));filterTools(cat.dataset.category);}});
function filterTools(category){$("#allToolsGrid").innerHTML=tools.filter(t=>category==="All"||t.category===category).map(card).join("");}
$$(".filter-chip").forEach(b=>b.addEventListener("click",()=>{$$(".filter-chip").forEach(x=>x.classList.remove("selected"));b.classList.add("selected");filterTools(b.dataset.filter)}));
$("#exploreBtn").onclick=()=>showView("tools");$("#viewAll").onclick=()=>showView("tools");$("#menuBtn").onclick=()=>$("#sidebar").classList.toggle("open");
function closeToolModal() {
    $("#toolModal").classList.add("hidden");
    document.body.style.overflow = "";
}

$("#closeModal").onclick = closeToolModal;

$("#toolModal").addEventListener("click", e => {
    if (e.target.id === "toolModal") {
        closeToolModal();
    }
});
function openPlans(){$("#plansModal").classList.remove("hidden")}$("#upgradeBtn").onclick=openPlans;$("#topUpgrade").onclick=openPlans;$("#closePlans").onclick=()=>$("#plansModal").classList.add("hidden");$("#plansModal").addEventListener("click",e=>{if(e.target.id==="plansModal")$("#plansModal").classList.add("hidden")});
$("#generateBtn").onclick = async () => {
    const prompt = $("#promptInput").value.trim();

    if (!prompt) {
        $("#promptInput").focus();
        return;
    }

    const button = $("#generateBtn");

    button.disabled = true;
    button.textContent = "Generating...";

    $("#resultText").textContent = "NEXORA AI is thinking...";
    $("#resultBox").classList.remove("hidden");

    try {
        const { data, error } =
            await window.supabaseClient.functions.invoke(
                "nexora-ai-v2",
                {
                    body: { prompt }
                }
            );

        if (error) throw error;

        if (!data || !data.answer) {
            throw new Error("No AI response received.");
        }

        $("#resultText").textContent = data.answer;

        // Save successful AI generation to Supabase
        try {
            const { data: { user } } =
                await window.supabaseClient.auth.getUser();

            if (user) {
                const { error: saveError } =
                    await window.supabaseClient
                        .from("ai_history")
                        .insert({
                            user_id: user.id,
                            tool_name: activeTool?.name || "AI Tool",
                            prompt: prompt,
                            answer: data.answer
                        });

                if (saveError) {
                    console.error("History saving failed:", saveError);
                } else {
                    console.log("AI history saved successfully!");
                }
            }
        } catch (saveError) {
            console.error("History saving error:", saveError);
        }


    } catch (error) {
        console.error("AI generation failed:", error);

        $("#resultText").textContent =
            "Sorry, NEXORA AI couldn't generate a response. Please try again.";

    } finally {
        button.disabled = false;
        button.textContent = "Generate";
    }
};
$("#copyBtn").onclick=async()=>{await navigator.clipboard.writeText($("#resultText").textContent);$("#copyBtn").textContent="Copied ✓";};
render();
if("serviceWorker" in navigator && location.protocol.startsWith("http"))navigator.serviceWorker.register("sw.js").catch(()=>{});
// NEXORA AI Authentication

async function loginUser() {
    const email = document.getElementById("auth-email").value;
    const password = document.getElementById("auth-password").value;
    const message = document.getElementById("auth-message");

    const { data, error } = await window.supabaseClient.auth.signInWithPassword({
        email,
        password
    });

    if (error) {
        message.textContent = error.message;
    } else {
        message.textContent = "Welcome back!";
        setTimeout(() => location.reload(), 1000);
    }
}

async function registerUser() {
    const email = document.getElementById("auth-email").value;
    const password = document.getElementById("auth-password").value;
    const message = document.getElementById("auth-message");

    message.textContent = "Creating your account...";

    const { data, error } = await window.supabaseClient.auth.signUp({
        email,
        password,
        options: {
            emailRedirectTo: window.location.href.split("#")[0]
        }
    });

    if (error) {
        message.textContent = error.message;
    } else {
        message.textContent =
            "Account created! Please check your email to verify your account.";
    }
}

async function googleLogin() {
    const { error } = await window.supabaseClient.auth.signInWithOAuth({
        provider: "google",
        options: {
            redirectTo: window.location.href.split("#")[0]
        }
    });

    if (error) {
        document.getElementById("auth-message").textContent = error.message;
    }
}
// Display logged-in account information

async function loadAccountInfo() {
    const emailElement = document.getElementById("user-email");
    const logoutButton = document.getElementById("logoutBtn");
    const adminNav = document.getElementById("adminNav");
    const adminLabel = document.getElementById("admin-label");

    try {
        const { data, error } =
            await window.supabaseClient.auth.getSession();

        if (error) throw error;

        const session = data.session;

        if (!session) {
            emailElement.textContent = "Not signed in";
            logoutButton.style.display = "none";
            adminNav.style.display = "none";
            adminLabel.style.display = "none";
            return;
        }

        emailElement.textContent = session.user.email || "Account loaded";
        logoutButton.style.display = "inline-block";

        const { data: roleData, error: roleError } =
            await window.supabaseClient
                .from("user_roles")
                .select("role")
                .eq("user_id", session.user.id)
                .maybeSingle();

        if (roleError) {
            console.error("Role error:", roleError.message);
        }

        const isSuperAdmin = roleData?.role === "super_admin";

        adminNav.style.display = isSuperAdmin ? "flex" : "none";
        adminLabel.style.display = isSuperAdmin ? "block" : "none";

    } catch (error) {
        console.error("Account loading failed:", error);
        emailElement.textContent = "Account loading failed";
    }
}
document.addEventListener("DOMContentLoaded", async () => {

    await loadAccountInfo();

    window.supabaseClient.auth.onAuthStateChange((event, session) => {
        console.log("Authentication event:", event);

        document.getElementById("user-email").textContent =
            session?.user?.email || "Not signed in";

        loadAccountInfo();
    });

    document.getElementById("logoutBtn").addEventListener("click", async () => {
        await window.supabaseClient.auth.signOut();
        location.reload();
    });

});
// NEXORA AI - Admin Dashboard Data

let adminUsersCache = [];

async function loadAdminDashboard() {
    const userList = document.getElementById("adminUserList");

    userList.textContent = "Loading users...";

    const { data, error } = await window.supabaseClient
        .rpc("get_all_users");

    if (error) {
        userList.textContent = "Unable to load users: " + error.message;
        return;
    }

    adminUsersCache = data || [];
    const { data: generationCount, error: generationError } =
    await window.supabaseClient.rpc("get_total_ai_generations");


document.getElementById("totalGenerations").textContent =
    generationError ? "Unavailable" : generationCount;
    const topToolsContainer = document.getElementById("topAITools");

const { data: topTools, error: topToolsError } =
    await window.supabaseClient.rpc("get_top_ai_tools");

if (topToolsError) {
    topToolsContainer.textContent = "Unable to load tool statistics.";
} else if (!topTools || topTools.length === 0) {
    topToolsContainer.textContent = "No AI generations recorded yet.";
} else {
    topToolsContainer.innerHTML = topTools.map((tool, index) => `
        <div class="category-card">
            <span class="cat-icon purple">${index + 1}</span>
            <span>
                <strong>${escapeHTML(tool.tool_name)}</strong>
                <small>${tool.generation_count} generations</small>
            </span>
        </div>
    `).join("");
}

    document.getElementById("totalUsers").textContent =
        adminUsersCache.length;

    document.getElementById("adminUsers").textContent =
        adminUsersCache.filter(user =>
            user.account_role === "admin" ||
            user.account_role === "super_admin"
        ).length;

    const searchInput = document.getElementById("userSearch");

    function displayUsers(search = "") {
        userList.innerHTML = "";

        const filteredUsers = adminUsersCache.filter(user =>
            (user.email || "").toLowerCase().includes(search.toLowerCase()) ||
            (user.display_name || "").toLowerCase().includes(search.toLowerCase())
        );

        if (filteredUsers.length === 0) {
            userList.textContent = "No matching users found.";
            return;
        }

        filteredUsers.forEach(user => {
            const card = document.createElement("div");
            card.className = "category-card";

            const details = document.createElement("span");

            const name = document.createElement("strong");
            name.textContent = user.display_name || user.email || "Unnamed user";

            const email = document.createElement("small");
            email.textContent = user.email || "No email";

            const role = document.createElement("small");
            role.textContent = "Role: " + user.account_role;

            details.append(name, email, role);

if (user.account_role !== "super_admin") {
    const roleButton = document.createElement("button");

    roleButton.textContent =
        user.account_role === "admin"
            ? "Demote to User"
            : "Promote to Admin";

    roleButton.className = "top-upgrade";
    roleButton.style.marginTop = "10px";

    roleButton.addEventListener("click", async () => {
        const newRole =
            user.account_role === "admin" ? "user" : "admin";

        const confirmed = confirm(
            `Change ${user.email}'s role to ${newRole}?`
        );

        if (!confirmed) return;

        const { error } = await window.supabaseClient.rpc(
            "manage_user_role",
            {
                target_user_id: user.user_id,
                new_role: newRole
            }
        );

        if (error) {
            alert("Role update failed: " + error.message);
            return;
        }

        alert("User role updated successfully.");
        await loadAdminDashboard();
    });

    details.append(roleButton);
}
card.append(details);
userList.append(card);
        });
    }

    displayUsers(searchInput.value);

    if (!searchInput.dataset.connected) {
        searchInput.addEventListener("input", () => {
            displayUsers(searchInput.value);
        });

        searchInput.dataset.connected = "true";
    }
}

// Load dashboard when Control Centre is opened
document.addEventListener("DOMContentLoaded", () => {
    document.getElementById("adminNav")
        .addEventListener("click", loadAdminDashboard);
});