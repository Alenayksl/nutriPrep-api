import bcrypt from "bcrypt";
import dotenv from "dotenv";
import { PrismaClient, Role } from "@prisma/client";
import { readFile } from "node:fs/promises";
import path from "node:path";
import { ALL_SCOPES, GRANT_TYPES, SCOPES } from "../src/models/oauth";
import { deleteRecipeImage, saveRecipeImageByContent } from "../src/utils/recipeImages";

dotenv.config();

const prisma = new PrismaClient();

const seedAdmin = async () => {
  const email = process.env.ADMIN_EMAIL?.trim().toLowerCase();
  const password = process.env.ADMIN_PASSWORD;
  if (!email || !password) {
    throw new Error("ADMIN_EMAIL and ADMIN_PASSWORD must be set in .env to seed the admin user.");
  }

  const hashedPassword = await bcrypt.hash(password, 12);
  const admin = await prisma.user.upsert({
    where: { email },
    update: { role: Role.ADMIN, password: hashedPassword },
    create: { email, name: "Admin", password: hashedPassword, role: Role.ADMIN },
  });

  console.log(`Admin user ready: ${admin.email} (id ${admin.id})`);
  return admin;
};

interface SeedRecipe {
  title: string;
  description: string;
  ingredients: string[];
  instructions: string;
  calories: number;
  protein: number;
  carbs: number;
  fat: number;
}

const CATALOG: { name: string; description: string; recipes: SeedRecipe[] }[] = [
  {
    name: "Breakfast",
    description: "Balanced meals to start the day",
    recipes: [
      {
        title: "Spinach and Feta Omelette",
        description: "Fluffy three-egg omelette with wilted spinach and feta.",
        ingredients: ["3 eggs", "1 cup baby spinach", "30 g feta cheese", "1 tsp olive oil", "Salt and pepper"],
        instructions:
          "Whisk the eggs with salt and pepper. Wilt the spinach in olive oil over medium heat. Pour in the eggs, cook until almost set, add the feta, fold and serve.",
        calories: 340,
        protein: 24,
        carbs: 4,
        fat: 25,
      },
      {
        title: "Overnight Oats with Chia",
        description: "No-cook oats soaked overnight with chia seeds and banana.",
        ingredients: ["50 g rolled oats", "1 tbsp chia seeds", "200 ml milk", "100 g Greek yogurt", "1 banana", "1 tsp honey"],
        instructions:
          "Mix the oats, chia seeds, milk and yogurt in a jar. Refrigerate overnight. Top with sliced banana and honey before serving.",
        calories: 450,
        protein: 22,
        carbs: 68,
        fat: 10,
      },
      {
        title: "Avocado Toast with Poached Egg",
        description: "Whole-grain toast with smashed avocado and a poached egg.",
        ingredients: ["2 slices whole-grain bread", "1/2 avocado", "1 egg", "Lemon juice", "Chili flakes", "Salt"],
        instructions:
          "Toast the bread. Mash the avocado with lemon juice and salt and spread it on the toast. Poach the egg for 3 minutes, place it on top and finish with chili flakes.",
        calories: 380,
        protein: 15,
        carbs: 34,
        fat: 21,
      },
    ],
  },
  {
    name: "Lunch",
    description: "Filling midday meals that are easy to prep ahead",
    recipes: [
      {
        title: "Chicken Quinoa Bowl",
        description: "Grilled chicken over quinoa with roasted vegetables.",
        ingredients: ["150 g chicken breast", "75 g dry quinoa", "1 bell pepper", "1 zucchini", "1 tbsp olive oil", "Paprika", "Salt"],
        instructions:
          "Cook the quinoa. Season the chicken with paprika and salt and grill for 6-7 minutes per side. Roast the chopped vegetables with olive oil at 200°C for 20 minutes. Assemble in a bowl.",
        calories: 560,
        protein: 46,
        carbs: 52,
        fat: 18,
      },
      {
        title: "Turkey and Hummus Wrap",
        description: "Whole-wheat wrap with sliced turkey, hummus and crunchy vegetables.",
        ingredients: ["1 whole-wheat tortilla", "100 g sliced turkey breast", "2 tbsp hummus", "Lettuce", "1 tomato", "1/2 cucumber"],
        instructions: "Spread the hummus on the tortilla. Layer the turkey, lettuce, tomato and cucumber. Roll tightly and cut in half.",
        calories: 420,
        protein: 32,
        carbs: 40,
        fat: 14,
      },
      {
        title: "Tuna Chickpea Salad",
        description: "Protein-packed salad with tuna, chickpeas and a lemon dressing.",
        ingredients: ["1 can tuna in water", "150 g cooked chickpeas", "1/2 red onion", "Parsley", "1 tbsp olive oil", "Juice of 1/2 lemon"],
        instructions: "Drain the tuna and chickpeas. Combine with the finely chopped onion and parsley. Dress with olive oil and lemon juice and season to taste.",
        calories: 470,
        protein: 41,
        carbs: 35,
        fat: 17,
      },
    ],
  },
  {
    name: "Dinner",
    description: "Hearty evening meals",
    recipes: [
      {
        title: "Baked Salmon with Sweet Potato",
        description: "Oven-baked salmon fillet with roasted sweet potato and broccoli.",
        ingredients: ["150 g salmon fillet", "1 medium sweet potato", "150 g broccoli", "1 tbsp olive oil", "1 garlic clove", "Lemon", "Salt and pepper"],
        instructions:
          "Cube the sweet potato and roast with half the olive oil at 200°C for 15 minutes. Add the broccoli and the salmon brushed with garlic and remaining oil. Bake 12-15 minutes more and finish with lemon.",
        calories: 590,
        protein: 38,
        carbs: 45,
        fat: 27,
      },
      {
        title: "Lean Beef Stir-Fry",
        description: "Quick stir-fry with lean beef, vegetables and brown rice.",
        ingredients: ["150 g lean beef strips", "70 g dry brown rice", "1 bell pepper", "100 g snap peas", "1 tbsp soy sauce", "1 tsp sesame oil", "Fresh ginger"],
        instructions:
          "Cook the rice. Stir-fry the beef in sesame oil over high heat for 3 minutes, then remove. Stir-fry the vegetables with ginger, return the beef, add soy sauce and serve over rice.",
        calories: 610,
        protein: 42,
        carbs: 62,
        fat: 19,
      },
      {
        title: "Vegetable Lentil Curry",
        description: "Plant-based red lentil curry with spinach and coconut milk.",
        ingredients: ["80 g red lentils", "100 ml light coconut milk", "1 onion", "200 g chopped tomatoes", "1 cup spinach", "1 tbsp curry paste"],
        instructions:
          "Soften the onion, stir in the curry paste. Add the lentils, tomatoes, coconut milk and 200 ml water. Simmer for 20 minutes, stir in the spinach and serve.",
        calories: 480,
        protein: 24,
        carbs: 62,
        fat: 14,
      },
    ],
  },
  {
    name: "Snacks",
    description: "Small bites between meals",
    recipes: [
      {
        title: "Greek Yogurt Parfait",
        description: "Layers of Greek yogurt, berries and granola.",
        ingredients: ["170 g Greek yogurt", "80 g mixed berries", "30 g granola"],
        instructions: "Layer the yogurt, berries and granola in a glass and serve immediately.",
        calories: 260,
        protein: 18,
        carbs: 32,
        fat: 6,
      },
      {
        title: "Apple with Peanut Butter",
        description: "Crisp apple slices with natural peanut butter.",
        ingredients: ["1 apple", "1 tbsp natural peanut butter", "Pinch of cinnamon"],
        instructions: "Slice the apple and serve with peanut butter sprinkled with cinnamon.",
        calories: 190,
        protein: 4,
        carbs: 25,
        fat: 8,
      },
      {
        title: "Roasted Spiced Chickpeas",
        description: "Crunchy oven-roasted chickpeas with smoked paprika.",
        ingredients: ["240 g cooked chickpeas", "1 tsp olive oil", "1 tsp smoked paprika", "1/2 tsp cumin", "Salt"],
        instructions: "Pat the chickpeas dry, toss with oil and spices, and roast at 200°C for 25-30 minutes until crunchy.",
        calories: 230,
        protein: 11,
        carbs: 32,
        fat: 7,
      },
    ],
  },
  {
    name: "Soups",
    description: "Warm and light soups",
    recipes: [
      {
        title: "Red Lentil Soup",
        description: "Smooth lentil soup with carrot, cumin and lemon.",
        ingredients: ["100 g red lentils", "1 onion", "1 carrot", "1 tbsp tomato paste", "1 tsp cumin", "1 l vegetable stock", "Lemon"],
        instructions:
          "Sauté the onion and carrot, add the tomato paste and cumin. Add the lentils and stock and simmer for 25 minutes. Blend until smooth and serve with lemon.",
        calories: 300,
        protein: 17,
        carbs: 48,
        fat: 4,
      },
      {
        title: "Chicken Vegetable Soup",
        description: "Light broth with shredded chicken and vegetables.",
        ingredients: ["150 g chicken breast", "1 carrot", "1 celery stalk", "1 potato", "1 l chicken stock", "Parsley"],
        instructions: "Simmer the chicken in the stock for 20 minutes, then shred it. Add the chopped vegetables and cook for 15 minutes more. Finish with parsley.",
        calories: 320,
        protein: 36,
        carbs: 28,
        fat: 6,
      },
    ],
  },
  {
    name: "Desserts",
    description: "Lighter sweet treats",
    recipes: [
      {
        title: "Banana Oat Cookies",
        description: "Two-ingredient cookies with dark chocolate chips.",
        ingredients: ["2 ripe bananas", "100 g rolled oats", "20 g dark chocolate chips"],
        instructions: "Mash the bananas, mix in the oats and chocolate chips. Shape into 8 cookies and bake at 180°C for 15 minutes. Nutrition is for 2 cookies.",
        calories: 180,
        protein: 4,
        carbs: 32,
        fat: 4,
      },
      {
        title: "Chocolate Protein Mousse",
        description: "Creamy cocoa mousse made with Greek yogurt.",
        ingredients: ["200 g Greek yogurt", "1 tbsp cocoa powder", "1 tsp honey", "Vanilla extract"],
        instructions: "Whisk all the ingredients until smooth and chill for 30 minutes before serving.",
        calories: 210,
        protein: 20,
        carbs: 16,
        fat: 7,
      },
    ],
  },
];

// Photos for system recipes live in prisma/seed-images, named after the recipe title,
// e.g. "Chicken Quinoa Bowl" -> chicken-quinoa-bowl.jpg (.jpg, .jpeg, .png or .webp).
const SEED_IMAGE_DIR = path.join(__dirname, "seed-images");
const SEED_IMAGE_EXTENSIONS = ["jpg", "jpeg", "png", "webp"];

const toImageSlug = (title: string): string =>
  title.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

const seedImageUrl = async (title: string): Promise<string | undefined> => {
  for (const extension of SEED_IMAGE_EXTENSIONS) {
    const file = path.join(SEED_IMAGE_DIR, `${toImageSlug(title)}.${extension}`);
    try {
      return await saveRecipeImageByContent(await readFile(file));
    } catch (error) {
      if ((error as NodeJS.ErrnoException).code === "ENOENT") continue;
      throw new Error(`Seed image ${file} could not be used: ${(error as Error).message}`);
    }
  }
  return undefined;
};

// Idempotent: categories are matched by name, system recipes by title within their category.
const seedCatalog = async (adminId: number) => {
  for (const entry of CATALOG) {
    const category = await prisma.category.upsert({
      where: { name: entry.name },
      update: { description: entry.description },
      create: { name: entry.name, description: entry.description },
    });

    let withImage = 0;
    for (const recipe of entry.recipes) {
      const existing = await prisma.recipe.findFirst({
        where: { title: recipe.title, categoryId: category.id, isSystem: true },
        select: { id: true, imageUrl: true },
      });
      // Without a seed image the recipe keeps whatever photo it has, such as one an admin uploaded.
      const imageUrl = (await seedImageUrl(recipe.title)) ?? existing?.imageUrl ?? null;
      if (imageUrl) withImage += 1;

      const data = { ...recipe, imageUrl, isSystem: true, isPublic: true, categoryId: category.id, authorId: adminId };
      if (existing) await prisma.recipe.update({ where: { id: existing.id }, data });
      else await prisma.recipe.create({ data });

      if (existing?.imageUrl && existing.imageUrl !== imageUrl) {
        const stillUsed = await prisma.recipe.count({ where: { imageUrl: existing.imageUrl } });
        if (stillUsed === 0) await deleteRecipeImage(existing.imageUrl);
      }
    }
    console.log(`Category ready: ${entry.name} (${entry.recipes.length} recipes, ${withImage} with a photo)`);
  }
};

const seedClients = async () => {
  const webClientId = process.env.OAUTH_WEB_CLIENT_ID ?? "nutriprep-web";
  const webClient = {
    name: "NutriPrep Web",
    clientSecret: null,
    grantTypes: [GRANT_TYPES.PASSWORD, GRANT_TYPES.REFRESH_TOKEN],
    scopes: [...ALL_SCOPES],
  };
  await prisma.oAuthClient.upsert({
    where: { clientId: webClientId },
    update: webClient,
    create: { clientId: webClientId, ...webClient },
  });
  console.log(`OAuth client ready: ${webClientId} (public; password, refresh_token)`);

  const serviceClientId = process.env.OAUTH_SERVICE_CLIENT_ID ?? "nutriprep-service";
  const serviceSecret = process.env.OAUTH_SERVICE_CLIENT_SECRET;
  if (!serviceSecret) {
    console.log(`Skipping ${serviceClientId}: set OAUTH_SERVICE_CLIENT_SECRET in .env to create it.`);
    return;
  }
  const serviceClient = {
    name: "NutriPrep Catalog Service",
    clientSecret: await bcrypt.hash(serviceSecret, 12),
    grantTypes: [GRANT_TYPES.CLIENT_CREDENTIALS],
    scopes: [SCOPES.CATEGORIES_READ, SCOPES.CATEGORIES_WRITE],
  };
  await prisma.oAuthClient.upsert({
    where: { clientId: serviceClientId },
    update: serviceClient,
    create: { clientId: serviceClientId, ...serviceClient },
  });
  console.log(`OAuth client ready: ${serviceClientId} (confidential; client_credentials)`);
};

const main = async () => {
  const admin = await seedAdmin();
  await seedClients();
  await seedCatalog(admin.id);
};

main()
  .catch((error) => {
    console.error(error);
    process.exitCode = 1;
  })
  .finally(() => prisma.$disconnect());
