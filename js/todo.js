// TP3 · Partie B : la liste de tâches
// Votre code ici
const bienvenue = document.querySelector("#bienvenue");
const formTache = document.querySelector("#form-tache");
const champTache = document.querySelector("#nouvelle-tache");
const message = document.querySelector("#message");
const chargement = document.querySelector("#chargement");
const liste = document.querySelector("#liste");
const compteur = document.querySelector("#compteur");
const boutonsFiltre = document.querySelectorAll(".filtre");


const urlParams = new URLSearchParams(window.location.search);
const username = urlParams.get("username");

if (!username) {
  
  window.location.href = "login.html";
} else {
  bienvenue.textContent = `Bienvenue, ${username} !`;
}


let taches = [];
let filtreActif = "toutes"; 
function afficherMessage(texte, estErreur = false) {
  message.textContent = texte;
  message.classList.toggle("erreur", estErreur);
  setTimeout(() => {
    message.textContent = "";
    message.classList.remove("erreur");
  }, 2000);
}


async function chargerTaches() {
  try {
    const reponse = await fetch("data/taches.json");
    if (!reponse.ok) {
      throw new Error("Erreur HTTP " + reponse.status);
    }
    taches = await reponse.json();
    afficherTaches();
  } catch (erreur) {
    message.textContent = "Impossible de charger les tâches.";
    message.classList.add("erreur");
  } finally {
    chargement.hidden = true;
  }
}


function afficherTaches() {
  liste.innerHTML = "";


  const tachesVisibles = taches.filter(t => {
    if (filtreActif === "afaire") return !t.terminee;
    if (filtreActif === "terminees") return t.terminee;
    return true;
  });

  tachesVisibles.forEach(tache => {
    const li = document.createElement("li");

    const caseACocher = document.createElement("input");
    caseACocher.type = "checkbox";
    caseACocher.checked = tache.terminee;

    caseACocher.dataset.index = taches.indexOf(tache);

    const span = document.createElement("span");
    span.textContent = tache.texte;

    if (tache.terminee) {
      li.classList.add("terminee");
    }

    li.append(caseACocher, span);
    liste.append(li);
  });

  
  const nbTerminees = taches.reduce(
    (total, t) => (t.terminee ? total + 1 : total),
    0
  );
  compteur.textContent = `${nbTerminees} tâche(s) terminée(s) sur ${taches.length}`;
}


formTache.addEventListener("submit", e => {
  e.preventDefault();

  const texte = champTache.value.trim();
  if (texte === "") return;

  const existe = taches.find(
    t => t.texte.toUpperCase() === texte.toUpperCase()
  );

  if (existe) {
    afficherMessage("Cette tâche existe déjà.", true);
    return;
  }

  taches.push({ texte: texte, terminee: false });
  champTache.value = "";
  afficherTaches();
  afficherMessage("Tâche ajoutée ✔");
});


liste.addEventListener("change", e => {
  if (e.target.type === "checkbox") {
    const index = Number(e.target.dataset.index);
    taches[index].terminee = e.target.checked;
    afficherTaches();
  }
});


boutonsFiltre.forEach(bouton => {
  bouton.addEventListener("click", () => {
    filtreActif = bouton.dataset.filtre;
    boutonsFiltre.forEach(b => b.classList.remove("actif"));
    bouton.classList.add("actif");
    afficherTaches();
  });
});


chargerTaches();
