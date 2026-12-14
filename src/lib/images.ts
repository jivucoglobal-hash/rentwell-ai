import compound from "@/assets/properties/compound.asset.json";
import familyHouse from "@/assets/properties/family_house.asset.json";
import flatsExterior from "@/assets/properties/flats_exterior.asset.json";
import kitchen from "@/assets/properties/kitchen.asset.json";
import onebedLiving from "@/assets/properties/onebed_living.asset.json";
import selfconExterior from "@/assets/properties/selfcon_exterior.asset.json";
import selfconInterior from "@/assets/properties/selfcon_interior.asset.json";
import singleRoom from "@/assets/properties/single_room.asset.json";

// AI-generated demonstration images. They do not show real properties.
const IMAGES: Record<string, { url: string; alt: string }> = {
  compound: { url: compound.url, alt: "Demonstration image of a shared compound" },
  family_house: { url: familyHouse.url, alt: "Demonstration image of a family bungalow" },
  flats_exterior: { url: flatsExterior.url, alt: "Demonstration image of a block of flats" },
  kitchen: { url: kitchen.url, alt: "Demonstration image of a kitchen" },
  onebed_living: { url: onebedLiving.url, alt: "Demonstration image of a living room" },
  selfcon_exterior: {
    url: selfconExterior.url,
    alt: "Demonstration image of a self-contained block",
  },
  selfcon_interior: {
    url: selfconInterior.url,
    alt: "Demonstration image of a self-contained room",
  },
  single_room: { url: singleRoom.url, alt: "Demonstration image of a single room" },
};

const FALLBACK = { url: selfconExterior.url, alt: "Demonstration property image" };

export function propertyImage(key: string | undefined): { url: string; alt: string } {
  return (key ? IMAGES[key] : undefined) ?? FALLBACK;
}
