# Seed images

Photos for the system recipes created by `npm run prisma:seed`. Name each file after the recipe title in lowercase, with every run of other characters replaced by `-`. Use `.jpg`, `.jpeg`, `.png` or `.webp`, at most 5 MB.

The seed copies each file into `UPLOADS_DIR/recipes/` under a name made from a hash of its content and sets the recipe's `imageUrl`. Replacing a file here and running the seed again updates the photo. A recipe with no file here keeps the photo it already has, such as one an admin uploaded with `PUT /api/recipes/:id/image`.

Only add photos you have the right to use. Record the source and license of each in the table below.

All current photos are from Unsplash, downloaded at 1600 px wide, and free to use under the [Unsplash License](https://unsplash.com/license), which needs no attribution. Photographers are credited here anyway.

| File name                             | Recipe                          | Photo (Unsplash License)                                            | Photographer         |
| ------------------------------------- | ------------------------------- | ------------------------------------------------------------------- | -------------------- |
| `spinach-and-feta-omelette.jpg`       | Spinach and Feta Omelette       | [N0u8bLrB_-g](https://unsplash.com/photos/N0u8bLrB_-g)              | Igor Miske           |
| `overnight-oats-with-chia.jpg`        | Overnight Oats with Chia        | [izgR-_Zwn7Q](https://unsplash.com/photos/izgR-_Zwn7Q)              | Olga Petnyunene      |
| `avocado-toast-with-poached-egg.jpg`  | Avocado Toast with Poached Egg  | [65MgQCCVaHE](https://unsplash.com/photos/65MgQCCVaHE)              | Zan Lazarevic        |
| `chicken-quinoa-bowl.jpg`             | Chicken Quinoa Bowl             | [GVJAkiE71Kg](https://unsplash.com/photos/GVJAkiE71Kg)              | joe boshra           |
| `turkey-and-hummus-wrap.jpg`          | Turkey and Hummus Wrap          | [b-DjqHZEARE](https://unsplash.com/photos/b-DjqHZEARE)              | Cymo Tome            |
| `tuna-chickpea-salad.jpg`             | Tuna Chickpea Salad             | [-mf25ypn23w](https://unsplash.com/photos/-mf25ypn23w)              | Nathenia Landers     |
| `baked-salmon-with-sweet-potato.jpg`  | Baked Salmon with Sweet Potato  | [RZV1-tNbHy4](https://unsplash.com/photos/RZV1-tNbHy4)              | Camara Negra         |
| `lean-beef-stir-fry.jpg`              | Lean Beef Stir-Fry              | [fIJdNHDnM3c](https://unsplash.com/photos/fIJdNHDnM3c)              | You Le               |
| `vegetable-lentil-curry.jpg`          | Vegetable Lentil Curry          | [t-OO1RUgvt4](https://unsplash.com/photos/t-OO1RUgvt4)              | Zoshua Colah         |
| `greek-yogurt-parfait.jpg`            | Greek Yogurt Parfait            | [cX8xL_U3xVA](https://unsplash.com/photos/cX8xL_U3xVA)              | Cristian Guillen     |
| `apple-with-peanut-butter.jpg`        | Apple with Peanut Butter        | [F-ReDCrjQbo](https://unsplash.com/photos/F-ReDCrjQbo)              | Aasiya Khan          |
| `roasted-spiced-chickpeas.jpg`        | Roasted Spiced Chickpeas        | [8PdCf2RzSNs](https://unsplash.com/photos/8PdCf2RzSNs)              | Mustafa akın         |
| `red-lentil-soup.jpg`                 | Red Lentil Soup                 | [BIRp2p8vR8k](https://unsplash.com/photos/BIRp2p8vR8k)              | Markus Winkler       |
| `chicken-vegetable-soup.jpg`          | Chicken Vegetable Soup          | [KYI21FX9EWM](https://unsplash.com/photos/KYI21FX9EWM)              | Babs Gorniak         |
| `banana-oat-cookies.jpg`              | Banana Oat Cookies              | [nyzvlxYoTUo](https://unsplash.com/photos/nyzvlxYoTUo)              | Albert Vincent Wu    |
| `chocolate-protein-mousse.jpg`        | Chocolate Protein Mousse        | [sdIWCKv7wIw](https://unsplash.com/photos/sdIWCKv7wIw)              | Daria                |
