const u = (id) => `https://images.unsplash.com/${id}?auto=format&fit=crop&w=800&q=80`;
const BY_CATEGORY = {
  wheat: u("photo-1574323347407-f5e1ad6d020b"),
  rice: u("photo-1586201375761-83865001e31c"),
  maize: u("photo-1551754655-cd27e38d2076"),
  cotton: u("photo-1595872018818-97555653a011"),
  vegetables: u("photo-1540420773420-3366772f4999"),
  fruits: u("photo-1610832958506-aa56368176cf"),
  other: u("photo-1574323347407-f5e1ad6d020b"),
};
// Mock crops have no uploaded photos yet; the real API will return crop.images[0].
export const cropImage = (c) => c.images?.[0]?.url || c.images?.[0] || BY_CATEGORY[c.category] || BY_CATEGORY.other;
