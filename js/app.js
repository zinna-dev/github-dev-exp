const usernameInput = document.getElementById("usernameInput");
const searchBtn = document.getElementById("searchBtn");

const profileSection = document.getElementById("profileSection");
const repoSection = document.getElementById("repoSection");
const statsSection = document.getElementById("statsSection");

const loader = document.getElementById("loader");
const errorBox = document.getElementById("errorBox");

const sortRepos = document.getElementById("sortRepos");
const languageFilter = document.getElementById("languageFilter");
const controlsSection = document.getElementById("controlsSection");

let repositories = [];

searchBtn.addEventListener("click", fetchGitHubData);

usernameInput.addEventListener("keypress", (e)=>{
    if(e.key==="Enter"){
        fetchGitHubData();
    }
});

async function fetchGitHubData(){

    const username = usernameInput.value.trim();

    if(!username) return;

    showLoader();

    try{

        const userRes = await fetch(
            `https://api.github.com/users/${username}`
        );

        if(!userRes.ok){
            throw new Error("User not found");
        }

        const user = await userRes.json();

        const repoRes = await fetch(
            `https://api.github.com/users/${username}/repos?per_page=100`
        );

        repositories = await repoRes.json();

        renderProfile(user);
        renderStats(user);
        populateLanguages();

        controlsSection.classList.remove("hidden");

        renderRepos(repositories);

    }catch(error){

        errorBox.textContent = error.message;
        errorBox.classList.remove("hidden");

    }finally{
        hideLoader();
    }
}

function renderProfile(user){

    errorBox.classList.add("hidden");

    profileSection.innerHTML = `
        <div class="profile-card">
            <img src="${user.avatar_url}">
            <div class="profile-info">
                <h2>${user.name || user.login}</h2>
                <p>@${user.login}</p>
                <p>${user.bio || "No bio available"}</p>
            </div>
        </div>
    `;
}

function renderStats(user){

    statsSection.innerHTML = `
        <div class="stats-grid">

            <div class="stat-card">
                <h3>${user.followers}</h3>
                <p>Followers</p>
            </div>

            <div class="stat-card">
                <h3>${user.following}</h3>
                <p>Following</p>
            </div>

            <div class="stat-card">
                <h3>${user.public_repos}</h3>
                <p>Repositories</p>
            </div>

        </div>
    `;
}

function renderRepos(repos){

    repoSection.innerHTML = "";

    repos.forEach(repo=>{

        repoSection.innerHTML += `
            <div class="repo-card">

                <h3>${repo.name}</h3>

                <p>
                    ${repo.description || "No description"}
                </p>

                <div class="repo-meta">
                    <span>⭐ ${repo.stargazers_count}</span>
                    <span>🍴 ${repo.forks_count}</span>
                </div>

            </div>
        `;
    });
}

function populateLanguages(){

    const langs = [
        ...new Set(
            repositories
            .map(repo=>repo.language)
            .filter(Boolean)
        )
    ];

    languageFilter.innerHTML =
        `<option value="all">All Languages</option>`;

    langs.forEach(lang=>{

        languageFilter.innerHTML +=
            `<option value="${lang}">${lang}</option>`;
    });
}

sortRepos.addEventListener("change", applyFilters);
languageFilter.addEventListener("change", applyFilters);

function applyFilters(){

    let filtered = [...repositories];

    const lang = languageFilter.value;

    if(lang !== "all"){
        filtered = filtered.filter(
            repo => repo.language === lang
        );
    }

    const sortType = sortRepos.value;

    if(sortType==="stars"){
        filtered.sort(
            (a,b)=>b.stargazers_count-a.stargazers_count
        );
    }

    if(sortType==="forks"){
        filtered.sort(
            (a,b)=>b.forks_count-a.forks_count
        );
    }

    if(sortType==="updated"){
        filtered.sort(
            (a,b)=>new Date(b.updated_at)-new Date(a.updated_at)
        );
    }

    renderRepos(filtered);
}

function showLoader(){
    loader.classList.remove("hidden");
}

function hideLoader(){
    loader.classList.add("hidden");
}