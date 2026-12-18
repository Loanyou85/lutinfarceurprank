/** Bêtises proposées en un tap. Partagé client/serveur. */
export interface MischiefPreset {
  id: string;
  label: string;
  emoji: string;
  /** Action en anglais, déjà validée : pas besoin d'appeler le modèle de langage. */
  action: string;
}

export const MISCHIEF_PRESETS: MischiefPreset[] = [
  {
    id: "sapin",
    label: "Grimpe dans le sapin",
    emoji: "🎄",
    action:
      "climbs up the Christmas tree branch by branch, making the ornaments sway gently, and reaches the top",
  },
  {
    id: "papier-toilette",
    label: "Déroule le papier toilette",
    emoji: "🧻",
    action:
      "runs around the room unrolling a roll of toilet paper, draping long white ribbons of paper over the furniture and the tree",
  },
  {
    id: "biscuits",
    label: "Mange les biscuits",
    emoji: "🍪",
    action:
      "tiptoes to a plate of Christmas cookies, nibbles one cookie after another and leaves crumbs everywhere",
  },
  {
    id: "calendrier",
    label: "Fouille le calendrier de l'Avent",
    emoji: "📅",
    action:
      "opens the little doors of the Advent calendar one by one and peeks inside each of them with great curiosity",
  },
  {
    id: "chaussettes",
    label: "Se cache dans les chaussettes",
    emoji: "🧦",
    action:
      "hops into a hanging Christmas stocking and hides inside it, only its red pointy hat sticking out",
  },
  {
    id: "luge",
    label: "Fait de la luge sur un plateau",
    emoji: "🛷",
    action:
      "slides joyfully across the floor sitting on a serving tray like a sled, then stops with a little spin",
  },
];

export const MISCHIEF_CUSTOM_MAX = 150;

export function getPreset(id: string | null | undefined): MischiefPreset | undefined {
  return MISCHIEF_PRESETS.find((m) => m.id === id);
}
