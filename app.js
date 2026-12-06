function ajouterapprenant() {
  const champ = document.getElementById("nom");
  const nom = champ.value.trim();

  if (!validerNom(nom)) {
    alert("Le nom doit contenir au moins deux caractères.");
    champ.focus();
    champ.select();
    return;
  }

  const element = document.createElement("li");
  const nomAffiche = document.createElement("span");
  nomAffiche.className = "nom";
  nomAffiche.textContent = nom;
  element.appendChild(nomAffiche);

  const bouton = document.createElement("button");
  bouton.type = "button";
  bouton.className = "supprimer";
  bouton.textContent = "Supprimer";
  bouton.onclick = function () {
    supprimerapprenant(bouton);
  };

  element.appendChild(bouton);
  document.getElementById("liste").appendChild(element);
  champ.value = "";
  champ.focus();
  mettreAJourEtatVide();
  rechercherApprenant();
}

function supprimerapprenant(bouton) {
  bouton.parentElement.remove();
  mettreAJourEtatVide();
  rechercherApprenant();
}

function rechercherApprenant() {
  const terme = document.getElementById("recherche").value.trim().toLowerCase();
  const apprenants = document.querySelectorAll("#liste li");
  let visibles = 0;

  apprenants.forEach((apprenant) => {
    const nom = apprenant.querySelector(".nom").textContent.toLowerCase();
    const correspond = terme === "" || nom.includes(terme);
    apprenant.hidden = !correspond;
    if (correspond) {
      visibles += 1;
    }
  });

  document.getElementById("aucun-resultat").hidden = !(
    terme !== "" && visibles === 0
  );
}

function mettreAJourEtatVide() {
  const liste = document.getElementById("liste");
  document.getElementById("liste-vide").hidden = liste.children.length > 0;
}
