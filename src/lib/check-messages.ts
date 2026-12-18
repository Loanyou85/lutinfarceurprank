/** Codes d'échec du contrôle photo → explications simples. Partagé client/serveur. */
export type CheckProblem =
  | "unreadable"
  | "too_dark"
  | "too_blurry"
  | "person"
  | "face"
  | "no_elf"
  | "not_room"
  | "no_elf_closeup"
  | "too_many_tries";

export const CHECK_MESSAGES: Record<CheckProblem, { title: string; hint: string }> = {
  unreadable: { title: "Photo illisible", hint: "Reprenez la photo directement avec la caméra." },
  too_dark: {
    title: "La photo est trop sombre",
    hint: "Allumez le sapin et une petite lampe, puis reprenez la photo.",
  },
  too_blurry: {
    title: "La photo est floue",
    hint: "Calez votre téléphone contre un meuble ou un mur et ne bougez plus pendant la prise.",
  },
  person: {
    title: "Une personne apparaît sur la photo",
    hint: "Personne dans le champ : ni main, ni pied, ni reflet. Reprenez la pièce vide.",
  },
  face: {
    title: "Un visage apparaît sur la photo",
    hint: "Même sur un cadre photo ou un écran. Cadrez autrement ou retirez-le du champ.",
  },
  no_elf: {
    title: "On ne voit pas votre lutin",
    hint: "Posez-le bien en vue dans la pièce. Pas de lutin ? Touchez « On vous prête le nôtre ».",
  },
  not_room: {
    title: "On ne reconnaît pas une pièce",
    hint: "Prenez toute la pièce en photo, de haut, depuis un coin.",
  },
  no_elf_closeup: {
    title: "On ne voit pas bien votre lutin",
    hint: "Approchez-vous : le lutin doit remplir presque toute la photo.",
  },
  too_many_tries: {
    title: "Trop d'essais pour cette vidéo",
    hint: "Recommencez une nouvelle vidéo depuis l'accueil.",
  },
};
