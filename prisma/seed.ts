import { PrismaClient, PropertyType } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

async function main() {
  const adminEmail = process.env.SEED_ADMIN_EMAIL ?? "admin@vagaza.com";
  const adminPassword = process.env.SEED_ADMIN_PASSWORD ?? "ChangeMe123!";

  const passwordHash = await bcrypt.hash(adminPassword, 12);

  const admin = await prisma.user.upsert({
    where: { email: adminEmail },
    update: { passwordHash, role: "ADMIN" },
    create: {
      email: adminEmail,
      name: "Vagaza Admin",
      passwordHash,
      role: "ADMIN",
    },
  });

  console.log(`✔ Admin ready: ${admin.email}`);

  const demoProperties = [
    {
      slug: "azure-villa-marassi",
      name: "Azure Villa — Marassi",
      type: PropertyType.VILLA,
      location: "North Coast",
      address: "Marassi, Sidi Abdel Rahman",
      shortDescription:
        "Four-bedroom beachfront villa with private pool and direct lagoon access.",
      description:
        "A refined beachfront retreat in Marassi, Azure Villa blends contemporary architecture with Mediterranean calm. Wake up to lagoon views, unwind by the private pool, and dine al fresco under the stars. Ideal for families and small groups seeking quiet luxury on Egypt's North Coast.",
      bedrooms: 4,
      bathrooms: 4,
      maxGuests: 10,
      sizeSqm: 340,
      basePrice: 1800000, // 18,000 EGP
      weekendMultiplier: 1.3,
      cleaningFee: 150000,
      amenities: [
        "Private pool",
        "Direct beach access",
        "Wi-Fi",
        "Smart TV",
        "Full kitchen",
        "Air conditioning",
        "BBQ area",
        "Parking",
      ],
      images: [
        "https://images.unsplash.com/photo-1613490493576-7fde63acd811?w=1600",
        "https://images.unsplash.com/photo-1582268611958-ebfd161ef9cf?w=1600",
        "https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?w=1600",
        "https://images.unsplash.com/photo-1600585154340-be6161a56a0c?w=1600",
      ],
      featured: true,
    },
    {
      slug: "dune-chalet-hacienda-bay",
      name: "Dune Chalet — Hacienda Bay",
      type: PropertyType.CHALET,
      location: "North Coast",
      address: "Hacienda Bay, Sidi Heneish",
      shortDescription:
        "Elegant three-bedroom chalet steps from Hacienda's main beach.",
      description:
        "Dune Chalet offers effortless coastal living in the heart of Hacienda Bay. A warm, sand-toned interior, curated furnishings, and a sunlit terrace make this the perfect base for a weekend on the North Coast.",
      bedrooms: 3,
      bathrooms: 3,
      maxGuests: 7,
      sizeSqm: 180,
      basePrice: 950000,
      weekendMultiplier: 1.35,
      cleaningFee: 100000,
      amenities: [
        "Shared pool",
        "Beach walk (3 min)",
        "Wi-Fi",
        "Smart TV",
        "Full kitchen",
        "Air conditioning",
      ],
      images: [
        "https://images.unsplash.com/photo-1540541338287-41700207dee6?w=1600",
        "https://images.unsplash.com/photo-1505691938895-1758d7feb511?w=1600",
        "https://images.unsplash.com/photo-1566073771259-6a8506099945?w=1600",
      ],
      featured: true,
    },
    {
      slug: "palm-retreat-ain-sokhna",
      name: "Palm Retreat — Ain Sokhna",
      type: PropertyType.VILLA,
      location: "Ain Sokhna",
      address: "La Vista Bay East",
      shortDescription:
        "Sea-view villa with infinity pool perfect for year-round escapes.",
      description:
        "Only two hours from Cairo, Palm Retreat is a year-round escape overlooking the Red Sea. The villa's infinity pool flows toward panoramic water views, while the interior offers five bedrooms of understated comfort.",
      bedrooms: 5,
      bathrooms: 5,
      maxGuests: 12,
      sizeSqm: 420,
      basePrice: 2200000,
      weekendMultiplier: 1.25,
      cleaningFee: 180000,
      amenities: [
        "Private infinity pool",
        "Sea view",
        "Wi-Fi",
        "Smart TV",
        "Full kitchen",
        "Air conditioning",
        "Jacuzzi",
        "Parking",
      ],
      images: [
        "https://images.unsplash.com/photo-1512917774080-9991f1c4c750?w=1600",
        "https://images.unsplash.com/photo-1571896349842-33c89424de2d?w=1600",
        "https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?w=1600",
      ],
      featured: true,
    },
    {
      slug: "coral-chalet-telal",
      name: "Coral Chalet — Telal",
      type: PropertyType.CHALET,
      location: "Ain Sokhna",
      address: "Telal Ain Sokhna",
      shortDescription:
        "Cozy two-bedroom chalet in a gated resort — ideal for couples.",
      description:
        "Coral Chalet is a tucked-away two-bedroom escape in Telal. Its quiet terrace, gated pool access, and warm interior make it a favourite for couples and small families.",
      bedrooms: 2,
      bathrooms: 2,
      maxGuests: 5,
      sizeSqm: 110,
      basePrice: 550000,
      weekendMultiplier: 1.3,
      cleaningFee: 75000,
      amenities: [
        "Shared pool",
        "Gated community",
        "Wi-Fi",
        "Smart TV",
        "Kitchen",
        "Air conditioning",
      ],
      images: [
        "https://images.unsplash.com/photo-1600585154526-990dced4db0d?w=1600",
        "https://images.unsplash.com/photo-1600585154084-4e5fe7c39198?w=1600",
      ],
    },
  ];

  for (const property of demoProperties) {
    const { images, ...data } = property;
    const created = await prisma.property.upsert({
      where: { slug: property.slug },
      update: data,
      create: {
        ...data,
        images: {
          create: images.map((url, idx) => ({
            url,
            position: idx,
            isCover: idx === 0,
          })),
        },
      },
    });
    console.log(`✔ Property: ${created.name}`);
  }

  // Example pricing rule: summer peak season on the North Coast.
  const azure = await prisma.property.findUnique({
    where: { slug: "azure-villa-marassi" },
  });
  if (azure) {
    await prisma.pricingRule.upsert({
      where: { id: `seed-azure-peak` },
      update: {},
      create: {
        id: "seed-azure-peak",
        propertyId: azure.id,
        type: "SEASONAL",
        name: "Summer Peak (Jul–Aug)",
        startDate: new Date(`${new Date().getFullYear()}-07-01`),
        endDate: new Date(`${new Date().getFullYear()}-08-31`),
        multiplier: 1.5,
        priority: 10,
      },
    });
  }
}

main()
  .catch((error) => {
    console.error(error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
