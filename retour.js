const R={ok:["Banque connectée","C'est bon. Reviens dans l'app Budget perso : la synchronisation démarre toute seule."],
 annule:["Connexion annulée","Rien n'a été relié. Tu peux recommencer depuis l'app."],
 vide:["Aucun compte reçu","La banque n'a transmis aucun compte. Vérifie dans Enable Banking que ce compte est bien relié à l'application."],
 refus:["Lien expiré","Recommence la connexion depuis l'app."],
 erreur:["Connexion impossible","La banque ou Enable Banking a renvoyé une erreur. Réessaie depuis l'app dans quelques minutes."]};
const x=R[new URLSearchParams(location.search).get("banque")];
if(x){ document.getElementById("t").textContent=x[0]; document.getElementById("p").textContent=x[1]; }
