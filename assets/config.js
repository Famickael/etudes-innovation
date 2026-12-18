/* Raccordement du compteur d'utilisateurs connectés.
   Laisser vide tant que le service n'est pas créé : le compteur affiche alors « – ».
   supabaseUrl : adresse du projet Supabase ; supabaseKey : clé publique (publishable / anon). */
window.EI_PRESENCE = {
  supabaseUrl: "https://wjxyegigqvyvwspkzjoe.supabase.co",
  supabaseKey: "sb_publishable_eEXZKyyFIk6jbQ6A8gWL0g_y04DJgmt",
  canal: "etudes-innovation-presence"
};

/* Adresse de l'équipe Études & Innovation, utilisée par le lien « Proposer une amélioration ».
   Tant qu'elle est vide, le lien n'est pas affiché aux visiteurs. */
window.EI_PORTAIL = {
  contact: ""
};
