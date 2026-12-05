const u = (id) => `https://images.unsplash.com/${id}?auto=format&fit=crop&w=900&q=80`;
const MAP = {
  wheat: u("photo-1574323347407-f5e1ad6d020b"), rice: u("photo-1586201375761-83865001e31c"), maize: u("photo-1551754655-cd27e38d2076"),
  cotton: u("photo-1595872018818-97555653a011"), vegetables: u("photo-1540420773420-3366772f4999"), fruits: u("photo-1610832958506-aa56368176cf"),
};
export const cropImage = (category) => MAP[category] || MAP.wheat;
