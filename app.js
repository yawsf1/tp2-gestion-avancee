function ajouterapprenant() {
  const champ = document.getElementById("nom");
  const nom = champ.value.trim();

  if (nom.length < 2) {
    alert("Le nom doit contenir au moins deux caractères.");
    return;
  }

  const element = document.createElement("li");
  const nomAffiche = document.createElement("span");
  nomAffiche.className = "nom";
  nomAffiche.textContent = nom;
  element.appendChild(nomAffiche);

  const bouton = document.createElement("button");
  bouton.textContent = "Supprimer";
  bouton.onclick = function () {
    supprimerapprenant(bouton);
  };

  element.appendChild(bouton);
  document.getElementById("liste").appendChild(element);
  champ.value = "";
  champ.focus();
  rechercherApprenant();
}

function supprimerapprenant(bouton) {
  bouton.parentElement.remove();
  rechercherApprenant();
}

function rechercherApprenant() {
  const terme = document.getElementById("recherche").value.trim().toLowerCase();
  const apprenants = document.querySelectorAll("#liste li");

  apprenants.forEach((apprenant) => {
    const nom = apprenant.querySelector(".nom").textContent.toLowerCase();
    apprenant.hidden = terme !== "" && !nom.includes(terme);
  });
}
